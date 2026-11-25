import React, { useEffect, useRef, useState } from 'react';
import { sfx, tone } from './sound';
import './games.css';

/**
 * Class games for 2–4 players on one phone: everyone sits around it and gets a corner of the
 * screen (the far side is turned upside down). Four quick games: tap race, reflex, math duel and
 * a colour-word trap. First to the target wins the round; the match ends after five rounds.
 */

type GameId = 'tap' | 'reflex' | 'math' | 'color';
const PLAYERS = [
  { emoji: '🦊', col: '#ff5f7a' }, { emoji: '🐼', col: '#4fa3ff' }, { emoji: '🐸', col: '#38d27a' }, { emoji: '🐯', col: '#ffb020' },
];
const COLORS = [
  { kk: 'ҚЫЗЫЛ', ru: 'КРАСНЫЙ', hex: '#ff4d5e' }, { kk: 'КӨК', ru: 'СИНИЙ', hex: '#3d8bff' },
  { kk: 'ЖАСЫЛ', ru: 'ЗЕЛЁНЫЙ', hex: '#2fd06e' }, { kk: 'САРЫ', ru: 'ЖЁЛТЫЙ', hex: '#ffd21f' },
];
const ROUNDS = 5;
const rnd = (n: number) => Math.floor(Math.random() * n);

interface MathQ { text: string; right: number; options: number[][] }
function mathQ(players: number): MathQ {
  const a = 2 + rnd(8), b = 2 + rnd(8), op = rnd(3);
  const text = op === 0 ? `${a} × ${b}` : op === 1 ? `${a * 3} + ${b * 4}` : `${a * b + 10} − ${b}`;
  const right = op === 0 ? a * b : op === 1 ? a * 3 + b * 4 : a * b + 10 - b;
  const set = new Set([right]);
  while (set.size < 3) set.add(right + [-2, -1, 1, 2, 10, -10][rnd(6)]);
  const base = [...set];
  return { text, right, options: Array.from({ length: players }, () => [...base].sort(() => Math.random() - 0.5)) };
}

