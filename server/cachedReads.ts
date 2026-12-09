// Server-cached shared read endpoints to eliminate N×M client Firestore reads.
// All endpoints sit behind requireFirebaseAuth in server.ts and return strictly sanitized public fields.
import type { Express } from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import type { AuthenticatedRequest } from './apiAuth';
import { serverDb } from './firebaseServer';
import { sharedFirestoreCache } from './firestoreCache';

const CAN_USE_FIRESTORE = Boolean(
  process.env.K_SERVICE ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    process.env.FIRESTORE_EMULATOR_HOST,
);

export const DEFAULT_GROUP_ID = 'group-koktuma';

const LEADERBOARD_TTL_MS = 90_000; // 90s shared RAM cache across all students
const DEFAULT_SQUAD_TTL_MS = 90_000; // 90s shared RAM cache for global lobby

let pendingDefaultGroupXp = 0;
let defaultGroupFlushTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Buffers XP earned by students in the global default lobby (`group-koktuma`)
 * and flushes once every 60s instead of contending on 1 document inside every question transaction.
 */
export function bufferDefaultGroupXp(xp: number): void {
  if (!xp || xp <= 0) return;
  pendingDefaultGroupXp += xp;
  if (!CAN_USE_FIRESTORE || defaultGroupFlushTimer) return;
  defaultGroupFlushTimer = setTimeout(async () => {
    defaultGroupFlushTimer = null;
    const delta = pendingDefaultGroupXp;
    pendingDefaultGroupXp = 0;
    if (delta <= 0) return;
    try {
      await serverDb.doc(`groups/${DEFAULT_GROUP_ID}`).set(
        { currentXp: FieldValue.increment(delta) },
        { merge: true },
      );
      sharedFirestoreCache.invalidate(`squad:${DEFAULT_GROUP_ID}`);
    } catch {
      // Non-critical aggregate counter; ignore if transient error
    }
  }, 60_000);
  if (typeof (defaultGroupFlushTimer as any)?.unref === 'function') {
    (defaultGroupFlushTimer as any).unref();
  }
}

export interface CachedLeaderboardPayload {
  users: { id: string; name: string; avatar: string; value: number }[];
  clans: { id: string; name: string; value: number }[];
  cachedAt: number;
}

export function registerCachedReads(app: Express): void {
  // Shared leaderboard for 2D School & Weekly Championship (1 Firestore batch per 90s for ALL students)
  app.get('/api/cache/leaderboard', async (_req: AuthenticatedRequest, res) => {
    if (!CAN_USE_FIRESTORE) {
      return res.json({ users: [], clans: [], cachedAt: Date.now() });
    }
    try {
      const data = await sharedFirestoreCache.getOrLoad(
        'leaderboard:school:v1',
        LEADERBOARD_TTL_MS,
        async (): Promise<CachedLeaderboardPayload> => {
          const [usersSnap, clansSnap] = await Promise.all([
            serverDb.collection('users').orderBy('weeklyXp', 'desc').limit(15).get(),
            serverDb.collection('clans').orderBy('xpTotal', 'desc').limit(15).get(),
          ]);
          return {
            users: usersSnap.docs.map((d) => {
              const x = d.data() || {};
              return {
                id: d.id,
                name: String(x.displayName || x.name || 'Студент').slice(0, 32),
                avatar: String(x.avatar || '🐺'),
                value: Number(x.weeklyXp) || 0,
              };
            }),
            clans: clansSnap.docs.map((d) => {
              const x = d.data() || {};
              return {
                id: d.id,
                name: `${x.name || '—'}${x.tag ? ` [${x.tag}]` : ''}`,
                value: Number(x.xpTotal) || 0,
              };
            }),
            cachedAt: Date.now(),
          };
        },
      );
      res.set('Cache-Control', 'private, max-age=45');
      return res.json(data);
    } catch (err) {
      console.warn('[cachedReads] leaderboard fallback:', err);
      return res.json({ users: [], clans: [], cachedAt: Date.now() });
    }
  });

  // Shared snapshot of the global default squad (`group-koktuma`) so clients don't open
  // unbounded real-time `onSnapshot` listeners on thousands of members!
  app.get('/api/cache/default-squad', async (_req: AuthenticatedRequest, res) => {
    if (!CAN_USE_FIRESTORE) {
      return res.json({ group: null, members: [], cachedAt: Date.now() });
    }
    try {
      const data = await sharedFirestoreCache.getOrLoad(
        `squad:${DEFAULT_GROUP_ID}`,
        DEFAULT_SQUAD_TTL_MS,
        async () => {
          const [groupSnap, topUsersSnap] = await Promise.all([
            serverDb.doc(`groups/${DEFAULT_GROUP_ID}`).get(),
            serverDb.collection('users').orderBy('weeklyXp', 'desc').limit(50).get(),
          ]);
          const groupData = groupSnap.exists
            ? { id: groupSnap.id, ...groupSnap.data() }
            : null;
          const nowMs = Date.now();
          const members = topUsersSnap.docs.map((d) => {
            const x = d.data() || {};
            const lastSeenMs = x.lastSeen ? new Date(x.lastSeen).getTime() : 0;
            const isRecent = nowMs - lastSeenMs < 20 * 60 * 1000;
            return {
              id: d.id,
              name: String(x.displayName || x.name || 'Студент').slice(0, 40),
              avatar: String(x.avatar || '🐺'),
              status: x.status === 'offline' || !isRecent ? 'offline' : x.status || 'online',
              statusText: String(x.statusText || ''),
              xp: Number(x.xp) || 0,
              weeklyXp: Number(x.weeklyXp) || 0,
              streak: Number(x.streak) || 0,
              questionsToday: Number(x.questionsToday) || 0,
              targetToday: Number(x.targetToday) || 30,
              totalQuestions: Number(x.totalQuestions) || 0,
              correctQuestions: Number(x.correctQuestions) || 0,
              accuracy: Number(x.accuracy) || 0,
              studyMinutes: Number(x.studyMinutes) || 0,
              strongestSubject: String(x.strongestSubject || 'Қазақстан тарихы'),
              weakestSubject: String(x.weakestSubject || 'Математикалық сауаттылық'),
              role: x.role || 'member',
              lastSeen: x.lastSeen || null,
            };
          });
          return {
            group: groupData,
            members,
            cachedAt: Date.now(),
          };
        },
      );
      res.set('Cache-Control', 'private, max-age=60');
      return res.json(data);
    } catch (err) {
      console.warn('[cachedReads] default-squad fallback:', err);
      return res.json({ group: null, members: [], cachedAt: Date.now() });
    }
  });
}
