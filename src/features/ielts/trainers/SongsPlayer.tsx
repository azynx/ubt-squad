import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Mic, MicOff, Music, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { SONGS, plainLine, type Song } from '../data/songs';
import { useIeltsLang } from '../i18n';
import { speakText, type SpeakHandle } from '../speech';
import { TopBar } from '../ui';
import type { TrainerProps } from './shared';

// ---------- words and gaps ----------

interface Token { raw: string; word: string; key: boolean; before: string; after: string }

/** "{Have}" → key word "Have"; punctuation stays outside the gap. */
const tokenize = (text: string): Token[] =>
  text.split(' ').filter(Boolean).map((part) => {
    const key = /\{.+\}/.test(part);
    const bare = part.replace(/[{}]/g, '');
    const m = bare.match(/^([^A-Za-z']*)([A-Za-z'’-]+)([^A-Za-z']*)$/);
    return m ? { raw: part, word: m[2], key, before: m[1], after: m[3] } : { raw: part, word: bare, key, before: '', after: '' };
  });

const norm = (s: string) => s.toLowerCase().replace(/’/g, "'").replace(/[^a-z']/g, '');

type Level = 'easy' | 'medium' | 'hard' | 'expert';
const LEVELS: Array<{ id: Level; pct: number; name: [string, string] }> = [
  { id: 'easy', pct: 0, name: ['Лёгкий', 'Жеңіл'] },
  { id: 'medium', pct: 25, name: ['Средний', 'Орташа'] },
  { id: 'hard', pct: 50, name: ['Сложный', 'Қиын'] },
  { id: 'expert', pct: 100, name: ['Эксперт', 'Сарапшы'] },
];

/** Stable pseudo-random choice so a level always hides the same words. */
const pick = (seed: string) => { let x = 2166136261; for (let i = 0; i < seed.length; i++) { x ^= seed.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return x % 100; };

const isGap = (song: Song, line: number, index: number, token: Token, level: Level) => {
  if (token.key) return true;
  const pct = LEVELS.find((l) => l.id === level)!.pct;
  if (!pct || token.word.length < 3) return pct === 100 && token.word.length > 0 && /[a-z]/i.test(token.word);
  return pick(`${song.id}:${line}:${index}`) < pct;
};

// ---------- playback: song audio when it exists, otherwise the browser voice ----------

const hasTimes = (song: Song) => !!song.audio && !!song.times && song.times.length === song.lines.length;

function usePlayer(song: Song) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const voice = useRef<SpeakHandle | null>(null);
  const stopAt = useRef<number | null>(null);
  const onDone = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!song.audio) return;
    const a = new Audio(`/ielts/songs/${song.id}.mp3`);
    a.preload = 'auto';
    a.ontimeupdate = () => {
      if (stopAt.current !== null && a.currentTime >= stopAt.current) {
        a.pause(); stopAt.current = null;
        const cb = onDone.current; onDone.current = null; cb?.();
      }
    };
    a.onended = () => { const cb = onDone.current; onDone.current = null; cb?.(); };
    audio.current = a;
    return () => { a.pause(); audio.current = null; };
  }, [song]);
  useEffect(() => () => voice.current?.cancel(), []);

  const stop = () => { audio.current?.pause(); voice.current?.cancel(); stopAt.current = null; onDone.current = null; };

  /** Plays one line; calls `done` when it is over. */
  const playLine = (i: number, done?: () => void) => {
    stop();
    if (hasTimes(song) && audio.current) {
      const a = audio.current;
      a.currentTime = song.times![i];
      stopAt.current = i + 1 < song.lines.length ? song.times![i + 1] : null;
      onDone.current = done ?? null;
      void a.play().catch(() => { voice.current = speakText(plainLine(song.lines[i].text), { rate: 0.9, onEnd: () => done?.() }); });
      return;
    }
    voice.current = speakText(plainLine(song.lines[i].text), { rate: 0.9, onEnd: (ok) => ok && done?.() });
  };
  return { audio, playLine, stop };
}

// ---------- karaoke ----------

function Karaoke({ song }: { song: Song }) {
  const { t } = useIeltsLang();
  const { audio, playLine, stop } = usePlayer(song);
  const [line, setLine] = useState(-1);
  const [frac, setFrac] = useState(0);
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const timed = hasTimes(song);

  useEffect(() => { liveRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, [line]);
  useEffect(() => () => { playingRef.current = false; stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Timed song: follow the audio clock.
  useEffect(() => {
    if (!timed || !playing) return;
    let raf = 0;
    const tick = () => {
      const a = audio.current;
      if (a) {
        const now = a.currentTime;
        const times = song.times!;
        let i = -1;
        for (let k = 0; k < times.length; k++) if (now >= times[k]) i = k;
        const end = i + 1 < times.length ? times[i + 1] : a.duration || now + 4;
        setLine(i);
        setFrac(i >= 0 ? Math.min(1, (now - times[i]) / Math.max(0.5, (end - times[i]) * 0.85)) : 0);
        if (a.ended) { setPlaying(false); return; }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [timed, playing, audio, song]);

  const fromLine = (i: number) => {
    if (i >= song.lines.length) { playingRef.current = false; setPlaying(false); return; }
    setLine(i); setFrac(1);
    playLine(i, () => { if (playingRef.current) fromLine(i + 1); });
  };
  const toggle = () => {
    if (playing) { playingRef.current = false; setPlaying(false); stop(); return; }
    playingRef.current = true; setPlaying(true);
    if (timed && audio.current) { if (line < 0) audio.current.currentTime = 0; void audio.current.play(); return; }
    fromLine(line < 0 || line >= song.lines.length - 1 ? 0 : line);
  };

  return (
    <div className="il-stack">
      <div className="il-btn-row">
        <button type="button" className="b-btn" onClick={toggle}>{playing ? <><Pause size={18} aria-hidden="true" /> {t(['Пауза', 'Кідіріс'])}</> : <><Play size={18} aria-hidden="true" /> {t(['Включить', 'Қосу'])}</>}</button>
        <button type="button" className="b-btn b-btn--paper" onClick={() => { playingRef.current = false; setPlaying(false); stop(); setLine(-1); if (audio.current) audio.current.currentTime = 0; }}><RotateCcw size={16} aria-hidden="true" /> {t(['С начала', 'Басынан'])}</button>
      </div>
      <div className="il-song-lyrics" lang="en">
        {song.lines.map((l, i) => {
          const words = plainLine(l.text).split(' ');
          const lit = i === line ? Math.ceil(words.length * frac) : i < line ? words.length : 0;
          return (
            <React.Fragment key={i}>
              {l.section && <span className="il-song-section">{l.section}</span>}
              <p ref={i === line ? liveRef : undefined} data-live={i === line || undefined} data-past={i < line || undefined} onClick={() => { if (!timed) { playingRef.current = false; setPlaying(false); setLine(i); playLine(i); } else if (audio.current) { audio.current.currentTime = song.times![i]; } }}>
                {words.map((w, k) => <span key={k} data-lit={k < lit || undefined}>{w} </span>)}
              </p>
            </React.Fragment>
          );
        })}
      </div>
      {!timed && <p className="il-muted">{t(['Пока песня читается голосом. Как только загрузим музыку, здесь будет настоящее караоке.', 'Әзірге ән дауыспен оқылады. Музыка жүктелгенде, мұнда нағыз караоке болады.'])}</p>}
    </div>
  );
}

// ---------- gap game ----------

function GapGame({ song, onScore }: { song: Song; onScore: (pct: number) => void }) {
  const { t } = useIeltsLang();
  const { playLine, stop } = usePlayer(song);
  const [level, setLevel] = useState<Level>('easy');
  const [started, setStarted] = useState(false);
  const [line, setLine] = useState(0);
  const [filled, setFilled] = useState<Record<string, 'ok' | 'miss'>>({});
  const [value, setValue] = useState('');
  const [streak, setStreak] = useState(0);
  const [shake, setShake] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const gaps = useMemo(() => song.lines.map((l, i) => tokenize(l.text).map((tok, k) => (isGap(song, i, k, tok, level) ? k : -1)).filter((k) => k >= 0)), [song, level]);
  const total = gaps.reduce((n, g) => n + g.length, 0);
  const done = Object.keys(filled).length;
  const right = Object.values(filled).filter((v) => v === 'ok').length;
  const finished = started && line >= song.lines.length;
  const nextGap = !finished ? gaps[line]?.find((k) => !filled[`${line}:${k}`]) : undefined;

  useEffect(() => () => stop(), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (finished) onScore(total ? Math.round((right / total) * 100) : 100); }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { input.current?.focus(); }, [line, nextGap]);

  const goLine = (i: number) => { setLine(i); setValue(''); if (i < song.lines.length) playLine(i); };
  // A line without gaps (or fully filled) moves on by itself after it has played.
  useEffect(() => {
    if (!started || finished || nextGap !== undefined) return;
    const timer = window.setTimeout(() => goLine(line + 1), 900);
    return () => window.clearTimeout(timer);
  }, [started, finished, nextGap, line]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (skip = false) => {
    if (nextGap === undefined) return;
    const tok = tokenize(song.lines[line].text)[nextGap];
    if (skip || norm(value) === norm(tok.word)) {
      setFilled((f) => ({ ...f, [`${line}:${nextGap}`]: skip ? 'miss' : 'ok' }));
      setStreak((s) => (skip ? 0 : s + 1));
      setValue('');
    } else { setShake(true); window.setTimeout(() => setShake(false), 350); }
  };

  if (!started) {
    return (
      <div className="il-stack">
        <p className="il-lead">{t(['Песня играет по строке. Впиши пропущенные слова на слух. Чем выше уровень, тем больше пропусков.', 'Ән жолма-жол ойнайды. Тыңдап, түсіп қалған сөздерді жаз. Деңгей жоғары болған сайын, бос орын көбейеді.'])}</p>
        <div className="il-seg" role="group" aria-label={t(['Уровень', 'Деңгей'])}>
          {LEVELS.map((l) => <button key={l.id} type="button" aria-pressed={level === l.id} onClick={() => setLevel(l.id)}>{t(l.name)}</button>)}
        </div>
        <p className="il-muted">{t([`Пропусков: ${total}`, `Бос орын: ${total}`])}</p>
        <div className="il-btn-row"><button type="button" className="b-btn" onClick={() => { setStarted(true); setFilled({}); setStreak(0); goLine(0); }}><Play size={18} aria-hidden="true" /> {t(['Начать', 'Бастау'])}</button></div>
      </div>
    );
  }

  if (finished) {
    const pct = total ? Math.round((right / total) * 100) : 100;
    return (
      <div className="il-stack">
        <h2 className="il-h2">{pct}%</h2>
        <p className="il-lead">{t([`Угадано на слух: ${right} из ${total}.`, `Тыңдап табылды: ${right} / ${total}.`])} {pct >= 80 ? t(['Попробуй уровень выше!', 'Жоғарырақ деңгейді байқап көр!']) : t(['Послушай караоке ещё раз и повтори.', 'Караокені тағы тыңдап, қайтала.'])}</p>
        <div className="il-btn-row"><button type="button" className="b-btn" onClick={() => setStarted(false)}><RotateCcw size={16} aria-hidden="true" /> {t(['Ещё раз', 'Тағы бір рет'])}</button></div>
      </div>
    );
  }

  return (
    <div className="il-stack">
      <div className="il-row">
        <span className="il-chip il-chip--paper">{line + 1}/{song.lines.length}</span>
        <span className="il-chip il-chip--paper">{done}/{total}</span>
        {streak >= 3 && <span className="il-chip il-chip--tone">🔥 {streak}</span>}
      </div>
      <div className="il-song-lyrics il-song-game" lang="en">
        {song.lines.slice(Math.max(0, line - 2), line + 1).map((l, off) => {
          const i = Math.max(0, line - 2) + off;
          return (
            <p key={i} data-live={i === line || undefined} data-past={i < line || undefined}>
              {tokenize(l.text).map((tok, k) => {
                const gap = gaps[i].includes(k);
                const state = filled[`${i}:${k}`];
                if (!gap || state) return <span key={k} data-state={state}>{tok.before}{tok.word}{tok.after} </span>;
                return <span key={k}>{tok.before}<span className="il-song-blank" data-next={(i === line && k === nextGap) || undefined}>{'_'.repeat(Math.max(3, tok.word.length))}</span>{tok.after} </span>;
              })}
            </p>
          );
        })}
      </div>
      {nextGap !== undefined && (
        <form className="il-row" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <input ref={input} className="il-input il-song-input" data-shake={shake || undefined} value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder={t(['Слово…', 'Сөз…'])} lang="en" />
          <button type="submit" className="b-btn"><Check size={16} aria-hidden="true" /></button>
        </form>
      )}
      <div className="il-btn-row">
        <button type="button" className="b-btn b-btn--paper" onClick={() => playLine(line)}><RotateCcw size={16} aria-hidden="true" /> {t(['Повторить строку', 'Жолды қайталау'])}</button>
        {nextGap !== undefined && <button type="button" className="b-btn b-btn--paper" onClick={() => submit(true)}><SkipForward size={16} aria-hidden="true" /> {t(['Показать слово', 'Сөзді көрсету'])}</button>}
      </div>
    </div>
  );
}

// ---------- sing along ----------

function SingAlong({ song }: { song: Song }) {
  const { t } = useIeltsLang();
  const { playLine, stop } = usePlayer(song);
  const [line, setLine] = useState(0);
  const [heard, setHeard] = useState('');
  const [listening, setListening] = useState(false);
  const rec = useRef<any>(null);
  const Recognition = typeof window !== 'undefined' ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : null;

  useEffect(() => () => { stop(); try { rec.current?.abort(); } catch { /* already stopped */ } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const target = plainLine(song.lines[line].text).split(' ');
  const said = new Set(heard.split(/\s+/).map(norm).filter(Boolean));
  const hit = target.filter((w) => said.has(norm(w))).length;
  const pct = heard ? Math.round((hit / target.length) * 100) : null;

  const listen = () => {
    if (!Recognition) return;
    if (listening) { try { rec.current?.stop(); } catch { /* stopped */ } return; }
    stop();
    const r = new Recognition();
    r.lang = 'en-GB'; r.interimResults = true; r.continuous = false;
    r.onresult = (e: any) => { let s = ''; for (let i = 0; i < e.results.length; i++) s += `${e.results[i][0].transcript} `; setHeard(s.trim()); };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    setHeard(''); setListening(true); rec.current = r;
    try { r.start(); } catch { setListening(false); }
  };

  if (!Recognition) return <p className="il-muted">{t(['Этот браузер не умеет распознавать речь. Открой сайт в Chrome.', 'Бұл браузер сөйлеуді тани алмайды. Сайтты Chrome-да аш.'])}</p>;

  return (
    <div className="il-stack">
      <p className="il-lead">{t(['Послушай строку, потом нажми на микрофон и спой или скажи её. Зелёные слова распознаны.', 'Жолды тыңда, сосын микрофонды басып, айт не ән сал. Жасыл сөздер танылды.'])}</p>
      <span className="il-chip il-chip--paper">{line + 1}/{song.lines.length}</span>
      <p className="il-song-sing" lang="en">
        {target.map((w, k) => <span key={k} data-hit={heard ? (said.has(norm(w)) ? 'yes' : 'no') : undefined}>{w} </span>)}
      </p>
      {heard && <p className="il-muted" lang="en">{t(['Услышано:', 'Естілді:'])} {heard}</p>}
      {pct !== null && !listening && <span className="il-chip il-chip--tone">{pct}%</span>}
      <div className="il-btn-row">
        <button type="button" className="b-btn b-btn--paper" onClick={() => playLine(line)}><Play size={16} aria-hidden="true" /> {t(['Послушать', 'Тыңдау'])}</button>
        <button type="button" className="b-btn" onClick={listen}>{listening ? <><MicOff size={16} aria-hidden="true" /> {t(['Стоп', 'Тоқта'])}</> : <><Mic size={16} aria-hidden="true" /> {t(['Спеть', 'Айту'])}</>}</button>
        <button type="button" className="b-btn b-btn--paper" disabled={line >= song.lines.length - 1} onClick={() => { setHeard(''); setLine((l) => l + 1); }}><SkipForward size={16} aria-hidden="true" /> {t(['Дальше', 'Келесі'])}</button>
      </div>
    </div>
  );
}

// ---------- timing tool (owner only: ?songsync=1) ----------

function SyncTool({ song }: { song: Song }) {
  const a = useRef<HTMLAudioElement | null>(null);
  const [marks, setMarks] = useState<number[]>([]);
  useEffect(() => { const el = new Audio(`/ielts/songs/${song.id}.mp3`); a.current = el; return () => el.pause(); }, [song]);
  const mark = () => { if (a.current && marks.length < song.lines.length) setMarks((m) => [...m, Math.round(a.current!.currentTime * 100) / 100]); };
  useEffect(() => { const on = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); mark(); } }; window.addEventListener('keydown', on); return () => window.removeEventListener('keydown', on); });
  return (
    <section className="il-paper il-stack" data-tone="yellow">
      <h2 className="il-h3">Sync: {song.id}</h2>
      <div className="il-btn-row">
        <button type="button" className="b-btn" onClick={() => { setMarks([]); if (a.current) { a.current.currentTime = 0; void a.current.play(); } }}>Play from start</button>
        <button type="button" className="b-btn b-btn--paper" onClick={mark}>Mark line (Space)</button>
      </div>
      <p lang="en">{marks.length < song.lines.length ? `Next: ${plainLine(song.lines[marks.length].text)}` : 'All lines marked'}</p>
      <textarea className="il-input" rows={3} readOnly value={JSON.stringify(marks)} />
    </section>
  );
}

// ---------- screens ----------

type Mode = 'karaoke' | 'game' | 'sing';
const SCORE_KEY = 'ielts-songs-v1';
const readScores = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(SCORE_KEY) ?? '{}'); } catch { return {}; } };

function SongView({ song, onExit, onScore }: { song: Song; onExit: () => void; onScore: (pct: number) => void }) {
  const { t } = useIeltsLang();
  const [mode, setMode] = useState<Mode>('karaoke');
  const sync = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('songsync') && song.audio;
  return (
    <div className="il-view">
      <TopBar onBack={onExit} label="SQUAD Songs" />
      <section className="il-song-hero" data-on={undefined}>
        <span className="il-chip il-chip--paper">{song.cefr}</span>
        <h1 className="il-radio-title" lang="en">{song.title}</h1>
        <p className="il-muted">{t(song.grammar)}</p>
      </section>
      <div className="il-seg" role="group" aria-label={t(['Режим', 'Режим'])}>
        {([['karaoke', ['Караоке', 'Караоке']], ['game', ['Игра: пропуски', 'Ойын: бос орын']], ['sing', ['Спой сам', 'Өзің айт']]] as Array<[Mode, [string, string]]>).map(([id, name]) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}>{t(name)}</button>
        ))}
      </div>
      {mode === 'karaoke' && <Karaoke key={song.id} song={song} />}
      {mode === 'game' && <GapGame key={song.id} song={song} onScore={onScore} />}
      {mode === 'sing' && <SingAlong key={song.id} song={song} />}
      {sync && <SyncTool song={song} />}
    </div>
  );
}

/** «SQUAD Songs»: learn grammar and listening through course-written songs. */
export function SongsPlayer({ onBack, update }: TrainerProps) {
  const { t } = useIeltsLang();
  const [open, setOpen] = useState<Song | null>(null);
  const [scores, setScores] = useState(readScores);
  const save = (id: string, pct: number) => {
    const first = scores[id] === undefined;
    const next = { ...scores, [id]: Math.max(scores[id] ?? 0, pct) };
    setScores(next);
    try { localStorage.setItem(SCORE_KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
    if (first) update((c) => ({ ...c, xp: c.xp + 10 }));
  };
  if (open) return <SongView key={open.id} song={open} onExit={() => setOpen(null)} onScore={(pct) => save(open.id, pct)} />;
  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <p className="b-kicker"><Music size={14} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />SQUAD Songs</p>
        <h1 className="il-h2">{t(['Английский через песни', 'Ән арқылы ағылшын'])}</h1>
        <p className="il-lead">{t([
          'Каждая песня написана под одну тему грамматики. Пой караоке, вписывай пропущенные слова на слух и пой сам в микрофон.',
          'Әр ән грамматиканың бір тақырыбына жазылған. Караоке айт, тыңдап бос сөздерді жаз және микрофонға өзің айт.',
        ])}</p>
      </div>
      <div className="il-setlist">
        {SONGS.map((song) => (
          <button key={song.id} type="button" className="il-set" data-tone="yellow" onClick={() => setOpen(song)}>
            <div className="il-row">
              <span className="il-chip il-chip--tone">{song.cefr}</span>
              <span className="il-chip il-chip--paper">{song.audio ? t(['Музыка', 'Музыка']) : t(['Голос', 'Дауыс'])}</span>
              {scores[song.id] !== undefined && <span className="il-chip il-chip--paper">{scores[song.id]}%</span>}
            </div>
            <strong lang="en">{song.title}</strong>
            <span className="il-muted">{t(song.grammar)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
