// Clans, leagues and Алтын. Every write happens here with the Admin SDK; the rules let
// clients read clans but never write them, so points, treasury and roles cannot be faked.
import type { Express, RequestHandler } from 'express';
import { FieldValue, type DocumentReference, type Transaction } from 'firebase-admin/firestore';
import { serverDb } from './firebaseServer';
import { isFounder, type AuthenticatedRequest } from './apiAuth';
import { sharedFirestoreCache } from './firestoreCache';
import {
  CLAN_PRICE, COLORS, LOGO_MAX_BYTES, EMBLEMS, FOCUSES, LIMITS, PERKS, PROMOTE_SHARE, REGIONS, TAG_RE, TIERS,
  altynBalance, clanLevel, clanScore, founderChecks, previousWeekKey, weekKey,
  type ClanFocus, type ClanPath, type ClanRole, type LeagueTier,
} from '../src/features/clans/model';

class ClanError extends Error {
  constructor(message: string, readonly status = 400) { super(message); }
}

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');
const docId = (v: unknown) => {
  if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{4,64}$/.test(v)) throw new ClanError('Invalid id');
  return v;
};

// A short list is enough to stop the obvious; the red flag handles the rest.
const BAD = /(сука|бля|хуй|пизд|ебан|ебат|долбо|шлюх|fuck|shit|bitch|nigg|қотақ|амың|шешеңді)/iu;
const clean = (text: string) => {
  if (BAD.test(text)) throw new ClanError('Бұл сөзді қолдануға болмайды.');
  return text;
};

const users = (uid: string) => serverDb.doc(`users/${uid}`);
const clans = (id: string) => serverDb.doc(`clans/${id}`);
const members = (clanId: string, uid: string) => serverDb.doc(`clans/${clanId}/members/${uid}`);
const requests = (clanId: string, uid: string) => serverDb.doc(`clans/${clanId}/requests/${uid}`);
const names = (lower: string) => serverDb.doc(`clanNames/${encodeURIComponent(lower)}`);

async function memberOf(tx: Transaction, uid: string) {
  const userSnap = await tx.get(users(uid));
  if (!userSnap.exists) throw new ClanError('Профиль табылмады.', 404);
  const user = userSnap.data()!;
  const clanId = typeof user.clanId === 'string' ? user.clanId : '';
  return { user, clanId };
}

async function requireRole(tx: Transaction, uid: string, roles: ClanRole[]) {
  const { user, clanId } = await memberOf(tx, uid);
  if (!clanId) throw new ClanError('Сен кланда емессің.');
  const me = await tx.get(members(clanId, uid));
  const clan = await tx.get(clans(clanId));
  if (!me.exists || !clan.exists) throw new ClanError('Клан табылмады.', 404);
  if (!roles.includes(me.data()!.role)) throw new ClanError('Бұған құқығың жоқ.', 403);
  return { user, clanId, me: me.data()!, clan: clan.data()! };
}

function profileOf(user: Record<string, any>, uid: string) {
  return {
    uid,
    name: str(user.displayName || user.name || 'Студент', 60),
    ...(typeof user.avatar === 'string' ? { avatar: user.avatar.slice(0, 200) } : {}),
  };
}

