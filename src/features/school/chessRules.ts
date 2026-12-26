/**
 * Chess rules with no UI: legal moves (castling, en passant, promotion), check, mate,
 * stalemate, and a small bot (alpha-beta search). Squares are 0..63, a8 = 0, h1 = 63.
 * White pieces are upper case (PNBRQK), black lower case.
 */

export type Color = 'w' | 'b';
export interface Pos { b: string[]; turn: Color; castle: string; ep: number; half: number }
export interface Move { from: number; to: number; promo?: string; castle?: 'K' | 'Q'; ep?: boolean }

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

export function newGame(): Pos {
  const b: string[] = [];
  for (const ch of START.replace(/\//g, '')) {
    if (/\d/.test(ch)) for (let i = 0; i < Number(ch); i++) b.push('');
    else b.push(ch);
  }
  return { b, turn: 'w', castle: 'KQkq', ep: -1, half: 0 };
}

export const colorOf = (p: string): Color | null => (!p ? null : p === p.toUpperCase() ? 'w' : 'b');
const rowOf = (s: number) => s >> 3;
const colOf = (s: number) => s & 7;
const on = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;

const KNIGHT = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KING = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const ROOK = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const BISHOP = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

/** Is square `s` attacked by any piece of colour `by`? */
export function attacked(b: string[], s: number, by: Color): boolean {
  const r = rowOf(s), c = colOf(s);
  const mine = (p: string, t: string) => p && colorOf(p) === by && p.toLowerCase() === t;
  const dir = by === 'w' ? 1 : -1; // white pawns attack upwards (towards row 0)
  for (const dc of [-1, 1]) { const rr = r + dir, cc = c + dc; if (on(rr, cc) && mine(b[rr * 8 + cc], 'p')) return true; }
  for (const [dr, dc] of KNIGHT) { const rr = r + dr, cc = c + dc; if (on(rr, cc) && mine(b[rr * 8 + cc], 'n')) return true; }
  for (const [dr, dc] of KING) { const rr = r + dr, cc = c + dc; if (on(rr, cc) && mine(b[rr * 8 + cc], 'k')) return true; }
  for (const [dirs, kinds] of [[ROOK, ['r', 'q']], [BISHOP, ['b', 'q']]] as const) {
    for (const [dr, dc] of dirs) {
      let rr = r + dr, cc = c + dc;
      while (on(rr, cc)) {
        const p = b[rr * 8 + cc];
        if (p) { if (colorOf(p) === by && (kinds as readonly string[]).includes(p.toLowerCase())) return true; break; }
        rr += dr; cc += dc;
      }
    }
  }
  return false;
}

const kingSq = (b: string[], col: Color) => b.indexOf(col === 'w' ? 'K' : 'k');
export const inCheck = (p: Pos, col: Color = p.turn) => attacked(p.b, kingSq(p.b, col), col === 'w' ? 'b' : 'w');

function pseudo(p: Pos): Move[] {
  const out: Move[] = [];
  const { b, turn } = p;
  const enemy: Color = turn === 'w' ? 'b' : 'w';
  for (let s = 0; s < 64; s++) {
    const pc = b[s];
    if (!pc || colorOf(pc) !== turn) continue;
    const r = rowOf(s), c = colOf(s), t = pc.toLowerCase();
    const add = (to: number) => {
      if (t === 'p' && (rowOf(to) === 0 || rowOf(to) === 7)) for (const pr of ['q', 'r', 'b', 'n']) out.push({ from: s, to, promo: turn === 'w' ? pr.toUpperCase() : pr });
      else out.push({ from: s, to });
    };
    if (t === 'p') {
      const d = turn === 'w' ? -1 : 1, start = turn === 'w' ? 6 : 1;
      if (on(r + d, c) && !b[(r + d) * 8 + c]) {
        add((r + d) * 8 + c);
        if (r === start && !b[(r + 2 * d) * 8 + c]) out.push({ from: s, to: (r + 2 * d) * 8 + c });
      }
      for (const dc of [-1, 1]) {
        if (!on(r + d, c + dc)) continue;
        const to = (r + d) * 8 + c + dc;
        if (b[to] && colorOf(b[to]) === enemy) add(to);
        if (to === p.ep) out.push({ from: s, to, ep: true });
      }
    } else if (t === 'n' || t === 'k') {
      for (const [dr, dc] of t === 'n' ? KNIGHT : KING) {
        const rr = r + dr, cc = c + dc;
        if (on(rr, cc) && colorOf(b[rr * 8 + cc]) !== turn) out.push({ from: s, to: rr * 8 + cc });
      }
      if (t === 'k') {
        const home = turn === 'w' ? 60 : 4;
        const [K, Q] = turn === 'w' ? ['K', 'Q'] : ['k', 'q'];
        if (s === home && !attacked(b, s, enemy)) {
          if (p.castle.includes(K) && !b[s + 1] && !b[s + 2] && !attacked(b, s + 1, enemy) && !attacked(b, s + 2, enemy)) out.push({ from: s, to: s + 2, castle: 'K' });
          if (p.castle.includes(Q) && !b[s - 1] && !b[s - 2] && !b[s - 3] && !attacked(b, s - 1, enemy) && !attacked(b, s - 2, enemy)) out.push({ from: s, to: s - 2, castle: 'Q' });
        }
      }
    } else {
      const dirs = t === 'r' ? ROOK : t === 'b' ? BISHOP : [...ROOK, ...BISHOP];
      for (const [dr, dc] of dirs) {
        let rr = r + dr, cc = c + dc;
        while (on(rr, cc)) {
          const q = b[rr * 8 + cc];
          if (colorOf(q) === turn) break;
          out.push({ from: s, to: rr * 8 + cc });
          if (q) break;
          rr += dr; cc += dc;
        }
      }
    }
  }
  return out;
}

export function play(p: Pos, m: Move): Pos {
  const b = p.b.slice();
  const pc = b[m.from];
  const captured = b[m.to];
  b[m.to] = m.promo || pc; b[m.from] = '';
  if (m.ep) b[m.to + (p.turn === 'w' ? 8 : -8)] = '';
  if (m.castle === 'K') { b[m.from + 1] = b[m.from + 3]; b[m.from + 3] = ''; }
  if (m.castle === 'Q') { b[m.from - 1] = b[m.from - 4]; b[m.from - 4] = ''; }
  let castle = p.castle;
  const drop = (ch: string) => { castle = castle.replace(ch, ''); };
  if (pc === 'K') { drop('K'); drop('Q'); }
  if (pc === 'k') { drop('k'); drop('q'); }
  for (const [sq, ch] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']] as [number, string][]) if (m.from === sq || m.to === sq) drop(ch);
  const isPawn = pc.toLowerCase() === 'p';
  const ep = isPawn && Math.abs(m.to - m.from) === 16 ? (m.to + m.from) / 2 : -1;
  return { b, turn: p.turn === 'w' ? 'b' : 'w', castle, ep, half: isPawn || captured ? 0 : p.half + 1 };
}

export function legalMoves(p: Pos): Move[] {
  return pseudo(p).filter((m) => !inCheck(play(p, m), p.turn));
}

export type Outcome = null | { kind: 'mate'; winner: Color } | { kind: 'draw'; why: 'stalemate' | 'fifty' | 'material' };

export function outcome(p: Pos): Outcome {
  if (legalMoves(p).length === 0) return inCheck(p) ? { kind: 'mate', winner: p.turn === 'w' ? 'b' : 'w' } : { kind: 'draw', why: 'stalemate' };
  if (p.half >= 100) return { kind: 'draw', why: 'fifty' };
  const rest = p.b.filter((x) => x && x.toLowerCase() !== 'k');
  if (rest.length === 0 || (rest.length === 1 && 'nb'.includes(rest[0].toLowerCase()))) return { kind: 'draw', why: 'material' };
  return null;
}

/* ---------------- the bot */
const VALUE: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const CENTER = (s: number) => 14 - (Math.abs(3.5 - rowOf(s)) + Math.abs(3.5 - colOf(s))) * 2;

function evaluate(p: Pos): number {
  let score = 0;
  p.b.forEach((pc, s) => {
    if (!pc) return;
    const t = pc.toLowerCase();
    let v = VALUE[t] + (t === 'k' ? 0 : CENTER(s));
    if (t === 'p') v += (colorOf(pc) === 'w' ? 6 - rowOf(s) : rowOf(s) - 1) * 6;
    score += colorOf(pc) === 'w' ? v : -v;
  });
  return p.turn === 'w' ? score : -score;
}

function search(p: Pos, depth: number, alpha: number, beta: number): number {
  const moves = legalMoves(p);
  if (moves.length === 0) return inCheck(p) ? -100000 - depth : 0;
  if (depth === 0) return evaluate(p);
  // Captures first: alpha-beta cuts more.
  moves.sort((a, b) => (p.b[b.to] ? VALUE[p.b[b.to].toLowerCase()] : 0) - (p.b[a.to] ? VALUE[p.b[a.to].toLowerCase()] : 0));
  for (const m of moves) {
    const v = -search(play(p, m), depth - 1, -beta, -alpha);
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

/** The bot's move. `level` 1..3 is the search depth; a little noise keeps games different. */
export function botMove(p: Pos, level = 2): Move | null {
  const moves = legalMoves(p);
  if (!moves.length) return null;
  let best: Move = moves[0], bestV = -Infinity;
  for (const m of moves) {
    const v = -search(play(p, m), level - 1, -Infinity, Infinity) + Math.random() * 12;
    if (v > bestV) { bestV = v; best = m; }
  }
  return best;
}

export const squareName = (s: number) => 'abcdefgh'[colOf(s)] + (8 - rowOf(s));
