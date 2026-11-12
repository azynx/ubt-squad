import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BadgeCheck, Check, Mic, MicOff, Music, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { SONGS, plainLine, type Song } from '../data/songs';
import { ruForm, useIeltsLang } from '../i18n';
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

/**
 * The song file. Google AI Studio does not sync binary files to the app, so when the mp3
 * cannot be played the same song is read from `/ielts/songs/<id>.txt` (base64 text).
 */
function songAudio(id: string): { el: HTMLAudioElement; release: () => void } {
  const el = new Audio(`/ielts/songs/${id}.mp3`);
  let url: string | null = null;
  let triedText = false;
  el.addEventListener('error', () => {
    if (triedText) return;
    triedText = true;
    void fetch(`/ielts/songs/${id}.txt`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((text) => {
        if (text.trimStart().startsWith('<')) throw new Error('no audio');
        const bin = atob(text.trim());
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
        el.src = url;
        el.load();
      })
      .catch(() => { /* no audio: lines fall back to the browser voice */ });
  });
  return { el, release: () => { el.pause(); if (url) URL.revokeObjectURL(url); } };
}

/**
 * Starts the song (from `at` seconds) as soon as it can play: the text copy may still be
 * downloading when the learner presses Play. Returns a function that cancels the wait.
 */
function startWhenReady(a: HTMLAudioElement, at: number | null, onFail?: () => void): () => void {
  let settled = false;
  const go = () => {
    if (settled) return;
    settled = true;
    a.removeEventListener('canplay', go);
    if (at !== null) a.currentTime = at;
    void a.play().catch(() => onFail?.());
  };
  if (a.readyState >= 3 && !a.error) go();
  else {
    a.addEventListener('canplay', go);
    window.setTimeout(() => { if (!settled) { settled = true; a.removeEventListener('canplay', go); onFail?.(); } }, 30000);
  }
  return () => { settled = true; a.removeEventListener('canplay', go); };
}

function usePlayer(song: Song) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const voice = useRef<SpeakHandle | null>(null);
  const stopAt = useRef<number | null>(null);
  const onDone = useRef<(() => void) | null>(null);
  const pending = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!song.audio) return;
    const { el: a, release } = songAudio(song.id);
    a.preload = 'auto';
    a.ontimeupdate = () => {
      if (stopAt.current !== null && a.currentTime >= stopAt.current) {
        a.pause(); stopAt.current = null;
        const cb = onDone.current; onDone.current = null; cb?.();
      }
    };
    a.onended = () => { const cb = onDone.current; onDone.current = null; cb?.(); };
    audio.current = a;
    return () => { release(); audio.current = null; };
  }, [song]);
  useEffect(() => () => voice.current?.cancel(), []);

  const stop = () => {
    pending.current?.(); pending.current = null;
    audio.current?.pause(); voice.current?.cancel(); stopAt.current = null; onDone.current = null;
  };

  /** Plays one line; calls `done` when it is over. */
  const playLine = (i: number, done?: () => void) => {
    stop();
    if (hasTimes(song) && audio.current) {
      stopAt.current = i + 1 < song.lines.length ? song.times![i + 1] : null;
      onDone.current = done ?? null;
      pending.current = startWhenReady(audio.current, song.times![i], () => {
        voice.current = speakText(plainLine(song.lines[i].text), { rate: 0.9, onEnd: () => done?.() });
      });
      return;
    }
    voice.current = speakText(plainLine(song.lines[i].text), { rate: 0.9, onEnd: (ok) => ok && done?.() });
  };
  /** Plays the whole song from `at` (or from where it stopped). */
  const playSong = (at: number | null) => {
    stop();
    if (audio.current) pending.current = startWhenReady(audio.current, at);
  };
  return { audio, playLine, playSong, stop };
}

// ---------- karaoke: Spotify-style now playing ----------

const COLORS: Record<string, [string, string]> = {
  'every-morning': ['#f59e0b', '#e8473b'],
  'have-you-ever': ['#0ea5b7', '#3157d4'],
  'this-time-tomorrow': ['#e23b5a', '#7b3fe4'],
  'if-i-could-fly': ['#8b5cf6', '#e0479e'],
  'i-wish-id-known': ['#4b6584', '#1f8fd6'],
  'band-seven': ['#1db954', '#c7a51a'],
};
const colorsOf = (song: Song) => COLORS[song.id] ?? ['#7b3fe4', '#e0479e'];
const songVars = (song: Song) => ({ '--c1': colorsOf(song)[0], '--c2': colorsOf(song)[1] } as React.CSSProperties);
const clock = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

function Cover({ song, size = 'md' }: { song: Song; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <div className="sp-cover" data-size={size} style={songVars(song)} aria-hidden="true">
      <span className="sp-cover-kicker">ҰБТ SQUAD ORIGINAL</span>
      <strong lang="en">{song.title}</strong>
      <span className="sp-cover-lvl">{song.cefr}</span>
    </div>
  );
}