/* ---------------- create */
async function create(uid: string, body: any) {
  const name = clean(str(body.name, LIMITS.name[1]));
  const tag = str(body.tag, LIMITS.tag[1]).toUpperCase();
  const motto = clean(str(body.motto, LIMITS.motto[1]));
  const path: ClanPath = body.path === 'subject' ? 'subject' : 'leader';
  const focus = FOCUSES.includes(body.focus) ? (body.focus as ClanFocus) : 'unt';
  const emblem = (EMBLEMS as readonly string[]).includes(body.emblem) ? body.emblem : EMBLEMS[0];
  const color = (COLORS as readonly string[]).includes(body.color) ? body.color : COLORS[0];
  const region = (REGIONS as readonly string[]).includes(body.region) ? body.region : REGIONS[0];
  if (name.length < LIMITS.name[0]) throw new ClanError('Атауы тым қысқа.');
  if (tag.length < LIMITS.tag[0] || !TAG_RE.test(tag)) throw new ClanError('Тег 2–5 әріп немесе сан болсын.');
  clean(tag);

  const ref = serverDb.collection('clans').doc();
  return serverDb.runTransaction(async (tx) => {
    const { user, clanId } = await memberOf(tx, uid);
    if (clanId) throw new ClanError('Алдымен қазіргі кланнан шық.');
    const nameRef = names(name.toLowerCase());
    if ((await tx.get(nameRef)).exists) throw new ClanError('Мұндай атау бар. Басқасын таңда.');
    const balance = altynBalance(num(user.xp), num(user.altynSpent));
    const verdict = founderChecks(path, {
      xp: num(user.xp), streak: num(user.streak), totalQuestions: num(user.totalQuestions), accuracy: num(user.accuracy),
    }, balance);
    if (!verdict.ok) throw new ClanError('Клан құру шарттары әлі орындалмады.');
    const now = Date.now();
    const profile = profileOf(user, uid);
    tx.create(nameRef, { clanId: ref.id });
    tx.create(ref, {
      id: ref.id, name, nameLower: name.toLowerCase(), tag, motto, emblem, color, region, focus, path,
      open: body.open !== false, ownerId: uid, ownerName: profile.name,
      memberCount: 1, xpTotal: 0, treasury: 0, perks: [], tier: 'bronze' as LeagueTier, createdAt: now,
    });
    tx.create(members(ref.id, uid), { ...profile, role: 'leader', joinedAt: now, contributed: 0, donated: 0 });
    tx.update(users(uid), { clanId: ref.id, clanRole: 'leader', clanRequests: FieldValue.delete(), altynSpent: num(user.altynSpent) + CLAN_PRICE });
    return { clanId: ref.id };
  });
}

/* ---------------- join / requests */
async function join(uid: string, body: any) {
  const clanId = docId(body.clanId);
  const note = clean(str(body.note, LIMITS.note[1]));
  return serverDb.runTransaction(async (tx) => {
    const { user, clanId: current } = await memberOf(tx, uid);
    if (current) throw new ClanError('Алдымен қазіргі кланнан шық.');
    const clanSnap = await tx.get(clans(clanId));
    if (!clanSnap.exists) throw new ClanError('Клан табылмады.', 404);
    const clan = clanSnap.data()!;
    const profile = profileOf(user, uid);
    if (!clan.open) {
      const pending: string[] = Array.isArray(user.clanRequests) ? user.clanRequests : [];
      if (!pending.includes(clanId) && pending.length >= 5) throw new ClanError('Бір уақытта 5 кланға ғана өтінім беруге болады.');
      tx.set(requests(clanId, uid), { ...profile, note, xp: num(user.xp), createdAt: Date.now() });
      tx.update(users(uid), { clanRequests: FieldValue.arrayUnion(clanId) });
      return { status: 'requested' };
    }
    if (num(clan.memberCount) >= clanLevel(num(clan.xpTotal)).maxMembers) throw new ClanError('Кланда орын жоқ.');
    tx.create(members(clanId, uid), { ...profile, role: 'member', joinedAt: Date.now(), contributed: 0, donated: 0 });
    tx.update(clans(clanId), { memberCount: FieldValue.increment(1) });
    tx.update(users(uid), { clanId, clanRole: 'member', clanRequests: FieldValue.delete() });
    return { status: 'joined' };
  });
}

async function cancelRequest(uid: string, body: any) {
  const clanId = docId(body.clanId);
  const batch = serverDb.batch();
  batch.delete(requests(clanId, uid));
  batch.update(users(uid), { clanRequests: FieldValue.arrayRemove(clanId) });
  await batch.commit();
  return { ok: true };
}

