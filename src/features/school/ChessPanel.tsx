import React, { useEffect, useMemo, useState } from 'react';
import { botMove, colorOf, inCheck, legalMoves, newGame, outcome, play, type Color, type Move, type Pos } from './chessRules';

type Lang = 'kk' | 'ru';
type Mode = 'bot1' | 'bot2' | 'bot3' | 'duo';
const t = (lang: Lang, kk: string, ru: string) => (lang === 'ru' ? ru : kk);

// Solid glyphs for both sides; colour comes from CSS so white and black read clearly.
const GLYPH: Record<string, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export function ChessPanel({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const [mode, setMode] = useState<Mode>('bot2');
  const [history, setHistory] = useState<Pos[]>(() => [newGame()]);
  const [sel, setSel] = useState<number | null>(null);
  const [last, setLast] = useState<Move | null>(null);
  const [thinking, setThinking] = useState(false);
  const pos = history[history.length - 1];
  const moves = useMemo(() => legalMoves(pos), [pos]);
  const end = useMemo(() => outcome(pos), [pos]);
  const vsBot = mode !== 'duo';
  const myTurn = !vsBot || pos.turn === 'w';

  // The bot plays black, after a short pause so the move is visible.
  useEffect(() => {
    if (!vsBot || pos.turn !== 'b' || end) return;
    setThinking(true);
    const id = window.setTimeout(() => {
      const m = botMove(pos, Number(mode.slice(3)));
      if (m) { setHistory((h) => [...h, play(pos, m)]); setLast(m); }
      setThinking(false);
    }, 380);
    return () => { window.clearTimeout(id); setThinking(false); };
  }, [pos, vsBot, mode, end]);

  const restart = (m: Mode = mode) => { setMode(m); setHistory([newGame()]); setSel(null); setLast(null); };
  const undo = () => {
    const back = vsBot ? 2 : 1;
    if (history.length <= back) return;
    setHistory((h) => h.slice(0, h.length - back)); setSel(null); setLast(null);
  };

  const click = (s: number) => {
    if (end || !myTurn || thinking) return;
    const pc = pos.b[s];
    if (sel !== null) {
      const m = moves.find((x) => x.from === sel && x.to === s && (!x.promo || x.promo.toLowerCase() === 'q'));
      if (m) { setHistory((h) => [...h, play(pos, m)]); setLast(m); setSel(null); return; }
    }
    setSel(pc && colorOf(pc) === pos.turn ? s : null);
  };

  const targets = new Set(sel === null ? [] : moves.filter((m) => m.from === sel).map((m) => m.to));
  const checkSq = inCheck(pos) ? pos.b.indexOf(pos.turn === 'w' ? 'K' : 'k') : -1;
  const lost = (side: Color) => {
    const start = newGame().b.filter((p) => p && colorOf(p) === side).map((p) => p.toLowerCase());
    const now = pos.b.filter((p) => p && colorOf(p) === side).map((p) => p.toLowerCase());
    for (const p of now) start.splice(start.indexOf(p), 1);
    return start.sort((a, b) => VALUE[b] - VALUE[a]);
  };
  const who = (c: Color) => (c === 'w' ? t(lang, 'Ақтар', 'Белые') : t(lang, 'Қаралар', 'Чёрные'));
  const status = end
    ? end.kind === 'mate'
      ? `${t(lang, 'Мат!', 'Мат!')} ${vsBot ? (end.winner === 'w' ? t(lang, 'Сен жеңдің 🏆', 'Ты победил 🏆') : t(lang, 'Бот жеңді', 'Победил бот')) : `${who(end.winner)} ${t(lang, 'жеңді', 'победили')}`}`
      : t(lang, 'Тең ойын', 'Ничья')
    : thinking ? t(lang, 'Бот ойлануда…', 'Бот думает…')
      : `${who(pos.turn)} ${t(lang, 'жүреді', 'ходят')}${checkSq >= 0 ? ` · ${t(lang, 'шах!', 'шах!')}` : ''}`;

  return (
    <div className="sch-veil" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sch-panel sch-panel--wide sch-chess" role="dialog" aria-label={t(lang, 'Шахмат', 'Шахматы')}>
        <header><h2>♞ {t(lang, 'Шахмат', 'Шахматы')}</h2><button className="sch-x" onClick={onClose} aria-label="×">×</button></header>
        <div className="sch-tabs">
          {(['bot1', 'bot2', 'bot3', 'duo'] as Mode[]).map((m) => (
            <button key={m} className={mode === m ? 'is-on' : ''} onClick={() => restart(m)}>
              {m === 'duo' ? t(lang, '👥 Екі адам', '👥 Вдвоём') : `🤖 ${[t(lang, 'Оңай', 'Легко'), t(lang, 'Орташа', 'Средне'), t(lang, 'Қиын', 'Сложно')][Number(m.slice(3)) - 1]}`}
            </button>
          ))}
        </div>
        <p className={`sch-chess__status${end ? ' is-end' : ''}`} role="status">{status}</p>
        <div className="sch-chess__lost">{lost('b').map((p, i) => <span key={i} className="pc pc--b">{GLYPH[p]}</span>)}</div>
        <div className="sch-board">
          {pos.b.map((pc, s) => {
            const dark = ((s >> 3) + (s & 7)) % 2 === 1;
            const cls = ['sq', dark ? 'sq--d' : 'sq--l', sel === s && 'is-sel', last && (last.from === s || last.to === s) && 'is-last', s === checkSq && 'is-check', targets.has(s) && (pc ? 'is-hit' : 'is-dot')].filter(Boolean).join(' ');
            return (
              <button key={s} className={cls} onClick={() => click(s)} aria-label={`${'abcdefgh'[s & 7]}${8 - (s >> 3)}`}>
                {pc && <span className={`pc pc--${colorOf(pc)}`}>{GLYPH[pc.toLowerCase()]}</span>}
                {(s & 7) === 0 && <i className="sq__rank">{8 - (s >> 3)}</i>}
                {s >> 3 === 7 && <i className="sq__file">{'abcdefgh'[s & 7]}</i>}
              </button>
            );
          })}
        </div>
        <div className="sch-chess__lost">{lost('w').map((p, i) => <span key={i} className="pc pc--w">{GLYPH[p]}</span>)}</div>
        <div className="sch-chess__bar">
          <button className="sch-btn sch-btn--ghost" onClick={undo} disabled={thinking || history.length < 2}>↶ {t(lang, 'Қайтару', 'Отменить')}</button>
          <button className="sch-btn" onClick={() => restart()}>{t(lang, 'Жаңа ойын', 'Новая игра')}</button>
        </div>
      </div>
    </div>
  );
}
