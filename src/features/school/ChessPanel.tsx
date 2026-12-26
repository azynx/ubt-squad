import React, { useEffect, useMemo, useState } from 'react';
import { botMove, inCheck, newGame, outcome, play, type Color, type Move, type Pos } from './chessRules';
import { ChessBoard, LostRow } from './ChessBoard';
import { ChessOnline } from './ChessOnline';
import type { useMyChessGames } from './chessGames';
import type { Other } from './presence';

type Lang = 'kk' | 'ru';
type Mode = 'bot1' | 'bot2' | 'bot3' | 'duo' | 'online';
const t = (lang: Lang, kk: string, ru: string) => (lang === 'ru' ? ru : kk);

interface Props {
  lang: Lang;
  onClose: () => void;
  uid: string | null;
  others: Other[];
  games: ReturnType<typeof useMyChessGames>;
  /** Open straight on the online tab (from an invite). */
  online?: boolean;
}

export function ChessPanel({ lang, onClose, uid, others, games, online }: Props) {
  const [mode, setMode] = useState<Mode>(online || games.active ? 'online' : 'bot2');
  const [history, setHistory] = useState<Pos[]>(() => [newGame()]);
  const [last, setLast] = useState<Move | null>(null);
  const [thinking, setThinking] = useState(false);
  const pos = history[history.length - 1];
  const end = useMemo(() => outcome(pos), [pos]);
  const vsBot = mode.startsWith('bot');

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

  const restart = (m: Mode = mode) => { setMode(m); setHistory([newGame()]); setLast(null); };
  const undo = () => {
    const back = vsBot ? 2 : 1;
    if (history.length <= back) return;
    setHistory((h) => h.slice(0, h.length - back)); setLast(null);
  };

  const who = (c: Color) => (c === 'w' ? t(lang, 'Ақтар', 'Белые') : t(lang, 'Қаралар', 'Чёрные'));
  const status = end
    ? end.kind === 'mate'
      ? `${t(lang, 'Мат!', 'Мат!')} ${vsBot ? (end.winner === 'w' ? t(lang, 'Сен жеңдің 🏆', 'Ты победил 🏆') : t(lang, 'Бот жеңді', 'Победил бот')) : `${who(end.winner)} ${t(lang, 'жеңді', 'победили')}`}`
      : t(lang, 'Тең ойын', 'Ничья')
    : thinking ? t(lang, 'Бот ойлануда…', 'Бот думает…')
      : `${who(pos.turn)} ${t(lang, 'жүреді', 'ходят')}${inCheck(pos) ? ` · ${t(lang, 'шах!', 'шах!')}` : ''}`;

  const label = (m: Mode) => m === 'duo' ? t(lang, '👥 Екеуміз', '👥 Вдвоём')
    : m === 'online' ? `🌐 ${t(lang, 'Онлайн', 'Онлайн')}${games.incoming.length ? ` · ${games.incoming.length}` : ''}`
      : `🤖 ${[t(lang, 'Оңай', 'Легко'), t(lang, 'Орташа', 'Средне'), t(lang, 'Қиын', 'Сложно')][Number(m.slice(3)) - 1]}`;

  return (
    <div className="sch-veil" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sch-panel sch-panel--wide sch-chess" role="dialog" aria-label={t(lang, 'Шахмат', 'Шахматы')}>
        <header><h2>♞ {t(lang, 'Шахмат', 'Шахматы')}</h2><button className="sch-x" onClick={onClose} aria-label="×">×</button></header>
        <div className="sch-tabs">
          {(['online', 'bot1', 'bot2', 'bot3', 'duo'] as Mode[]).map((m) => (
            <button key={m} className={mode === m ? 'is-on' : ''} onClick={() => (m === 'online' ? setMode(m) : restart(m))}>{label(m)}</button>
          ))}
        </div>
        {mode === 'online' ? <ChessOnline lang={lang} uid={uid} others={others} games={games} /> : (
          <>
            <p className={`sch-chess__status${end ? ' is-end' : ''}`} role="status">{status}</p>
            <LostRow pos={pos} side="b" />
            <ChessBoard pos={pos} canMove={end || thinking ? null : vsBot ? 'w' : pos.turn} last={last}
              onMove={(m) => { setHistory((h) => [...h, play(pos, m)]); setLast(m); }} />
            <LostRow pos={pos} side="w" />
            <div className="sch-chess__bar">
              <button className="sch-btn sch-btn--ghost" onClick={undo} disabled={thinking || history.length < 2}>↶ {t(lang, 'Қайтару', 'Отменить')}</button>
              <button className="sch-btn" onClick={() => restart()}>{t(lang, 'Жаңа ойын', 'Новая игра')}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