async function decide(uid: string, body: any) {
  const target = docId(body.uid);
  const accept = body.accept === true;
  return serverDb.runTransaction(async (tx) => {
    const { clanId, clan } = await requireRole(tx, uid, ['leader', 'officer']);
    const reqSnap = await tx.get(requests(clanId, target));
    if (!reqSnap.exists) throw new ClanError('Өтінім табылмады.', 404);
    const targetUser = await tx.get(users(target));
    if (!accept) {
      tx.delete(requests(clanId, target));
      if (targetUser.exists) tx.update(users(target), { clanRequests: FieldValue.arrayRemove(clanId) });
      return { ok: true };
    }
    if (!targetUser.exists) throw new ClanError('Оқушы табылмады.', 404);
    if (targetUser.data()!.clanId) {
      tx.delete(requests(clanId, target));
      tx.update(users(target), { clanRequests: FieldValue.arrayRemove(clanId) });
      return { ok: false, error: 'Бұл оқушы басқа кланға кіріп кетті.' };
    }
    if (num(clan.memberCount) >= clanLevel(num(clan.xpTotal)).maxMembers) throw new ClanError('Кланда орын жоқ.');
    tx.create(members(clanId, target), { ...profileOf(targetUser.data()!, target), role: 'member', joinedAt: Date.now(), contributed: 0, donated: 0 });
    tx.update(clans(clanId), { memberCount: FieldValue.increment(1) });
    tx.update(users(target), { clanId, clanRole: 'member', clanRequests: FieldValue.arrayRemove(clanId) });
    tx.delete(requests(clanId, target));
    return { ok: true };
  });
}

/* ---------------- leave / kick / roles */
async function leave(uid: string) {
  return serverDb.runTransaction(async (tx) => {
    const { clanId } = await memberOf(tx, uid);
    if (!clanId) return { ok: true };
    const meSnap = await tx.get(members(clanId, uid));
    const clanSnap = await tx.get(clans(clanId));
    const clan = clanSnap.data();
    const role = meSnap.data()?.role;
    const others = num(clan?.memberCount) - 1;
    if (role === 'leader' && others > 0) throw new ClanError('Алдымен көшбасшылықты басқа мүшеге бер.');
    if (meSnap.exists) tx.delete(members(clanId, uid));
    tx.update(users(uid), { clanId: FieldValue.delete(), clanRole: FieldValue.delete() });
    if (clanSnap.exists) {
      if (others <= 0) {
        // Last one out closes the clan and frees its name.
        tx.delete(clans(clanId));
        if (clan?.nameLower) tx.delete(names(clan.nameLower));
      } else tx.update(clans(clanId), { memberCount: FieldValue.increment(-1) });
    }
    return { ok: true };
  });
}

async function kick(uid: string, body: any) {
  const target = docId(body.uid);
  if (target === uid) throw new ClanError('Өзіңді шығара алмайсың.');
  return serverDb.runTransaction(async (tx) => {
    const { clanId, me } = await requireRole(tx, uid, ['leader', 'officer']);
    const t = await tx.get(members(clanId, target));
    if (!t.exists) throw new ClanError('Мүше табылмады.', 404);
    const theirRole = t.data()!.role as ClanRole;
    if (theirRole === 'leader' || (me.role === 'officer' && theirRole === 'officer')) throw new ClanError('Бұған құқығың жоқ.', 403);
    tx.delete(members(clanId, target));
    tx.update(clans(clanId), { memberCount: FieldValue.increment(-1) });
    tx.update(users(target), { clanId: FieldValue.delete(), clanRole: FieldValue.delete() });
    return { ok: true };
  });
}

async function setRole(uid: string, body: any) {
  const target = docId(body.uid);
  const role = body.role as ClanRole;
  if (!['leader', 'officer', 'member'].includes(role) || target === uid) throw new ClanError('Invalid role');
  return serverDb.runTransaction(async (tx) => {
    const { clanId } = await requireRole(tx, uid, ['leader']);
    const t = await tx.get(members(clanId, target));
    if (!t.exists) throw new ClanError('Мүше табылмады.', 404);
    tx.update(members(clanId, target), { role });
    tx.update(users(target), { clanRole: role });
    if (role === 'leader') {
      // Handing over leadership: the old leader becomes an officer.
      tx.update(members(clanId, uid), { role: 'officer' });
      tx.update(users(uid), { clanRole: 'officer' });
      tx.update(clans(clanId), { ownerId: target, ownerName: t.data()!.name });
    }
    return { ok: true };
  });
}

