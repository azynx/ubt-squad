// Global Founder's Birthday Broadcast Event + Live Platform Raid Counter.
// Triggered on-demand by the founder (dalelhanali517@gmail.com) via "МОЙ ДЕНЬ РОЖДЕНИЯ" button!
import type { Express, Request } from 'express';
import { isFounder, type AuthenticatedRequest } from './apiAuth';
import { serverAuth, serverDb } from './firebaseServer';

const FOUNDER_EMAIL = 'dalelhanali517@gmail.com';
const CONFIG_DOC = 'appConfig/founderBirthdayEvent';
const CAN_USE_FIRESTORE = Boolean(
  process.env.K_SERVICE ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    process.env.FIRESTORE_EMULATOR_HOST,
);

export interface FounderEventState {
  active: boolean;
  launchedAt: string | null;
  expiresAt: string | null;
  titleKk: string;
  titleRu: string;
  messageKk: string;
  messageRu: string;
  communityAnswers: number;
  communityGoal: number;
  version: number;
}

const DEFAULT_STATE: FounderEventState = {
  active: true,
  launchedAt: '2026-12-04T00:00:00.000Z',
  expiresAt: '2026-12-11T00:00:00.000Z',
  titleKk: '🎂 БҮГІН — ҰБТ SQUAD НЕГІЗІН ҚАЛАУШЫНЫҢ ТУҒАН КҮНІ!',
  titleRu: '🎂 СЕГОДНЯ ДЕНЬ РОЖДЕНИЯ ОСНОВАТЕЛЯ ҰБТ SQUAD!',
  messageKk:
    'Достар, бүгін менің туған күнім! Сендерге рақмет айтқым келеді: төмендегі 3D сыйлық капсуласын ашып, OVR 100 Алтын Легенда картасын, +500 XP, Жаңа жыл 3D тақырыбын және СТ Кураторда бонус минуттарды алып үлгеріңдер!',
  messageRu:
    'Ребята, сегодня мой день рождения! В честь праздника открыл для каждого 3D-капсулу с подарками: забирай OVR 100 Золотую Карту Легенды, +500 XP, анимированную Новогоднюю 3D-тему и бонусные минуты в СТ Кураторе!',
  communityAnswers: 42850,
  communityGoal: 100000,
  version: 1,
};

let cachedState: FounderEventState = { ...DEFAULT_STATE };
let lastLoadedAt = 0;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
const contributeHits = new Map<string, { count: number; resetAt: number }>();

async function loadState(force = false): Promise<FounderEventState> {
  if (!CAN_USE_FIRESTORE) return normalizeExpiry(cachedState);
  const now = Date.now();
  // 2-minute shared RAM cache so hundreds of polling students cost ~1 read per 2 min total
  if (!force && now - lastLoadedAt < 120_000) return normalizeExpiry(cachedState);
  lastLoadedAt = now;
  try {
    const snap = await serverDb.doc(CONFIG_DOC).get();
    if (snap.exists) {
      const data = snap.data() as Partial<FounderEventState> | undefined;
      if (data) {
        cachedState = {
          ...DEFAULT_STATE,
          ...data,
          communityAnswers: Number(data.communityAnswers) || DEFAULT_STATE.communityAnswers,
          communityGoal: Number(data.communityGoal) || DEFAULT_STATE.communityGoal,
          version: Number(data.version) || 1,
        };
      }
    }
  } catch {
    // Local dev without Firestore credentials stays on in-memory state cleanly.
  }
  return normalizeExpiry(cachedState);
}

function normalizeExpiry(s: FounderEventState): FounderEventState {
  if (s.active && s.expiresAt && Date.now() > Date.parse(s.expiresAt)) {
    return { ...s, active: false };
  }
  return s;
}

async function saveState(next: FounderEventState): Promise<FounderEventState> {
  cachedState = next;
  lastLoadedAt = Date.now();
  if (CAN_USE_FIRESTORE) {
    try {
      await serverDb.doc(CONFIG_DOC).set(next, { merge: true });
    } catch {
      // In-memory state already updated.
    }
  }
  return next;
}

