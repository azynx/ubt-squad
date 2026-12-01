import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  BookOpen,
  Check,
  ExternalLink,
  Highlighter,
  Mic,
  MicOff,
  Music,
  Pause,
  Play,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  Youtube,
} from 'lucide-react';
import {
  InteractiveLine,
  MarkerToolbar,
  WordBankPanel,
  WordInspectorCard,
} from '../components/WordStudyUI';
import type { WordGloss } from '../data/cinema/types';
import {
  plainLine,
  SONG_ARTISTS,
  songArtistName,
  SONGS,
  type Song,
} from '../data/songs';
import { resolveWordForUi, type ResolvedWord } from '../data/wordLexicon';
import { ruForm, useIeltsLang } from '../i18n';
import { speakText, stopAllSpeech, type SpeakHandle } from '../speech';
import { TopBar } from '../ui';
import { useWordBank, type MarkerColor } from '../wordBank';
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
const pick = (seed: string) => {
  let x = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    x ^= seed.charCodeAt(i);
    x = Math.imul(x, 16777619) >>> 0;
  }
  return x % 100;
};

const isGap = (song: Song, line: number, index: number, token: Token, level: Level) => {
  if (token.key) return true;
  const pct = LEVELS.find((l) => l.id === level)!.pct;
  if (!pct || token.word.length < 3) return pct === 100 && token.word.length > 0 && /[a-z]/i.test(token.word);
  return pick(`${song.id}:${line}:${index}`) < pct;
};

// ---------- Apple iTunes public 30s AAC preview + official album cover (0 MB stored locally) ----------

interface ItunesInfo {
  previewUrl?: string;
  artworkUrl?: string;
  trackViewUrl?: string;
}

const ITUNES_MEM = new Map<string, ItunesInfo>();