/* ---------------- settings, treasury */
async function edit(uid: string, body: any) {
  return serverDb.runTransaction(async (tx) => {
    const { clanId } = await requireRole(tx, uid, ['leader']);
    const patch: Record<string, unknown> = {};
    if (typeof body.motto === 'string') patch.motto = clean(str(body.motto, LIMITS.motto[1]));
    if (typeof body.open === 'boolean') patch.open = body.open;
    if ((EMBLEMS as readonly string[]).includes(body.emblem)) patch.emblem = body.emblem;
    if ((COLORS as readonly string[]).includes(body.color)) patch.color = body.color;
    if ((REGIONS as readonly string[]).includes(body.region)) patch.region = body.region;
    if (FOCUSES.includes(body.focus)) patch.focus = body.focus;
    if (Object.keys(patch).length) tx.update(clans(clanId), patch);
    return { ok: true };
  });
}

async function donate(uid: string, body: any) {
  const amount = Math.floor(num(body.amount));
  if (amount < 10 || amount > 100_000) throw new ClanError('10-нан бастап сал.');
  return serverDb.runTransaction(async (tx) => {
    const { user, clanId } = await memberOf(tx, uid);
    if (!clanId) throw new ClanError('Сен кланда емессің.');
    const me = await tx.get(members(clanId, uid));
    if (!me.exists) throw new ClanError('Сен кланда емессің.');
    if (altynBalance(num(user.xp), num(user.altynSpent)) < amount) throw new ClanError('Алтын жетпейді.');
    tx.update(users(uid), { altynSpent: num(user.altynSpent) + amount });
    tx.update(members(clanId, uid), { donated: FieldValue.increment(amount) });
    tx.update(clans(clanId), { treasury: FieldValue.increment(amount) });
    return { ok: true };
  });
}

async function buyPerk(uid: string, body: any) {
  const perk = PERKS.find((p) => p.id === body.perkId);
  if (!perk) throw new ClanError('Invalid perk');
  return serverDb.runTransaction(async (tx) => {
    const { clanId, clan } = await requireRole(tx, uid, ['leader', 'officer']);
    const owned: string[] = Array.isArray(clan.perks) ? clan.perks : [];
    if (owned.includes(perk.id)) throw new ClanError('Бұл бұрыннан бар.');
    if (clanLevel(num(clan.xpTotal)).level < perk.minLevel) throw new ClanError(`Клан ${perk.minLevel}-деңгейге жетсін.`);
    if (num(clan.treasury) < perk.cost) throw new ClanError('Қазынада алтын жетпейді.');
    tx.update(clans(clanId), { treasury: FieldValue.increment(-perk.cost), perks: FieldValue.arrayUnion(perk.id) });
    return { ok: true };
  });
}

