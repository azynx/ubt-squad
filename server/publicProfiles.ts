// What a student may see about another student. users/{uid} holds the e-mail and other private
// fields, and Firestore rules cannot hide single fields, so the rules keep that document to its
// owner and the founder, and this allow-list is the only way to read someone else's profile.
// A field added to users/{uid} stays private until it is listed here.
import type { Express, RequestHandler } from 'express';
import { safeErrorCode } from '../src/lib/safeErrorCode';
import type { PublicProfile, WeeklyTopUser } from '../src/services/publicProfiles';
import { createUserRateLimit } from './apiAuth';
import { serverDb } from './firebaseServer';

type Data = Record<string, any>;
const num = (value: unknown) => (Number.isFinite(Number(value)) ? Number(value) : 0);

/** Students sometimes type their address into the name or bio: such a value is not shown. */
function publicText(value: unknown, user: Data, max: number): string {
  if (typeof value !== 'string') return '';
  const email = typeof user.email === 'string' ? user.email.trim().toLowerCase() : '';
  return email && value.toLowerCase().includes(email) ? '' : value.slice(0, max);
}

/** An ISO string, also for documents that store a Firestore Timestamp. */
function isoDate(value: any): string | undefined {
  if (typeof value === 'string') return value;
  return typeof value?.toDate === 'function' ? value.toDate().toISOString() : undefined;
}

function publicProfile(id: string, user: Data): PublicProfile {
  return {
    id,
    displayName: publicText(user.displayName, user, 120),
    name: publicText(user.name, user, 120),
    username: publicText(user.username, user, 64),
    avatar: typeof user.avatar === 'string' ? user.avatar : '',
    bio: publicText(user.bio, user, 1000),
    statusText: publicText(user.statusText, user, 1000),
    selectedSubjects: Array.isArray(user.selectedSubjects)
      ? user.selectedSubjects.filter((subject: unknown) => typeof subject === 'string').slice(0, 20)
      : undefined,
    createdAt: isoDate(user.createdAt),
    xp: num(user.xp),
    bestCombo: num(user.bestCombo),
    isVerified: !!user.isVerified,
    verificationType: typeof user.verificationType === 'string' ? user.verificationType : undefined,
    verifiedAt: isoDate(user.verifiedAt),
  };
}

const validId = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= 128 && !value.includes('/') &&
  value !== '.' && value !== '..' && !/^__.*__$/.test(value);

async function byId(id: unknown) {
  if (!validId(id)) return { profile: null };
  const snap = await serverDb.doc(`users/${id}`).get();
  return { profile: snap.exists ? publicProfile(snap.id, snap.data()!) : null };
}

async function byUsername(name: unknown) {
  if (typeof name !== 'string' || !name || name.length > 128) return { profile: null };
  const found = (await serverDb.collection('users').where('username', '==', name).limit(1).get()).docs[0];
  return { profile: found ? publicProfile(found.id, found.data()) : null };
}

async function weeklyTop(requested: unknown): Promise<{ users: WeeklyTopUser[] }> {
  const size = Math.min(10, Math.max(1, Math.trunc(num(requested ?? 10))));
  const snap = await serverDb.collection('users').orderBy('weeklyXp', 'desc').limit(size)
    .select('displayName', 'name', 'email', 'weeklyXp').get();
  return {
    users: snap.docs.map((found) => {
      const user = found.data();
      const name = publicText(user.displayName, user, 30) || publicText(user.name, user, 30) || '—';
      return { id: found.id, name, weeklyXp: num(user.weeklyXp) };
    }),
  };
}

export function registerPublicProfiles(app: Express): void {
  const route = (load: (query: Data) => Promise<unknown>): RequestHandler => async (req, res) => {
    try {
      res.json(await load(req.query));
    } catch (error: any) {
      console.error('[profiles]', req.path, safeErrorCode(String(error?.code ?? ''), 'profiles/read-failed'));
      res.status(500).json({ error: 'Профиль жүктелмеді. Қайта көр.' });
    }
  };
  // High on purpose: a follower list loads one profile per follower.
  app.use('/api/profiles', createUserRateLimit(600));
  app.get('/api/profiles/user', route((query) => byId(query.id)));
  app.get('/api/profiles/username', route((query) => byUsername(query.name)));
  app.get('/api/profiles/leaderboard', route((query) => weeklyTop(query.limit)));
}