function useItunesTrack(song: Song): ItunesInfo {
  const prebaked: ItunesInfo = useMemo(
    () => ({ artworkUrl: song.artworkUrl, previewUrl: song.previewUrl }),
    [song.artworkUrl, song.previewUrl],
  );
  const [info, setInfo] = useState<ItunesInfo>(() =>
    prebaked.artworkUrl && prebaked.previewUrl ? prebaked : ITUNES_MEM.get(song.id) ?? prebaked,
  );
  const isOriginal = !song.artist || song.artist === 'ҰБТ SQUAD';

  useEffect(() => {
    if (isOriginal) return;
    if (prebaked.artworkUrl && prebaked.previewUrl) {
      setInfo(prebaked);
      return;
    }
    if (ITUNES_MEM.has(song.id)) {
      setInfo({ ...prebaked, ...ITUNES_MEM.get(song.id)! });
      return;
    }
    const cacheKey = `sq_itunes_v1_${song.id}`;
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as ItunesInfo;
        ITUNES_MEM.set(song.id, parsed);
        setInfo(parsed);
        return;
      }
    } catch {
      /* ignore */
    }

    let alive = true;
    const term = song.itunesQuery || `${song.artist} ${song.title}`;
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=5`;
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!alive || !data || !Array.isArray(data.results)) return;
        const artistLow = (song.artist || '').toLowerCase();
        const titleLow = song.title.toLowerCase().replace(/[^a-z0-9 ]/g, '');
        const match =
          data.results.find(
            (r: any) =>
              String(r.artistName || '').toLowerCase().includes(artistLow.split(' ')[0]) &&
              String(r.trackName || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').includes(titleLow.split(' ')[0]),
          ) || data.results[0];
        if (!match) return;
        const next: ItunesInfo = {
          previewUrl: typeof match.previewUrl === 'string' ? match.previewUrl : undefined,
          artworkUrl:
            typeof match.artworkUrl100 === 'string'
              ? match.artworkUrl100.replace('100x100bb', '600x600bb')
              : undefined,
          trackViewUrl: typeof match.trackViewUrl === 'string' ? match.trackViewUrl : undefined,
        };
        ITUNES_MEM.set(song.id, next);
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        setInfo(next);
      })
      .catch(() => {
        /* offline or blocked: graceful fallback to custom vinyl cover + voice */
      });

    return () => {
      alive = false;
    };
  }, [song, isOriginal]);

  return info;
}

// ---------- playback: original mp3 / iTunes preview / browser voice ----------

const hasTimes = (song: Song) => !!song.audio && !!song.times && song.times.length === song.lines.length;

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
    window.setTimeout(() => { if (!settled) { settled = true; a.removeEventListener('canplay', go); onFail?.(); } }, 15000);
  }
  return () => { settled = true; a.removeEventListener('canplay', go); };
}

function usePlayer(song: Song, previewUrl?: string) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const voice = useRef<SpeakHandle | null>(null);
  const stopAt = useRef<number | null>(null);
  const onDone = useRef<(() => void) | null>(null);
  const pending = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (song.audio) {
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
    }
    if (previewUrl) {
      const a = new Audio(previewUrl);
      a.preload = 'metadata';
      a.onended = () => { const cb = onDone.current; onDone.current = null; cb?.(); };
      audio.current = a;
      return () => { a.pause(); audio.current = null; };
    }
    audio.current = null;
    return undefined;
  }, [song, previewUrl]);

  useEffect(() => () => voice.current?.cancel(), []);

  const stop = () => {
    pending.current?.(); pending.current = null;
    audio.current?.pause(); voice.current?.cancel(); stopAt.current = null; onDone.current = null;
  };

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

  const playSong = (at: number | null) => {
    stop();
    if (audio.current) pending.current = startWhenReady(audio.current, at);
  };

  return { audio, playLine, playSong, stop };
}

// ---------- covers & colors ----------

const COLORS: Record<string, [string, string]> = {
  'every-morning': ['#f59e0b', '#e8473b'],
  'have-you-ever': ['#0ea5b7', '#3157d4'],
  'this-time-tomorrow': ['#e23b5a', '#7b3fe4'],
  'if-i-could-fly': ['#8b5cf6', '#e0479e'],
  'i-wish-id-known': ['#4b6584', '#1f8fd6'],
  'band-seven': ['#1db954', '#c7a51a'],
};
const colorsOf = (song: Song): [string, string] => song.colors ?? COLORS[song.id] ?? ['#c97b63', '#3b322c'];
const songVars = (song: Song) => ({ '--c1': colorsOf(song)[0], '--c2': colorsOf(song)[1] } as React.CSSProperties);
const clock = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

function Cover({ song, size = 'md', artworkUrl }: { song: Song; size?: 'sm' | 'md' | 'lg'; artworkUrl?: string }) {
  const [failed, setFailed] = useState(false);
  const artist = songArtistName(song);
  const rawArt = artworkUrl || song.artworkUrl;
  const resolvedArt =
    rawArt && size === 'sm' ? rawArt.replace('600x600bb', '300x300bb') : rawArt;

  if (resolvedArt && !failed) {
    return (
      <div
        className="sp-cover"
        data-size={size}
        style={{ ...songVars(song), padding: 0, ...(size === 'sm' ? { borderRadius: 8 } : {}) }}
        aria-hidden="true"
      >
        <img
          src={resolvedArt}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', position: 'relative', zIndex: 2 }}
        />
      </div>
    );
  }
  return (
    <div className="sp-cover" data-size={size} style={{ ...songVars(song), borderRadius: size === 'sm' ? 8 : 10 }} aria-hidden="true">
      <span className="sp-cover-kicker">{artist === 'ҰБТ SQUAD' ? 'ҰБТ SQUAD ORIGINAL' : artist.toUpperCase()}</span>
      <strong lang="en">{song.title}</strong>
      <span className="sp-cover-lvl">{song.cefr}</span>
    </div>
  );
}

// ---------- Mode 1: Warm Lyric Study & Pastel Marker Highlighter ----------

function LyricStudy({
  song,
  itunes,
  wordBank,
  onOpenBank,
}: {
  song: Song;
  itunes: ItunesInfo;
  wordBank: ReturnType<typeof useWordBank>;
  onOpenBank: () => void;
}) {
  const { t } = useIeltsLang();
  const [activeMarker, setActiveMarker] = useState<MarkerColor | null>('butter');
  const [brushMode, setBrushMode] = useState(false);
  const [showTr, setShowTr] = useState<'both' | 'kz' | 'ru' | 'none'>('both');
  const [showVideo, setShowVideo] = useState(false);
  const [selectedTokenKey, setSelectedTokenKey] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<ResolvedWord | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const previewRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      previewRef.current?.pause();
      stopAllSpeech();
    };
  }, [song]);

  const togglePreview = () => {
    if (!itunes.previewUrl) return;
    if (!previewRef.current) {
      const a = new Audio(itunes.previewUrl);
      a.onended = () => setPreviewPlaying(false);
      previewRef.current = a;
    }
    if (previewPlaying) {
      previewRef.current.pause();
      setPreviewPlaying(false);
    } else {
      stopAllSpeech();
      void previewRef.current.play().then(() => setPreviewPlaying(true)).catch(() => setPreviewPlaying(false));
    }
  };

  const handleWordClick = (tokenKey: string, word: string, lineText: string) => {
    const resolved = resolveWordForUi(word, lineText, song.glossary);
    setSelectedTokenKey(tokenKey);
    setSelectedWord(resolved);

    if (brushMode) {
      if (activeMarker === null) {
        wordBank.setHighlight(tokenKey, null);
      } else {
        const cur = wordBank.highlights[tokenKey];
        wordBank.setHighlight(tokenKey, cur === activeMarker ? null : activeMarker);
      }
    }
  };

  const handlePickGloss = (g: WordGloss) => {
    setSelectedTokenKey(null);
    setSelectedWord({
      surface: g.en,
      lemma: g.en,
      pos: g.pos,
      ru: g.ru,
      kk: g.kk,
      example: g.example,
      ieltsTip: g.ieltsTip,
    });
  };

  const artist = songArtistName(song);
  const ytSearch = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${artist} ${song.title} lyrics`)}`;

  return (
    <div
      style={{
        display: 'grid',
        gap: 16,
        padding: 'clamp(14px, 2.5vw, 22px)',
        borderRadius: 20,
        background: '#faf7f0',
        color: '#1f1d1a',
        border: '1.5px solid #e3dacb',
      }}
    >
      {/* Top audio & full video strip */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Cover song={song} size="sm" artworkUrl={itunes.artworkUrl} />
          <div>
            <strong style={{ fontSize: 17, display: 'block' }} lang="en">{song.title}</strong>
            <span style={{ fontSize: 13, color: '#625b50', fontWeight: 600 }}>
              {artist} · {song.cefr} · {t(song.grammar)}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {itunes.previewUrl && (
            <button type="button" className="ws-bank-btn" style={{ background: '#b9ecc5', color: '#103a1c', borderColor: '#1f5c31' }} onClick={togglePreview}>
              {previewPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              {previewPlaying ? t(['Пауза (30с)', 'Кідіріс (30с)']) : t(['Превью трека (30с)', 'Ән үзіндісі (30с)'])}
            </button>
          )}
          {song.youtubeId && (
            <button type="button" className="ws-mode-pill" aria-pressed={showVideo} onClick={() => setShowVideo((v) => !v)}>
              <Youtube size={14} aria-hidden="true" />
              {showVideo ? t(['Скрыть YouTube', 'YouTube жасыру']) : t(['Полный трек (YouTube)', 'Толық ән (YouTube)'])}
            </button>
          )}
          <a href={song.youtubeId ? `https://www.youtube.com/watch?v=${song.youtubeId}` : ytSearch} target="_blank" rel="noreferrer" className="ws-mode-pill" style={{ textDecoration: 'none' }}>
            YouTube <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
      </div>

      {showVideo && song.youtubeId && (
        <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 14, overflow: 'hidden', background: '#141210' }}>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${song.youtubeId}?rel=0`}
            title={`${artist} - ${song.title}`}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {/* Pastel Marker Toolbar + Line Translation Toggle */}
      <MarkerToolbar
        activeMarker={activeMarker}
        onPickMarker={setActiveMarker}
        brushMode={brushMode}
        onToggleBrush={setBrushMode}
        savedCount={wordBank.savedCount}
        onOpenBank={onOpenBank}
      />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        <span style={{ fontSize: 11.5, fontWeight: 800, color: '#625b50', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {t(['Перевод строк:', 'Жол аудармасы:'])}
        </span>
        {(
          [
            ['both', 'KZ + RU'],
            ['kz', '🇰🇿 Қазақша'],
            ['ru', '🇷🇺 Русский'],
            ['none', t(['Только EN', 'Тек EN'])],
          ] as Array<['both' | 'kz' | 'ru' | 'none', string]>
        ).map(([m, lbl]) => (
          <button
            key={m}
            type="button"
            className="ws-mode-pill"
            aria-pressed={showTr === m}
            style={{ minHeight: 30, padding: '0 10px', fontSize: 12 }}
            onClick={() => setShowTr(m)}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Split Layout: Interactive Lyrics + Sticky KZ/RU Word Translator */}
      <div className="cm-workspace">
        <div style={{ display: 'grid', gap: 10 }}>
          {song.lines.map((line, idx) => (
            <div
              key={idx}
              style={{
                display: 'grid',
                gap: 6,
                padding: '13px 15px',
                borderRadius: 16,
                border: '1.5px solid #e3dacb',
                background: '#ffffff',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#8a7f70', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {line.section || `${t(['Строка', 'Жол'])} ${idx + 1}`}
                </span>
                <button
                  type="button"
                  className="ws-mode-pill"
                  style={{ minHeight: 28, padding: '0 9px', fontSize: 11.5 }}
                  onClick={() => speakText(plainLine(line.text), { rate: 0.88 })}
                >
                  <Volume2 size={12} aria-hidden="true" /> {t(['Произнести', 'Оқу'])}
                </button>
              </div>
              <p style={{ margin: 0, font: '700 clamp(16px, 2vw, 18.5px)/1.55 var(--b-font-text)', color: '#1f1d1a' }}>
                <InteractiveLine
                  sourceId={song.id}
                  lineIdx={idx}
                  text={line.text}
                  highlights={wordBank.highlights}
                  selectedTokenKey={selectedTokenKey}
                  isSaved={wordBank.isSaved}
                  onWordClick={handleWordClick}
                />
              </p>
              {showTr !== 'none' && (line.kk || line.ru) && (
                <div style={{ display: 'grid', gap: 3, paddingTop: 6, borderTop: '1px dashed #e6ddce', fontSize: 13.5, color: '#5d564b', fontWeight: 600 }}>
                  {(showTr === 'both' || showTr === 'kz') && line.kk && <span>🇰🇿 {line.kk}</span>}
                  {(showTr === 'both' || showTr === 'ru') && line.ru && <span>🇷🇺 {line.ru}</span>}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="cm-sticky-insp">
          <WordInspectorCard
            resolved={selectedWord}
            tokenKey={selectedTokenKey}
            currentMarker={selectedTokenKey ? (wordBank.highlights[selectedTokenKey] ?? null) : null}
            saved={selectedWord ? wordBank.isSaved(selectedWord.lemma || selectedWord.surface) : false}
            sourceKind="song"
            sourceId={song.id}
            sourceTitle={`${artist} — ${song.title}`}
            glossaryHints={song.glossary}
            onPickGlossaryWord={handlePickGloss}
            onSetHighlight={wordBank.setHighlight}
            onSaveWord={wordBank.saveWord}
            onRemoveWord={wordBank.removeWord}
          />
        </div>
      </div>
    </div>
  );
}

// ---------- Mode 2: Karaoke ----------

function Karaoke({ song, itunes }: { song: Song; itunes: ItunesInfo }) {
  const { t } = useIeltsLang();
  const { audio, playLine, playSong, stop } = usePlayer(song, itunes.previewUrl);
  const [line, setLine] = useState(-1);
  const [sounding, setSounding] = useState(false);
  const [frac, setFrac] = useState(0);
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showYoutube, setShowYoutube] = useState(false);
  const playingRef = useRef(false);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const timed = hasTimes(song);
  const hasPreview = !timed && !!itunes.previewUrl;
  const n = song.lines.length;
  const artist = songArtistName(song);

  useEffect(() => {
    const box = boxRef.current; const live = liveRef.current;
    if (box && live) box.scrollTo({ top: live.offsetTop - box.clientHeight / 2 + live.clientHeight / 2, behavior: 'smooth' });
  }, [line]);
  useEffect(() => () => { playingRef.current = false; stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const on = () => setSounding(true);
    const off = () => setSounding(false);
    a.addEventListener('playing', on);
    a.addEventListener('pause', off);
    a.addEventListener('waiting', off);
    return () => { a.removeEventListener('playing', on); a.removeEventListener('pause', off); a.removeEventListener('waiting', off); };
  }, [audio, song, itunes.previewUrl]);

  useEffect(() => {
    if ((!timed && !hasPreview) || !playing) return;
    let raf = 0;
    const tick = () => {
      const a = audio.current;
      if (a) {
        const at = a.currentTime;
        setNow(at);
        if (timed) {
          const times = song.times!;
          let i = -1;
          for (let k = 0; k < times.length; k++) if (at >= times[k]) i = k;
          const end = i + 1 < times.length ? times[i + 1] : a.duration || at + 4;
          setLine(i);
          setFrac(i >= 0 ? Math.min(1, (at - times[i]) / Math.max(0.5, (end - times[i]) * 0.85)) : 0);
        } else if (a.duration) {
          const idx = Math.min(n - 1, Math.floor((at / a.duration) * n));
          setLine(idx);
          setFrac(1);
        }
        if (a.ended) { setPlaying(false); return; }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [timed, hasPreview, playing, audio, song, n]);

  const fromLine = (i: number) => {
    if (i >= n) { playingRef.current = false; setPlaying(false); setLine(n); return; }
    setLine(i); setFrac(1);
    playLine(i, () => { if (playingRef.current) fromLine(i + 1); });
  };
  const jump = (i: number) => {
    const to = Math.max(0, Math.min(n - 1, i));
    if (timed && audio.current) { audio.current.currentTime = song.times![to]; if (!playing) { setLine(to); setFrac(0); } return; }
    if (playing && !hasPreview) fromLine(to);
    else { setLine(to); setFrac(1); playLine(to); }
  };
  const toggle = () => {
    if (playing) { playingRef.current = false; setPlaying(false); stop(); return; }
    playingRef.current = true; setPlaying(true);
    if ((timed || hasPreview) && audio.current) { playSong(line < 0 ? 0 : null); return; }
    fromLine(line < 0 || line >= n ? 0 : line);
  };
  const restart = () => {
    playingRef.current = false; setPlaying(false); stop(); setLine(-1); setNow(0);
    if (audio.current) audio.current.currentTime = 0;
  };

  const duration = timed || hasPreview ? audio.current?.duration ?? 0 : n;
  const pos = timed || hasPreview ? now : Math.max(0, line + (playing ? 0.5 : 0));
  const pct = duration ? Math.min(100, (pos / duration) * 100) : 0;

  return (
    <div className="sp-now">
      <div className="sp-now-top">
        <Cover song={song} size="lg" artworkUrl={itunes.artworkUrl} />
        <div className="sp-now-meta">
          <span className="sp-label">
            {playing
              ? ((timed || hasPreview) && !sounding ? t(['Загружаем аудио…', 'Аудио жүктелуде…']) : t(['Сейчас играет', 'Қазір ойнап тұр']))
              : (artist === 'ҰБТ SQUAD' ? t(['Оригинальная песня', 'Түпнұсқа ән']) : `${artist} · ${song.year ?? 'Hit'}`)}
          </span>
          <h1 lang="en">{song.title}</h1>
          <p><b className="sp-artist"><BadgeCheck size={15} aria-hidden="true" /> {artist}</b> · {song.cefr} · {t(song.grammar)}</p>
          <p className="sp-credit">{t(song.about)}</p>
          {song.youtubeId && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              <button
                type="button"
                className="sp-pills-inline"
                onClick={() => { stop(); setPlaying(false); setShowYoutube((v) => !v); }}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 34, padding: '0 13px',
                  borderRadius: 999, border: 0, background: showYoutube ? '#fff' : 'rgba(255,255,255,.16)',
                  color: showYoutube ? '#000' : '#fff', font: '700 13px/1 var(--b-font-text)', cursor: 'pointer',
                }}
              >
                <Youtube size={15} aria-hidden="true" />
                {showYoutube ? t(['Скрыть полный клип', 'Клипті жасыру']) : t(['Слушать полностью (YouTube)', 'Толық тыңдау (YouTube)'])}
              </button>
              <a
                href={`https://www.youtube.com/watch?v=${song.youtubeId}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5, minHeight: 34, padding: '0 12px',
                  borderRadius: 999, background: 'rgba(255,255,255,.10)', color: '#fff', textDecoration: 'none',
                  font: '700 12.5px/1 var(--b-font-text)',
                }}
              >
                YouTube <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>

      {showYoutube && song.youtubeId && (
        <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 14, overflow: 'hidden', background: '#000' }}>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${song.youtubeId}?rel=0`}
            title={`${artist} - ${song.title}`}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      <div className="sp-progress" role="slider" aria-label={t(['Позиция', 'Орын'])} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} tabIndex={0}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const f = (e.clientX - r.left) / r.width;
          if ((timed || hasPreview) && audio.current) audio.current.currentTime = f * (audio.current.duration || 0);
          else jump(Math.floor(f * n));
        }}>
        <i style={{ width: `${pct}%` }} />
      </div>
      <div className="sp-times">
        <span>{timed || hasPreview ? clock(now) : `${Math.max(0, Math.min(n, line + 1))}`}</span>
        <span>{timed || hasPreview ? clock(duration) : `${n}`}</span>
      </div>

      <div className="sp-controls">
        <button type="button" className="sp-icon" aria-label={t(['С начала', 'Басынан'])} onClick={restart}><RotateCcw size={20} /></button>
        <button type="button" className="sp-icon" aria-label={t(['Предыдущая строка', 'Алдыңғы жол'])} onClick={() => jump(line - 1)}><SkipBack size={24} /></button>
        <button type="button" className="sp-play" aria-label={playing ? t(['Пауза', 'Кідіріс']) : t(['Играть', 'Ойнату'])} onClick={toggle}>{playing ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" style={{ marginLeft: 3 }} />}</button>
        <button type="button" className="sp-icon" aria-label={t(['Следующая строка', 'Келесі жол'])} onClick={() => jump(line + 1)}><SkipForward size={24} /></button>
        <span className="sp-icon sp-icon--ghost" aria-hidden="true"><Music size={20} /></span>
      </div>

      <section className="sp-lyrics" style={songVars(song)} aria-label={t(['Текст песни', 'Ән мәтіні'])}>
        <span className="sp-lyrics-title">{t(['Текст · Нажми на строку, чтобы прослушать произношение', 'Мәтін · Айтылымын тыңдау үшін жолды бас'])}</span>
        <div className="sp-lyrics-scroll" ref={boxRef} lang="en">
          {song.lines.map((l, i) => {
            const words = plainLine(l.text).split(' ');
            const lit = i === line ? Math.ceil(words.length * frac) : i < line ? words.length : 0;
            return (
              <p key={i} ref={i === line ? liveRef : undefined} data-live={i === line || undefined} data-past={i < line || undefined} onClick={() => jump(i)}>
                {words.map((w, k) => <span key={k} data-lit={k < lit || undefined}>{w} </span>)}
                {(l.ru || l.kk) && (
                  <small style={{ display: 'block', fontSize: 13, fontWeight: 600, opacity: 0.78, marginTop: 2 }} lang="ru">
                    {l.kk ? `🇰🇿 ${l.kk}` : ''}{l.kk && l.ru ? ' · ' : ''}{l.ru ? `🇷🇺 ${l.ru}` : ''}
                  </small>
                )}
              </p>
            );
          })}
        </div>
      </section>
      {hasPreview && (
        <p className="sp-note">
          {t([
            'Сейчас играет официальное 30-секундное аудио-превью (Apple Music). Нажми «Слушать полностью (YouTube)» выше для полной песни или перейди во вкладку «Разбор & Маркеры», чтобы кликать и выделять каждое слово!',
            'Қазір ресми 30 секундтық аудио-превью ойнап тұр. Толық әнді тыңдау үшін жоғарыдағы «Толық тыңдау (YouTube)» батырмасын бас немесе әр сөзді аударып белгілеу үшін «Талдау & Маркер» бөліміне өт!',
          ])}
        </p>
      )}
    </div>
  );
}

// ---------- Mode 3: Gap game ----------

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

// ---------- Mode 4: Sing along ----------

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

type Mode = 'study' | 'karaoke' | 'game' | 'sing';
const SCORE_KEY = 'ielts-songs-v1';
const readScores = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(SCORE_KEY) ?? '{}'); } catch { return {}; } };

function SongView({
  song,
  onExit,
  onScore,
  onOpenBank,
  wordBank,
}: {
  song: Song;
  onExit: () => void;
  onScore: (pct: number) => void;
  onOpenBank: () => void;
  wordBank: ReturnType<typeof useWordBank>;
}) {
  const { t } = useIeltsLang();
  const [mode, setMode] = useState<Mode>('study');
  const itunes = useItunesTrack(song);
  const sync = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('songsync') && song.audio;
  const modes: Array<[Mode, [string, string]]> = [
    ['study', ['Разбор & Маркеры', 'Талдау & Маркер']],
    ['karaoke', ['Караоке', 'Караоке']],
    ['game', ['Впиши слово', 'Сөзді жаз']],
    ['sing', ['Спой сам', 'Өзің айт']],
  ];
  const artist = songArtistName(song);

  return (
    <div className="il-view sp" style={songVars(song)}>
      <TopBar onBack={onExit} label="SQUAD Songs">
        <button type="button" className="ws-bank-btn" onClick={onOpenBank}>
          <BookOpen size={14} aria-hidden="true" />
          {t(['Банк Слов', 'Сөздік қор'])} ({wordBank.savedCount})
        </button>
      </TopBar>
      <div className="sp-pills" role="group" aria-label={t(['Режим', 'Режим'])}>
        {modes.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}>
            {id === 'study' && <Highlighter size={13} style={{ marginRight: 6, verticalAlign: -2 }} aria-hidden="true" />}
            {t(name)}
          </button>
        ))}
      </div>
      {mode === 'study' && <LyricStudy key={song.id} song={song} itunes={itunes} wordBank={wordBank} onOpenBank={onOpenBank} />}
      {mode === 'karaoke' && <Karaoke key={song.id} song={song} itunes={itunes} />}
      {(mode === 'game' || mode === 'sing') && (
        <div className="sp-mini">
          <Cover song={song} size="sm" artworkUrl={itunes.artworkUrl} />
          <div><strong lang="en">{song.title}</strong><span>{artist} · {song.cefr} · {t(song.grammar)}</span></div>
        </div>
      )}
      {mode === 'game' && <div className="sp-panel"><GapGame key={song.id} song={song} onScore={onScore} /></div>}
      {mode === 'sing' && <div className="sp-panel"><SingAlong key={song.id} song={song} /></div>}
      {sync && <SyncTool song={song} />}
    </div>
  );
}

/** «SQUAD Songs»: 50 songs — 6 SQUAD Originals + 44 iconic hits across Lana Del Rey, Steve Lacy, Arctic Monkeys, Sia, Michael Jackson, Akon, The Weeknd & The Neighbourhood. */
export function SongsPlayer({ onBack, update }: TrainerProps) {
  const { t } = useIeltsLang();
  const [open, setOpen] = useState<Song | null>(null);
  const [scores, setScores] = useState(readScores);
  const [artistFilter, setArtistFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showBank, setShowBank] = useState(false);

  useEffect(() => {
    document.getElementById('sq-main')?.scrollTo?.({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [open, showBank]);

  const wordBank = useWordBank((pts) => update((cur) => ({ ...cur, xp: cur.xp + pts })));

  const save = (id: string, pct: number) => {
    const first = scores[id] === undefined;
    const next = { ...scores, [id]: Math.max(scores[id] ?? 0, pct) };
    setScores(next);
    try { localStorage.setItem(SCORE_KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
    if (first) update((c) => ({ ...c, xp: c.xp + 10 }));
  };

  const filteredSongs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SONGS.filter((song) => {
      const artist = songArtistName(song);
      if (artistFilter !== 'all' && artist !== artistFilter) return false;
      if (!q) return true;
      return `${song.title} ${artist} ${song.grammar[0]} ${song.grammar[1]} ${song.cefr}`.toLowerCase().includes(q);
    });
  }, [artistFilter, search]);

  const mosaicSongs = useMemo(() => {
    const withArt = filteredSongs.filter((s) => !!s.artworkUrl);
    if (artistFilter === 'all') {
      const picks = [
        SONGS.find((s) => s.id === 'lana-born-to-die'),
        SONGS.find((s) => s.id === 'weeknd-blinding-lights'),
        SONGS.find((s) => s.id === 'am-do-i-wanna-know'),
        SONGS.find((s) => s.id === 'mj-billie-jean'),
      ].filter((s): s is Song => !!s);
      if (picks.length === 4) return picks;
    }
    const unique: Song[] = [];
    const seen = new Set<string>();
    for (const s of withArt) {
      if (!seen.has(s.artworkUrl!)) {
        seen.add(s.artworkUrl!);
        unique.push(s);
      }
      if (unique.length === 4) break;
    }
    while (unique.length < 4 && filteredSongs.length > 0) {
      unique.push(filteredSongs[unique.length % filteredSongs.length]);
    }
    return unique.length ? unique : SONGS.slice(0, 4);
  }, [filteredSongs, artistFilter]);

  if (showBank) {
    return (
      <div className="il-view">
        <TopBar onBack={() => setShowBank(false)} label={open ? open.title : 'SQUAD Songs'} />
        <WordBankPanel
          words={wordBank.savedList}
          onRemove={wordBank.removeWord}
          onUpdateMarker={wordBank.updateWordMarker}
          onReview={wordBank.reviewWord}
          onBack={() => setShowBank(false)}
        />
      </div>
    );
  }

  if (open) {
    return (
      <SongView
        key={open.id}
        song={open}
        onExit={() => setOpen(null)}
        onScore={(pct) => save(open.id, pct)}
        onOpenBank={() => setShowBank(true)}
        wordBank={wordBank}
      />
    );
  }

  const countForArtist = (id: string) =>
    id === 'all' ? SONGS.length : SONGS.filter((s) => songArtistName(s) === id).length;

  const heroAccentSong =
    (artistFilter === 'all' ? SONGS.find((s) => s.artist === 'Lana Del Rey') : filteredSongs[0]) ?? SONGS[0];

  return (
    <div className="il-view sp" style={songVars(heroAccentSong)}>
      <TopBar onBack={onBack} label="IELTS">
        <button type="button" className="ws-bank-btn" onClick={() => setShowBank(true)}>
          <BookOpen size={14} aria-hidden="true" />
          {t(['Мой Банк Слов', 'Менің сөз қорым'])} ({wordBank.savedCount})
        </button>
      </TopBar>

      <header className="sp-hero">
        <div className="sp-mosaic" aria-hidden="true">
          {mosaicSongs.map((s, idx) => (
            <Cover key={`${s.id}-${idx}`} song={s} size="md" />
          ))}
        </div>
        <div className="sp-hero-text">
          <span className="sp-label">{t(['IELTS Плейлист · 8 мировых артистов + Originals', 'IELTS Плейлист · 8 әлемдік әртіс + Originals'])}</span>
          <h1>SQUAD Songs</h1>
          <p>
            {t([
              'Lana Del Rey, Steve Lacy, Arctic Monkeys, Sia, Michael Jackson, Akon, The Weeknd, The Neighbourhood и оригиналы ҰБТ SQUAD. Разбор каждого слова на KZ/RU, пастельные маркеры, караоке и игра на слух.',
              'Lana Del Rey, Steve Lacy, Arctic Monkeys, Sia, Michael Jackson, Akon, The Weeknd, The Neighbourhood және ҰБТ SQUAD түпнұсқалары. Әр сөздің KZ/RU аудармасы, пастель маркерлер, караоке және тыңдалым ойыны.',
            ])}
          </p>
          <span className="sp-hero-meta">
            <b className="sp-artist"><BadgeCheck size={15} aria-hidden="true" /> ҰБТ SQUAD</b> · {SONGS.length} {t([ruForm(SONGS.length, ['песня', 'песни', 'песен']), 'ән'])} · A1–B2
          </span>
        </div>
      </header>

      {/* Artist filter chips + Search */}
      <div style={{ display: 'grid', gap: 12 }}>
        <div className="sp-pills" role="tablist" aria-label={t(['Выбор артиста', 'Әртісті таңдау'])}>
          {SONG_ARTISTS.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-pressed={artistFilter === a.id}
              onClick={() => setArtistFilter(a.id)}
            >
              {a.emoji} {a.id === 'all' ? t(['Все', 'Барлығы']) : a.name} ({countForArtist(a.id)})
            </button>
          ))}
        </div>

        <div className="sp-actions" style={{ flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              type="button"
              className="sp-play sp-play--big"
              aria-label={t(['Открыть первую песню', 'Бірінші әнді ашу'])}
              onClick={() => filteredSongs[0] && setOpen(filteredSongs[0])}
            >
              <Play size={30} fill="currentColor" style={{ marginLeft: 3 }} />
            </button>
            <span className="sp-actions-hint">
              {t([`Показано: ${filteredSongs.length} · Нажми на трек для разбора`, `Көрсетілді: ${filteredSongs.length} · Талдау үшін тректі бас`])}
            </span>
          </div>

          <label
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 40, padding: '0 14px',
              borderRadius: 999, background: 'rgba(255,255,255,.12)', color: '#fff',
            }}
          >
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(['Поиск песни или артиста…', 'Ән не әртіс іздеу…'])}
              style={{ border: 0, background: 'transparent', color: '#fff', font: '600 13.5px/1 var(--b-font-text)', outline: 'none', width: 190 }}
            />
          </label>
        </div>
      </div>

      <ol className="sp-tracks">
        {filteredSongs.map((song, i) => {
          const artist = songArtistName(song);
          return (
            <li key={song.id}>
              <button type="button" className="sp-track" onClick={() => setOpen(song)}>
                <span className="sp-track-num"><span>{i + 1}</span><Play size={16} fill="currentColor" /></span>
                <Cover song={song} size="sm" />
                <span className="sp-track-main">
                  <strong lang="en">{song.title}</strong>
                  <span>
                    <em className="sp-badge">{song.cefr}</em>
                    {artist} {song.year ? `· ${song.year}` : song.audio ? '· Original' : ''}
                  </span>
                </span>
                <span className="sp-track-gram">{t(song.grammar)}</span>
                <span className="sp-track-score">{scores[song.id] !== undefined ? `${scores[song.id]}%` : '—'}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