async function isFounderRequest(req: Request): Promise<boolean> {
  if (process.env.NODE_ENV !== 'production' && req.header('x-dev-founder-preview') === '1') {
    return true;
  }
  const authReq = req as AuthenticatedRequest;
  const fbUser = authReq.firebaseUser;
  if (!fbUser) return false;
  if (isFounder(fbUser)) return true;
  if (fbUser.email?.toLowerCase() === FOUNDER_EMAIL) return true;
  if (!CAN_USE_FIRESTORE) return false;
  const uid = fbUser.uid;
  if (!uid) return false;
  try {
    const userRec = await serverAuth.getUser(uid);
    if (userRec.email?.toLowerCase() === FOUNDER_EMAIL) return true;
  } catch {
    // Fallback to Firestore user doc check.
  }
  try {
    const snap = await serverDb.doc(`users/${uid}`).get();
    const email = String(snap.data()?.email || '').toLowerCase();
    return email === FOUNDER_EMAIL;
  } catch {
    return false;
  }
}

export function registerFounderEventRoutes(app: Express): void {
  // Public read: guests & signed-in students see the active Birthday broadcast immediately
  app.get('/api/founder-event/state', async (_req, res) => {
    try {
      const state = await loadState();
      res.json(state);
    } catch {
      res.json(cachedState);
    }
  });

  // Founder-only launch switch: "МОЙ ДЕНЬ РОЖДЕНИЯ"
  app.post('/api/founder-event/launch', async (req, res) => {
    if (!(await isFounderRequest(req))) {
      return res.status(403).json({ error: 'Founder access required' });
    }
    const cur = await loadState(true);
    const body = (req.body || {}) as Partial<FounderEventState> & { durationHours?: number };
    const hours = Math.max(1, Math.min(168, Number(body.durationHours) || 72));
    const now = Date.now();
    const next: FounderEventState = {
      ...cur,
      active: true,
      launchedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + hours * 3600 * 1000).toISOString(),
      titleKk: String(body.titleKk || cur.titleKk || DEFAULT_STATE.titleKk).slice(0, 140),
      titleRu: String(body.titleRu || cur.titleRu || DEFAULT_STATE.titleRu).slice(0, 140),
      messageKk: String(body.messageKk || cur.messageKk || DEFAULT_STATE.messageKk).slice(0, 500),
      messageRu: String(body.messageRu || cur.messageRu || DEFAULT_STATE.messageRu).slice(0, 500),
      version: (cur.version || 1) + 1,
    };
    const saved = await saveState(next);
    return res.json(saved);
  });

  // Founder-only stop switch
  app.post('/api/founder-event/stop', async (req, res) => {
    if (!(await isFounderRequest(req))) {
      return res.status(403).json({ error: 'Founder access required' });
    }
    const cur = await loadState(true);
    const saved = await saveState({ ...cur, active: false });
    return res.json(saved);
  });

  // Community Raid counter increment (+1..+15 per quiz / ST answer), IP rate-limited
  app.post('/api/founder-event/contribute', async (req, res) => {
    const ip = String(req.ip || req.socket?.remoteAddress || 'anon');
    const now = Date.now();
    const bucket = contributeHits.get(ip);
    if (!bucket || now > bucket.resetAt) {
      contributeHits.set(ip, { count: 1, resetAt: now + 60_000 });
    } else if (bucket.count >= 30) {
      return res.status(429).json({ error: 'Too many contributions' });
    } else {
      bucket.count++;
    }

    const delta = Math.max(1, Math.min(15, Math.floor(Number(req.body?.delta) || 1)));
    const cur = await loadState();
    cachedState = {
      ...cur,
      communityAnswers: cur.communityAnswers + delta,
    };
    lastLoadedAt = Date.now();
    // Coalesce Firestore writes: flush at most once every 30s instead of every single quiz answer!
    if (CAN_USE_FIRESTORE && !flushTimer) {
      flushTimer = setTimeout(() => {
        flushTimer = null;
        void serverDb.doc(CONFIG_DOC).set(cachedState, { merge: true }).catch(() => {});
      }, 30_000);
      if (typeof (flushTimer as any)?.unref === 'function') (flushTimer as any).unref();
    }
    return res.json({
      communityAnswers: cachedState.communityAnswers,
      communityGoal: cachedState.communityGoal,
    });
  });
}