function Karaoke({ song }: { song: Song }) {
  const { t } = useIeltsLang();
  const { audio, playLine, playSong, stop } = usePlayer(song);
  const [line, setLine] = useState(-1);
  const [sounding, setSounding] = useState(false);
  const [frac, setFrac] = useState(0);
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const timed = hasTimes(song);
  const n = song.lines.length;

  // Keep the current line in the middle of the lyrics card without moving the page.
  useEffect(() => {
    const box = boxRef.current; const live = liveRef.current;
    if (box && live) box.scrollTo({ top: live.offsetTop - box.clientHeight / 2 + live.clientHeight / 2, behavior: 'smooth' });
  }, [line]);
  useEffect(() => () => { playingRef.current = false; stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // «Loading» until the audio really sounds (the text copy can take a few seconds).
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const on = () => setSounding(true);
    const off = () => setSounding(false);
    a.addEventListener('playing', on);
    a.addEventListener('pause', off);
    a.addEventListener('waiting', off);
    return () => { a.removeEventListener('playing', on); a.removeEventListener('pause', off); a.removeEventListener('waiting', off); };
  }, [audio, song]);

  // Timed song: follow the audio clock.
  useEffect(() => {
    if (!timed || !playing) return;
    let raf = 0;
    const tick = () => {
      const a = audio.current;
      if (a) {
        const at = a.currentTime;
        const times = song.times!;
        let i = -1;
        for (let k = 0; k < times.length; k++) if (at >= times[k]) i = k;
        const end = i + 1 < times.length ? times[i + 1] : a.duration || at + 4;
        setNow(at); setLine(i);
        setFrac(i >= 0 ? Math.min(1, (at - times[i]) / Math.max(0.5, (end - times[i]) * 0.85)) : 0);
        if (a.ended) { setPlaying(false); return; }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [timed, playing, audio, song]);

  const fromLine = (i: number) => {
    if (i >= n) { playingRef.current = false; setPlaying(false); setLine(n); return; }
    setLine(i); setFrac(1);
    playLine(i, () => { if (playingRef.current) fromLine(i + 1); });
  };
  const jump = (i: number) => {
    const to = Math.max(0, Math.min(n - 1, i));
    if (timed && audio.current) { audio.current.currentTime = song.times![to]; if (!playing) { setLine(to); setFrac(0); } return; }
    if (playing) fromLine(to); else { setLine(to); setFrac(1); }
  };
  const toggle = () => {
    if (playing) { playingRef.current = false; setPlaying(false); stop(); return; }
    playingRef.current = true; setPlaying(true);
    if (timed && audio.current) { playSong(line < 0 ? 0 : null); return; }
    fromLine(line < 0 || line >= n ? 0 : line);
  };
  const restart = () => {
    playingRef.current = false; setPlaying(false); stop(); setLine(-1); setNow(0);
    if (audio.current) audio.current.currentTime = 0;
  };

  const duration = timed ? audio.current?.duration ?? 0 : n;
  const pos = timed ? now : Math.max(0, line + (playing ? 0.5 : 0));
  const pct = duration ? Math.min(100, (pos / duration) * 100) : 0;

  return (
    <div className="sp-now">
      <div className="sp-now-top">
        <Cover song={song} size="lg" />
        <div className="sp-now-meta">
          <span className="sp-label">{playing ? (timed && !sounding ? t(['Загружаем песню…', 'Ән жүктелуде…']) : t(['Сейчас играет', 'Қазір ойнап тұр'])) : t(['Оригинальная песня', 'Түпнұсқа ән'])}</span>
          <h1 lang="en">{song.title}</h1>
          <p><b className="sp-artist"><BadgeCheck size={15} aria-hidden="true" /> ҰБТ SQUAD</b> · {song.cefr} · {t(song.grammar)}</p>
          <p className="sp-credit">{t(['Слова и музыка: ҰБТ SQUAD. Песня создана специально для курса.', 'Сөзі мен әуені: ҰБТ SQUAD. Ән курс үшін арнайы жасалған.'])}</p>
        </div>
      </div>

      <div className="sp-progress" role="slider" aria-label={t(['Позиция', 'Орын'])} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} tabIndex={0}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const f = (e.clientX - r.left) / r.width;
          if (timed && audio.current) audio.current.currentTime = f * (audio.current.duration || 0); else jump(Math.floor(f * n));
        }}>
        <i style={{ width: `${pct}%` }} />
      </div>
      <div className="sp-times">
        <span>{timed ? clock(now) : `${Math.max(0, Math.min(n, line + 1))}`}</span>
        <span>{timed ? clock(duration) : `${n}`}</span>
      </div>

      <div className="sp-controls">
        <button type="button" className="sp-icon" aria-label={t(['С начала', 'Басынан'])} onClick={restart}><RotateCcw size={20} /></button>
        <button type="button" className="sp-icon" aria-label={t(['Предыдущая строка', 'Алдыңғы жол'])} onClick={() => jump(line - 1)}><SkipBack size={24} /></button>
        <button type="button" className="sp-play" aria-label={playing ? t(['Пауза', 'Кідіріс']) : t(['Играть', 'Ойнату'])} onClick={toggle}>{playing ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" style={{ marginLeft: 3 }} />}</button>
        <button type="button" className="sp-icon" aria-label={t(['Следующая строка', 'Келесі жол'])} onClick={() => jump(line + 1)}><SkipForward size={24} /></button>
        <span className="sp-icon sp-icon--ghost" aria-hidden="true"><Music size={20} /></span>
      </div>

      <section className="sp-lyrics" style={songVars(song)} aria-label={t(['Текст песни', 'Ән мәтіні'])}>
        <span className="sp-lyrics-title">{t(['Текст', 'Мәтін'])}</span>
        <div className="sp-lyrics-scroll" ref={boxRef} lang="en">
          {song.lines.map((l, i) => {
            const words = plainLine(l.text).split(' ');
            const lit = i === line ? Math.ceil(words.length * frac) : i < line ? words.length : 0;
            return (
              <p key={i} ref={i === line ? liveRef : undefined} data-live={i === line || undefined} data-past={i < line || undefined} onClick={() => jump(i)}>
                {words.map((w, k) => <span key={k} data-lit={k < lit || undefined}>{w} </span>)}
              </p>
            );
          })}
        </div>
      </section>
      {!timed && <p className="sp-note">{t(['Пока песню читает голос. Когда добавим музыку из Google Flow, здесь будет настоящее караоке под трек.', 'Әзірге әнді дауыс оқиды. Google Flow музыкасын қосқанда, мұнда трекпен нағыз караоке болады.'])}</p>}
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
  useEffect(() => { const { el, release } = songAudio(song.id); a.current = el; return release; }, [song]);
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
  const modes: Array<[Mode, [string, string]]> = [['karaoke', ['Караоке', 'Караоке']], ['game', ['Впиши слово', 'Сөзді жаз']], ['sing', ['Спой сам', 'Өзің айт']]];
  return (
    <div className="il-view sp" style={songVars(song)}>
      <TopBar onBack={onExit} label="SQUAD Songs" />
      <div className="sp-pills" role="group" aria-label={t(['Режим', 'Режим'])}>
        {modes.map(([id, name]) => <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}>{t(name)}</button>)}
      </div>
      {mode === 'karaoke' && <Karaoke key={song.id} song={song} />}
      {mode !== 'karaoke' && (
        <div className="sp-mini">
          <Cover song={song} size="sm" />
          <div><strong lang="en">{song.title}</strong><span>ҰБТ SQUAD · {song.cefr} · {t(song.grammar)}</span></div>
        </div>
      )}
      {mode === 'game' && <div className="sp-panel"><GapGame key={song.id} song={song} onScore={onScore} /></div>}
      {mode === 'sing' && <div className="sp-panel"><SingAlong key={song.id} song={song} /></div>}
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
  const levels = [...new Set(SONGS.map((s) => s.cefr))];
  return (
    <div className="il-view sp" style={songVars(SONGS[3] ?? SONGS[0])}>
      <TopBar onBack={onBack} label="IELTS" />
      <header className="sp-hero">
        <div className="sp-mosaic" aria-hidden="true">{SONGS.slice(0, 4).map((s) => <Cover key={s.id} song={s} size="sm" />)}</div>
        <div className="sp-hero-text">
          <span className="sp-label">{t(['Плейлист', 'Плейлист'])}</span>
          <h1>SQUAD Songs</h1>
          <p>{t(['Английский через песни: каждая про одну тему грамматики. Караоке, «впиши слово на слух» и «спой сам».', 'Ән арқылы ағылшын: әрқайсысы грамматиканың бір тақырыбы туралы. Караоке, «тыңдап сөзді жаз» және «өзің айт».'])}</p>
          <span className="sp-hero-meta"><b className="sp-artist"><BadgeCheck size={15} aria-hidden="true" /> ҰБТ SQUAD</b> · {t(['оригинальные песни', 'түпнұсқа әндер'])} · {SONGS.length} {t([ruForm(SONGS.length, ['песня', 'песни', 'песен']), 'ән'])} · {levels[0]}–{levels[levels.length - 1]}</span>
        </div>
      </header>
      <div className="sp-actions">
        <button type="button" className="sp-play sp-play--big" aria-label={t(['Открыть первую песню', 'Бірінші әнді ашу'])} onClick={() => setOpen(SONGS[0])}><Play size={30} fill="currentColor" style={{ marginLeft: 3 }} /></button>
        <span className="sp-actions-hint">{t(['Нажми на песню, чтобы открыть', 'Ашу үшін әнді бас'])}</span>
      </div>
      <ol className="sp-tracks">
        {SONGS.map((song, i) => (
          <li key={song.id}>
            <button type="button" className="sp-track" onClick={() => setOpen(song)}>
              <span className="sp-track-num"><span>{i + 1}</span><Play size={16} fill="currentColor" /></span>
              <Cover song={song} size="sm" />
              <span className="sp-track-main">
                <strong lang="en">{song.title}</strong>
                <span><em className="sp-badge">{song.cefr}</em>ҰБТ SQUAD · {song.audio ? 'Original' : t(['Голос', 'Дауыс'])}</span>
              </span>
              <span className="sp-track-gram">{t(song.grammar)}</span>
              <span className="sp-track-score">{scores[song.id] !== undefined ? `${scores[song.id]}%` : '—'}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
