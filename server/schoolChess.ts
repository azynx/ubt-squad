// SQUAD School: online chess between two students. Every write happens here: the server
// checks whose turn it is and that the move is legal, using the same rules as the board.
import type { Express, RequestHandler } from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import { serverDb } from './firebaseServer';
import type { AuthenticatedRequest } from './apiAuth';
import { legalMoves, outcome, play, squareName, type Pos } from '../src/features/school/chessRules';
import { decodePos, encodePos, newGameDoc, type ChessGameDoc } from '../src/features/school/chessOnlineModel';

class ChessError extends Error {
  constructor(message: string, readonly status = 400) { super(message); }
}

const games = () => serverDb.collection('chessGames');
const gameId = (v: unknown) => {
  if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{8,64}$/.test(v)) throw new ChessError('Ойын табылмады.', 404);
  return v;
};
const userId = (v: unknown) => {
  if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{6,128}$/.test(v)) throw new ChessError('Ойыншы табылмады.', 404);
  return v;
};
const nameOf = (d: Record<string, any> | undefined) => String(d?.displayName || d?.name || 'Студент').trim().slice(0, 40) || 'Студент';

async function invite(uid: string, body: any) {
  const to = userId(body?.to);
  if (to === uid) throw new ChessError('Өзіңді шақыра алмайсың.');
  const [me, them] = await Promise.all([serverDb.doc(`users/${uid}`).get(), serverDb.doc(`users/${to}`).get()]);
  if (!them.exists) throw new ChessError('Ойыншы табылмады.', 404);
  // One open game or invite per student keeps the lobby clean.
  // Filtered in code: array-contains plus a second filter would need a composite index.
  const mine = await games().where('players', 'array-contains', uid).limit(40).get();
  if (mine.docs.some((d) => ['invited', 'active'].includes(d.data().status))) throw new ChessError('Сенде ашық ойын бар. Алдымен оны аяқта.');
  const ref = games().doc();
  await ref.set({ ...newGameDoc(uid, nameOf(me.data()), to, nameOf(them.data())), createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
  return { id: ref.id };
}

async function respond(uid: string, body: any) {
  const id = gameId(body?.id);
  const accept = body?.accept === true;
  await serverDb.runTransaction(async (tx) => {
    const ref = games().doc(id);
    const snap = await tx.get(ref);
    const g = snap.data() as ChessGameDoc | undefined;
    if (!g || !g.players.includes(uid)) throw new ChessError('Ойын табылмады.', 404);
    if (g.status !== 'invited') throw new ChessError('Шақыру енді белсенді емес.');
    // The invited player accepts or declines; the inviter can only cancel.
    if (accept && uid !== g.black) throw new ChessError('Шақыруды тек қарсылас қабылдай алады.', 403);
    tx.update(ref, accept
      ? { status: 'active', updatedAt: FieldValue.serverTimestamp() }
      : { status: 'declined', updatedAt: FieldValue.serverTimestamp() });
  });
  return { ok: true };
}

async function move(uid: string, body: any) {
  const id = gameId(body?.id);
  const from = Number(body?.from), to = Number(body?.to);
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from > 63 || to < 0 || to > 63) throw new ChessError('Жүріс дұрыс емес.');
  const promo = typeof body?.promo === 'string' ? body.promo.toLowerCase() : 'q';
  return serverDb.runTransaction(async (tx) => {
    const ref = games().doc(id);
    const snap = await tx.get(ref);
    const g = snap.data() as ChessGameDoc | undefined;
    if (!g || !g.players.includes(uid)) throw new ChessError('Ойын табылмады.', 404);
    if (g.status !== 'active') throw new ChessError('Ойын аяқталған.');
    const pos: Pos = decodePos(g);
    const myColor = uid === g.white ? 'w' : 'b';
    if (pos.turn !== myColor) throw new ChessError('Қазір қарсыласыңның жүрісі.');
    const m = legalMoves(pos).find((x) => x.from === from && x.to === to && (!x.promo || x.promo.toLowerCase() === promo));
    if (!m) throw new ChessError('Бұлай жүруге болмайды.');
    const next = play(pos, m);
    const end = outcome(next);
    const result = !end ? null : end.kind === 'mate' ? (end.winner === 'w' ? 'white' : 'black') : 'draw';
    tx.update(ref, {
      ...encodePos(next),
      last: { from, to },
      moves: FieldValue.arrayUnion(`${g.moves.length + 1}.${squareName(from)}${squareName(to)}${m.promo ? m.promo.toLowerCase() : ''}`),
      ...(result ? { status: 'over', result, reason: end!.kind === 'mate' ? 'mate' : end!.why } : {}),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { ok: true, result };
  });
}

async function resign(uid: string, body: any) {
  const id = gameId(body?.id);
  await serverDb.runTransaction(async (tx) => {
    const ref = games().doc(id);
    const snap = await tx.get(ref);
    const g = snap.data() as ChessGameDoc | undefined;
    if (!g || !g.players.includes(uid)) throw new ChessError('Ойын табылмады.', 404);
    if (g.status === 'invited') { tx.update(ref, { status: 'declined', updatedAt: FieldValue.serverTimestamp() }); return; }
    if (g.status !== 'active') return;
    tx.update(ref, { status: 'over', result: uid === g.white ? 'black' : 'white', reason: 'resign', updatedAt: FieldValue.serverTimestamp() });
  });
  return { ok: true };
}

export function registerSchoolChess(app: Express): void {
  const wrap = (fn: (uid: string, body: any) => Promise<unknown>): RequestHandler => async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });
    try {
      res.json(await fn(uid, req.body || {}));
    } catch (error) {
      const status = error instanceof ChessError ? error.status : 500;
      if (status === 500) console.error('[school-chess]', req.path, error);
      res.status(status).json({ error: error instanceof ChessError ? error.message : 'Қате шықты. Қайта көр.' });
    }
  };
  app.post('/api/school/chess/invite', wrap(invite));
  app.post('/api/school/chess/respond', wrap(respond));
  app.post('/api/school/chess/move', wrap(move));
  app.post('/api/school/chess/resign', wrap(resign));
}
