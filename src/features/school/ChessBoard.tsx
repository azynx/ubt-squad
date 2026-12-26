import React, { useMemo, useState } from 'react';
import { colorOf, inCheck, legalMoves, newGame, type Color, type Move, type Pos } from './chessRules';

// Solid glyphs for both sides; colour comes from CSS so white and black read clearly.
export const GLYPH: Record<string, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** Pieces a side has lost, biggest first. */
export function lostPieces(pos: Pos, side: Color) {
  const start = newGame().b.filter((p) => p && colorOf(p) === side).map((p) => p.toLowerCase());
  for (const p of pos.b.filter((x) => x && colorOf(x) === side)) start.splice(start.indexOf(p.toLowerCase()), 1);
  return start.sort((a, b) => VALUE[b] - VALUE[a]);
}

interface Props {
  pos: Pos;
  /** Which side this player moves; null means nobody may move now. */
  canMove: Color | null;
  last: { from: number; to: number } | null;
  /** Black sees the board from their side. */
  flip?: boolean;
  onMove: (m: Move) => void;
}

/** The board: tap a piece, then a highlighted square. Pawns promote to a queen. */
export function ChessBoard({ pos, canMove, last, flip, onMove }: Props) {
  const [sel, setSel] = useState<number | null>(null);
  const moves = useMemo(() => legalMoves(pos), [pos]);
  const targets = new Set(sel === null ? [] : moves.filter((m) => m.from === sel).map((m) => m.to));
  const checkSq = inCheck(pos) ? pos.b.indexOf(pos.turn === 'w' ? 'K' : 'k') : -1;
  const order = flip ? [...Array(64).keys()].reverse() : [...Array(64).keys()];

  const click = (s: number) => {
    if (canMove !== pos.turn) return;
    if (sel !== null) {
      const m = moves.find((x) => x.from === sel && x.to === s && (!x.promo || x.promo.toLowerCase() === 'q'));
      if (m) { setSel(null); onMove(m); return; }
    }
    const pc = pos.b[s];
    setSel(pc && colorOf(pc) === pos.turn ? s : null);
  };

  return (
    <div className="sch-board">
      {order.map((s, i) => {
        const pc = pos.b[s];
        const dark = ((s >> 3) + (s & 7)) % 2 === 1;
        const cls = ['sq', dark ? 'sq--d' : 'sq--l', sel === s && 'is-sel', last && (last.from === s || last.to === s) && 'is-last', s === checkSq && 'is-check', targets.has(s) && (pc ? 'is-hit' : 'is-dot')].filter(Boolean).join(' ');
        return (
          <button key={s} className={cls} onClick={() => click(s)} aria-label={`${'abcdefgh'[s & 7]}${8 - (s >> 3)}`}>
            {pc && <span className={`pc pc--${colorOf(pc)}`}>{GLYPH[pc.toLowerCase()]}</span>}
            {(i & 7) === 0 && <i className="sq__rank">{8 - (s >> 3)}</i>}
            {i >> 3 === 7 && <i className="sq__file">{'abcdefgh'[s & 7]}</i>}
          </button>
        );
      })}
    </div>
  );
}

export function LostRow({ pos, side }: { pos: Pos; side: Color }) {
  return <div className="sch-chess__lost">{lostPieces(pos, side).map((p, i) => <span key={i} className={`pc pc--${side}`}>{GLYPH[p]}</span>)}</div>;
}
