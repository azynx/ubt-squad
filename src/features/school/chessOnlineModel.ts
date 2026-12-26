import type { Pos } from './chessRules';
import { newGame } from './chessRules';

/** A two-player chess game as stored in Firestore (chessGames/{id}); shared by client and server. */
export interface ChessGameDoc {
  white: string; black: string;
  whiteName: string; blackName: string;
  players: string[];
  status: 'invited' | 'active' | 'over' | 'declined';
  /** 64 characters, '.' for an empty square. */
  board: string;
  turn: 'w' | 'b';
  castle: string;
  ep: number;
  half: number;
  moves: string[];
  last?: { from: number; to: number } | null;
  result?: 'white' | 'black' | 'draw';
  reason?: string;
}

export const encodePos = (p: Pos) => ({ board: p.b.map((x) => x || '.').join(''), turn: p.turn, castle: p.castle || '-', ep: p.ep, half: p.half });

export function decodePos(g: Pick<ChessGameDoc, 'board' | 'turn' | 'castle' | 'ep' | 'half'>): Pos {
  return {
    b: String(g.board).padEnd(64, '.').slice(0, 64).split('').map((x) => (x === '.' ? '' : x)),
    turn: g.turn === 'b' ? 'b' : 'w',
    castle: g.castle === '-' ? '' : String(g.castle || ''),
    ep: Number.isInteger(g.ep) ? g.ep : -1,
    half: Number(g.half) || 0,
  };
}

/** The inviter plays white. */
export function newGameDoc(white: string, whiteName: string, black: string, blackName: string): ChessGameDoc {
  return { white, black, whiteName, blackName, players: [white, black], status: 'invited', ...encodePos(newGame()), moves: [], last: null };
}
