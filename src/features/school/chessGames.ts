import { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { apiFetch } from '../../lib/apiFetch';
import type { ChessGameDoc } from './chessOnlineModel';

export type ChessGame = ChessGameDoc & { id: string; updatedMs: number; createdMs: number };

/** Invites older than this are hidden: the other student has probably left. */
const INVITE_TTL = 10 * 60_000;

const ms = (v: any) => (v && typeof v.toMillis === 'function' ? v.toMillis() : 0);

/** Every game I am in that still matters: open invites, the game in progress, the last finished one. */
export function useMyChessGames(uid: string | undefined) {
  const [list, setList] = useState<ChessGame[]>([]);
  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      query(collection(db, 'chessGames'), where('players', 'array-contains', uid), limit(40)),
      (s) => setList(s.docs.map((d) => ({ ...(d.data() as ChessGameDoc), id: d.id, updatedMs: ms(d.data().updatedAt), createdMs: ms(d.data().createdAt) }))),
      () => setList([]),
    );
  }, [uid]);
  const now = Date.now();
  const live = list.filter((g) => g.status === 'active' || (g.status === 'invited' && (!g.createdMs || now - g.createdMs < INVITE_TTL)));
  return {
    active: live.find((g) => g.status === 'active') || null,
    incoming: live.filter((g) => g.status === 'invited' && g.black === uid),
    outgoing: live.find((g) => g.status === 'invited' && g.white === uid) || null,
    finished: list.filter((g) => g.status === 'over').sort((a, b) => b.updatedMs - a.updatedMs)[0] || null,
  };
}

async function call(path: string, body: unknown) {
  const res = await apiFetch(`/api/school/chess/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as any).error || 'Қате шықты. Қайта көр.');
  return data;
}

export const chessApi = {
  invite: (to: string) => call('invite', { to }) as Promise<{ id: string }>,
  respond: (id: string, accept: boolean) => call('respond', { id, accept }),
  move: (id: string, from: number, to: number, promo = 'q') => call('move', { id, from, to, promo }),
  resign: (id: string) => call('resign', { id }),
};