/* ---------------- logo: a small square image, stored in its own doc and served by GET */
const logos = (clanId: string) => serverDb.doc(`clanLogos/${clanId}`);
const SIGNATURES: Record<string, (b: Buffer) => boolean> = {
  'image/webp': (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP',
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b.subarray(1, 4).toString('ascii') === 'PNG',
};

async function setLogo(uid: string, body: any, founder: boolean) {
  if (body.remove === true) {
    const clanId = founder && typeof body.clanId === 'string' ? docId(body.clanId) : null;
    return serverDb.runTransaction(async (tx) => {
      const id = clanId ?? (await requireRole(tx, uid, ['leader'])).clanId;
      tx.delete(logos(id));
      tx.update(clans(id), { logoV: FieldValue.delete() });
      return { ok: true };
    });
  }
  const m = typeof body.data === 'string' ? /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(body.data) : null;
  if (!m) throw new ClanError('Сурет пішімі қолдау көрмейді.');
  const bytes = Buffer.from(m[2], 'base64');
  if (bytes.length < 64 || bytes.length > LOGO_MAX_BYTES) throw new ClanError('Сурет тым үлкен.');
  if (!SIGNATURES[m[1]](bytes)) throw new ClanError('Файл сурет емес сияқты.');
  return serverDb.runTransaction(async (tx) => {
    const { clanId } = await requireRole(tx, uid, ['leader']);
    const v = Date.now();
    tx.set(logos(clanId), { type: m[1], data: m[2], by: uid, updatedAt: v });
    tx.update(clans(clanId), { logoV: v });
    return { ok: true, logoV: v };
  });
}

/* ---------------- XP from studying → clan, called inside the reward transaction */
/** Reads first (Firestore transactions need all reads before writes); returns the writer. */
export async function clanRewardHook(tx: Transaction, uid: string, user: Record<string, any>): Promise<((xp: number) => void) | null> {
  const clanId = typeof user.clanId === 'string' ? user.clanId : '';
  if (!clanId || clanId.includes('/')) return null;
  const memberRef = members(clanId, uid);
  const member = await tx.get(memberRef);
  if (!member.exists) return null;
  const clanRef: DocumentReference = clans(clanId);
  const week = weekKey();
  const weekRef = serverDb.doc(`clanWeeks/${week}_${clanId}`);
  return (xp: number) => {
    if (xp <= 0) return;
    tx.update(clanRef, { xpTotal: FieldValue.increment(xp) });
    tx.update(memberRef, { contributed: FieldValue.increment(xp), [`week.${week}`]: FieldValue.increment(xp) });
    tx.set(weekRef, { clanId, week, points: FieldValue.increment(xp), updatedAt: Date.now() }, { merge: true });
  };
}

/* ---------------- league table, with lazy weekly promotion */
const finalizedWeeksChecked = new Set<string>();

async function finalizeWeek(week: string) {
  if (finalizedWeeksChecked.has(week)) return;
  finalizedWeeksChecked.add(week);
  const marker = serverDb.doc(`leagueWeeks/${week}`);
  try {
    await marker.create({ week, startedAt: Date.now() });
  } catch {
    return; // Another request already did (or is doing) it.
  }
  const weeks = await serverDb.collection('clanWeeks').where('week', '==', week).limit(3000).get();
  if (weeks.empty) {
    await marker.update({ doneAt: Date.now(), clans: 0 });
    return;
  }
  const refs = weeks.docs.map((d) => clans(String(d.data().clanId)));
  const snaps = await serverDb.getAll(...refs);
  const byTier = new Map<LeagueTier, { id: string; score: number }[]>();
  snaps.forEach((s, i) => {
    if (!s.exists) return;
    const c = s.data()!;
    const tier: LeagueTier = TIERS.includes(c.tier) ? c.tier : 'bronze';
    const list = byTier.get(tier) ?? [];
    list.push({ id: s.id, score: clanScore(num(weeks.docs[i].data().points), num(c.memberCount)) });
    byTier.set(tier, list);
  });
  const batches = [serverDb.batch()];
  let ops = 0;
  for (const [tier, list] of byTier) {
    list.sort((a, b) => b.score - a.score);
    const n = list.length;
    const move = n >= 3 ? Math.max(1, Math.floor(n * PROMOTE_SHARE)) : 0;
    const t = TIERS.indexOf(tier);
    list.forEach((c, i) => {
      let next = tier;
      let moved: 'up' | 'down' | 'stay' = 'stay';
      if (i < move && t < TIERS.length - 1) { next = TIERS[t + 1]; moved = 'up'; }
      else if (i >= n - move && t > 0) { next = TIERS[t - 1]; moved = 'down'; }
      batches[batches.length - 1].update(clans(c.id), { tier: next, lastWeek: { week, rank: i + 1, of: n, tier, moved } });
      if (++ops === 450) { batches.push(serverDb.batch()); ops = 0; }
    });
  }
  for (const b of batches) await b.commit();
  await marker.update({ doneAt: Date.now(), clans: weeks.size });
}

async function standings(_uid: string, query: any) {
  const prev = previousWeekKey();
  await finalizeWeek(prev).catch((e) => console.warn('[clans] finalize', prev, e));
  const tier: LeagueTier = TIERS.includes(query.tier) ? query.tier : 'bronze';
  const week = weekKey();
  return sharedFirestoreCache.getOrLoad(`clans:standings:${week}:${tier}`, 60_000, async () => {
    const points = await sharedFirestoreCache.getOrLoad(`clans:weekPoints:${week}`, 60_000, async () => {
      const weekDocs = await serverDb.collection('clanWeeks').where('week', '==', week).limit(3000).get();
      return new Map(weekDocs.docs.map((d) => [String(d.data().clanId), num(d.data().points)]));
    });
    const inTier = await serverDb.collection('clans').where('tier', '==', tier).limit(500).get();
    const rows = inTier.docs.map((d) => {
      const c = d.data();
      const p = points.get(d.id) ?? 0;
      return {
        clanId: d.id, name: c.name, tag: c.tag, emblem: c.emblem, color: c.color, region: c.region,
        memberCount: num(c.memberCount), points: p, score: clanScore(p, num(c.memberCount)), rank: 0,
        ...(typeof c.logoV === 'number' ? { logoV: c.logoV } : {}),
      };
    });
    rows.sort((a, b) => b.score - a.score || b.points - a.points || a.name.localeCompare(b.name));
    rows.forEach((r, i) => (r.rank = i + 1));
    return { week, tier, rows: rows.slice(0, 100), total: rows.length };
  });
}

/* ---------------- routes */
export function registerClans(app: Express): void {
  const wrap = (fn: (uid: string, input: any) => Promise<unknown>, from: 'body' | 'query' = 'body'): RequestHandler =>
    async (req: AuthenticatedRequest, res) => {
      const uid = req.firebaseUser?.uid;
      if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });
      try {
        const out = await fn(uid, (from === 'body' ? req.body : req.query) || {});
        if (from === 'body') sharedFirestoreCache.invalidatePrefix('clans:standings:');
        res.json(out);
      } catch (error) {
        const status = error instanceof ClanError ? error.status : 500;
        if (status === 500) console.error('[clans]', req.path, error);
        res.status(status).json({ error: error instanceof ClanError ? error.message : 'Қате шықты. Қайта көр.' });
      }
    };
  app.post('/api/clans/create', wrap(create));
  app.post('/api/clans/join', wrap(join));
  app.post('/api/clans/cancel-request', wrap(cancelRequest));
  app.post('/api/clans/decide', wrap(decide));
  app.post('/api/clans/leave', wrap(leave));
  app.post('/api/clans/kick', wrap(kick));
  app.post('/api/clans/role', wrap(setRole));
  app.post('/api/clans/edit', wrap(edit));
  app.post('/api/clans/donate', wrap(donate));
  app.post('/api/clans/perk', wrap(buyPerk));
  app.get('/api/clans/standings', wrap(standings, 'query'));
  app.post('/api/clans/logo', async (req: AuthenticatedRequest, res) => {
    const token = req.firebaseUser;
    if (!token?.uid) return res.status(401).json({ error: 'Кіру қажет.' });
    try {
      res.json(await setLogo(token.uid, req.body || {}, isFounder(token)));
    } catch (error) {
      const status = error instanceof ClanError ? error.status : 500;
      if (status === 500) console.error('[clans] logo', error);
      res.status(status).json({ error: error instanceof ClanError ? error.message : 'Қате шықты. Қайта көр.' });
    }
  });
  // Public: <img> tags cannot send a token. Only already-moderated clan logos are served.
  // Small in-memory cache so a public URL does not cost a Firestore read per request.
  const logoCache = new Map<string, { at: number; type: string; body: Buffer } | null>();
  app.get('/api/clans/logo/:clanId', async (req, res) => {
    try {
      const id = docId(req.params.clanId);
      const key = `${id}:${String(req.query.v ?? '')}`;
      let hit = logoCache.get(key);
      if (hit === undefined || (hit && Date.now() - hit.at > 10 * 60_000) || (hit === null && Math.random() < 0.05)) {
        const snap = await logos(id).get();
        hit = snap.exists ? { at: Date.now(), type: String(snap.data()!.type), body: Buffer.from(String(snap.data()!.data), 'base64') } : null;
        if (logoCache.size > 500) logoCache.delete(logoCache.keys().next().value!);
        logoCache.set(key, hit);
      }
      if (!hit) return res.status(404).end();
      res.setHeader('Content-Type', hit.type);
      res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(hit.body);
    } catch {
      res.status(404).end();
    }
  });
}