export function PartyGames({ lang, onClose }: { lang: 'kk' | 'ru'; onClose: () => void }) {
  const L = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);
  const [count, setCount] = useState(2);
  const [game, setGame] = useState<GameId | null>(null);
  const [wins, setWins] = useState<number[]>([0, 0, 0, 0]);
  const [round, setRound] = useState(0);
  const [roundWinner, setRoundWinner] = useState<number | null>(null);
  const [champion, setChampion] = useState<number | null>(null);
  // Per-round state.
  const [taps, setTaps] = useState<number[]>([0, 0, 0, 0]);
  const [signal, setSignal] = useState<'wait' | 'go'>('wait');
  const [out, setOut] = useState<boolean[]>([false, false, false, false]);
  const [q, setQ] = useState<MathQ | null>(null);
  const [frozen, setFrozen] = useState<number[]>([0, 0, 0, 0]);
  const [word, setWord] = useState({ text: 0, ink: 0, n: 0 });
  const [pts, setPts] = useState<number[]>([0, 0, 0, 0]);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const clearTimers = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };
  useEffect(() => clearTimers, []);

  const startRound = (g: GameId) => {
    clearTimers();
    setRoundWinner(null); setTaps([0, 0, 0, 0]); setOut([false, false, false, false]); setFrozen([0, 0, 0, 0]); setPts([0, 0, 0, 0]);
    if (g === 'reflex') { setSignal('wait'); later(() => { setSignal('go'); tone(880, { dur: 0.2, vol: 0.2, type: 'square' }); }, 1500 + Math.random() * 2500); }
    if (g === 'math') setQ(mathQ(count));
    if (g === 'color') {
      const tick = (n: number) => {
        const text = rnd(4), ink = Math.random() < 0.35 ? text : rnd(4);
        setWord({ text, ink, n });
        later(() => tick(n + 1), 950);
      };
      tick(0);
    }
  };
  const begin = (g: GameId) => { setGame(g); setWins([0, 0, 0, 0]); setRound(1); setChampion(null); startRound(g); };

  const finishRound = (winner: number) => {
    if (roundWinner !== null) return;
    clearTimers();
    setRoundWinner(winner);
    sfx.good();
    const next = wins.slice(); next[winner]++;
    setWins(next);
    later(() => {
      if (round >= ROUNDS) { setChampion(next.indexOf(Math.max(...next.slice(0, count)))); sfx.win(); return; }
      setRound((r) => r + 1); startRound(game!);
    }, 1600);
  };

  const hit = (p: number, option?: number) => {
    if (!game || roundWinner !== null || champion !== null) return;
    if (game === 'tap') {
      const next = taps.slice(); next[p]++; setTaps(next);
      tone(300 + next[p] * 12, { dur: 0.04, vol: 0.08, type: 'square' });
      if (next[p] >= 30) finishRound(p);
    } else if (game === 'reflex') {
      if (out[p]) return;
      if (signal === 'wait') { const o = out.slice(); o[p] = true; setOut(o); sfx.bad(); if (o.slice(0, count).every(Boolean)) startRound('reflex'); return; }
      finishRound(p);
    } else if (game === 'math' && q && option !== undefined) {
      if (Date.now() < frozen[p]) return;
      if (option === q.right) finishRound(p);
      else { const f = frozen.slice(); f[p] = Date.now() + 1200; setFrozen(f); sfx.bad(); later(() => setFrozen((x) => x.slice()), 1250); }
    } else if (game === 'color') {
      const next = pts.slice();
      if (word.text === word.ink) { next[p]++; sfx.coin(); } else { next[p] = Math.max(0, next[p] - 1); sfx.bad(); }
      setPts(next);
      setWord((w) => ({ ...w, text: (w.text + 1) % 4, ink: (w.text + 2) % 4 })); // one tap per word
      if (next[p] >= 3) finishRound(p);
    }
  };

  const games: [GameId, string, string, string, string][] = [
    ['tap', '⚡', 'Жылдам саусақ', 'Быстрый палец', L('Өз аймағыңды мүмкіндігінше жылдам бас. 30 басу — жеңіс.', 'Жми на свою зону как можно быстрее. 30 нажатий — победа.')],
    ['reflex', '🚦', 'Реакция', 'Реакция', L('Жасыл «БАС!» шыққанда бірінші бас. Ерте бассаң — раундтан шығасың.', 'Жми первым, когда загорится зелёное «ЖМИ!». Нажал раньше — выбыл из раунда.')],
    ['math', '🧮', 'Есеп жекпе-жегі', 'Математическая дуэль', L('Дұрыс жауапты бірінші тап. Қателессең — 1 секунд күтесің.', 'Найди верный ответ первым. Ошибся — ждёшь секунду.')],
    ['color', '🎨', 'Түс тұзағы', 'Цветовая ловушка', L('Сөз бен оның түсі сәйкес келгенде ғана бас. 3 ұпай — жеңіс.', 'Жми, только когда слово и его цвет совпадают. 3 очка — победа.')],
  ];

  if (!game) {
    return (
      <div className="gm-root" role="dialog" aria-label={L('Сынып ойындары', 'Игры для класса')}>
        <div className="gm-bar"><h2>🎲 {L('Сынып ойындары', 'Игры для класса')}</h2><button className="gm-x" onClick={onClose}>×</button></div>
        <div className="gm-stage"><div className="gm-center"><div className="gm-card">
          <h3>{L('Бір телефонда 2–4 ойыншы', '2–4 игрока на одном телефоне')}</h3>
          <p>{L('Телефонды үстелге қойып, айнала отырыңдар. Әркімнің өз бұрышы бар.', 'Положите телефон на стол и сядьте вокруг. У каждого свой угол экрана.')}</p>
          <div className="gm-row" style={{ marginBottom: 14 }}>
            {[2, 3, 4].map((n) => <button key={n} className="gm-btn gm-btn--ghost" aria-pressed={count === n} onClick={() => setCount(n)}>{PLAYERS.slice(0, n).map((p) => p.emoji).join('')} {n}</button>)}
          </div>
          <div className="party-list">
            {games.map(([id, icon, kk, ru, desc]) => (
              <button key={id} className="party-game" onClick={() => begin(id)}><b>{icon} {L(kk, ru)}</b><span>{desc}</span></button>
            ))}
          </div>
        </div></div></div>
      </div>
    );
  }

  const zone = (p: number) => {
    const me = PLAYERS[p];
    const won = roundWinner === p;
    let body: React.ReactNode = null;
    if (game === 'tap') body = <><div className="party-big">{taps[p]}</div><div className="party-bar"><i style={{ width: `${(taps[p] / 30) * 100}%`, background: me.col }} /></div><small>{L('Бас! Бас! Бас!', 'Жми! Жми! Жми!')}</small></>;
    if (game === 'reflex') body = out[p] ? <div className="party-big">❌ {L('Ерте!', 'Рано!')}</div> : <div className="party-big">{signal === 'go' ? L('БАС!', 'ЖМИ!') : L('Күт…', 'Жди…')}</div>;
    if (game === 'math' && q) body = (
      <>
        <div className="party-big">{q.text} = ?</div>
        <div className="party-opts">
          {q.options[p].map((o) => <button key={o} disabled={Date.now() < frozen[p]} onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); hit(p, o); }}>{o}</button>)}
        </div>
      </>
    );
    if (game === 'color') body = <><div className="party-big" style={{ color: COLORS[word.ink].hex }}>{COLORS[word.text][lang]}</div><small>⭐ {pts[p]} / 3</small></>;
    const bg = game === 'reflex' && !out[p] ? (signal === 'go' ? '#1f9d55' : '#8a1f2c') : `${me.col}33`;
    return (
      <div key={p} className="party-zone" data-flip={p < Math.ceil(count / 2) && count > 1 ? (count === 2 ? p === 0 : true) : false}
        style={{ background: bg, borderColor: me.col }}
        onPointerDown={(e) => { if (game !== 'math') { e.preventDefault(); hit(p); } }}>
        <div className="party-head"><span>{me.emoji}</span><b>{'🏆'.repeat(wins[p])}</b></div>
        <div className="party-body">{won ? <div className="party-big">🎉 {L('Жеңіс!', 'Победа!')}</div> : body}</div>
      </div>
    );
  };

  return (
    <div className="gm-root" role="dialog" aria-label={L('Сынып ойындары', 'Игры для класса')}>
      <div className="gm-bar">
        <h2>{games.find((g) => g[0] === game)?.[1]} {L('Раунд', 'Раунд')} {round}/{ROUNDS}</h2>
        <button className="gm-icon" onClick={() => { clearTimers(); setGame(null); }} aria-label={L('Ойындар', 'Игры')}>☰</button>
        <button className="gm-x" onClick={onClose} aria-label={L('Жабу', 'Закрыть')}>×</button>
      </div>
      <div className="gm-stage party-grid" data-n={count}>
        {Array.from({ length: count }, (_, p) => zone(p))}
        {champion !== null && (
          <div className="gm-center" style={{ background: 'rgba(0,0,0,0.6)', zIndex: 5 }}>
            <div className="gm-card">
              <div className="gm-big">{PLAYERS[champion].emoji}</div>
              <h3>{L('Чемпион!', 'Чемпион!')}</h3>
              <p>{PLAYERS.slice(0, count).map((pl, i) => `${pl.emoji} ${wins[i]}`).join('   ')}</p>
              <div className="gm-row">
                <button className="gm-btn" onClick={() => begin(game)}>{L('Қайтадан', 'Ещё раз')}</button>
                <button className="gm-btn gm-btn--ghost" onClick={() => setGame(null)}>{L('Басқа ойын', 'Другая игра')}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
