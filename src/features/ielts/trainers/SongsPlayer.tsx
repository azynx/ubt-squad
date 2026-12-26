// SQUAD VINYL SYNC STUDIO — 50 Full-Length Songs (6 SQUAD Originals + 44 Iconic Hits across 8 Artists)
// Features:
// - Full-length playback via official YouTube IFrame JS API (YT.Player) + /ielts/songs/*.mp3 for Originals
// - 100% real millisecond-synced .LRC lyrics (33–110 lines per hit song!) matching the exact audio
// - Tactile spinning 3D vinyl record + animated brass tonearm (or toggleable full music video)
// - Auto-pause on word click + LIVE Google Translate (EN -> KZ + RU + Synonyms + Full Lyric Line!) + 5 Pastel Markers + Word Bank
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  BookOpen,
  Check,
  Disc3,
  ExternalLink,
  Globe,
  Mic,
  MicOff,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Send,
  X,
  Youtube,
} from 'lucide-react';
import iqlabLogo from '../../../assets/brand/iqlab-history.jpg';
import { TELEGRAM_CHANNEL } from '../../../components/promo/TelegramPromo';
import {
  InteractiveLine,
  MarkerToolbar,
  WordBankPanel,
  WordInspectorCard,
} from '../components/WordStudyUI';
import { useYouTubePlayer } from '../components/YouTubeController';
import type { WordGloss } from '../data/cinema/types';
import {
  plainLine,
  SONG_ARTISTS,
  songArtistName,
  SONGS,
  type Song,
} from '../data/songs';
import { ruForm, useIeltsLang } from '../i18n';
import { speakText, stopAllSpeech, type SpeakHandle } from '../speech';
import { formatTimecode } from '../subtitleParser';
import {
  fetchLiveGoogleTranslation,
  getInstantBaseline,
  type LiveTranslationResult,
} from '../translateService';
import { TopBar } from '../ui';
import { useWordBank, type MarkerColor } from '../wordBank';
import type { TrainerProps } from './shared';
import './songsVinyl.css';

// ---------- words & gaps ----------

interface Token { raw: string; word: string; key: boolean; before: string; after: string }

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
  { id: 'easy', pct: 15, name: ['Лёгкий', 'Жеңіл'] },
  { id: 'medium', pct: 30, name: ['Средний', 'Орташа'] },
  { id: 'hard', pct: 55, name: ['Сложный', 'Қиын'] },
  { id: 'expert', pct: 100, name: ['Эксперт', 'Сарапшы'] },
];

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
  if (token.word.length < 4 && pct < 100) return false;
  if (pct === 100) return token.word.length > 0 && /[a-z]/i.test(token.word);
  return pick(`${song.id}:${line}:${index}`) < pct;
};

// ---------- original MP3 playback for 6 SQUAD Originals ----------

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
      .catch(() => {});
  });
  return { el, release: () => { el.pause(); if (url) URL.revokeObjectURL(url); } };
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

function Cover({ song, size = 'md' }: { song: Song; size?: 'sm' | 'md' | 'lg' }) {
  const [failed, setFailed] = useState(false);
  const artist = songArtistName(song);
  const rawArt = song.artworkUrl;
  const resolvedArt = rawArt && size === 'sm' ? rawArt.replace('600x600bb', '300x300bb') : rawArt;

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
    <div className="sp-cover" data-size={size} style={{ ...songVars(song), ...(size === 'sm' ? { borderRadius: 8 } : {}) }} aria-hidden="true">
      <span className="sp-cover-kicker">{artist === 'ҰБТ SQUAD' ? 'ҰБТ SQUAD ORIGINAL' : artist.toUpperCase()}</span>
      <strong lang="en">{song.title}</strong>
      <span className="sp-cover-lvl">{song.cefr}</span>
    </div>
  );
}

// ---------- Mode 1: Spinning Vinyl + Millisecond Synced LRC + Live Google Translate ----------

function VinylSyncStage({
  song,
  wordBank,
  onOpenBank,
}: {
  song: Song;
  wordBank: ReturnType<typeof useWordBank>;
  onOpenBank: () => void;
}) {
  const { t } = useIeltsLang();
  const isOriginal = Boolean(song.audio);
  const artist = songArtistName(song);

  // Full YouTube playback for all 44 hit songs; native MP3 for 6 SQUAD Originals
  const yt = useYouTubePlayer(!isOriginal ? song.youtubeId : undefined, song.altYoutubeId, { controls: 1 });
  const mp3Ref = useRef<HTMLAudioElement | null>(null);
  const [mp3Time, setMp3Time] = useState(0);
  const [mp3Dur, setMp3Dur] = useState(song.durationSec ?? 0);
  const [mp3Playing, setMp3Playing] = useState(false);

  // Fallback audio preview if YouTube reports an embed error
  const previewRef = useRef<HTMLAudioElement | null>(null);
  const [usingPreviewFallback, setUsingPreviewFallback] = useState(false);

  const [showVideo, setShowVideo] = useState(false);
  const [syncOffset, setSyncOffset] = useState(0);
  const [loopLine, setLoopLine] = useState(false);
  const [rate, setRate] = useState<0.75 | 1>(1);
  const [activeMarker, setActiveMarker] = useState<MarkerColor | null>('butter');
  const [brushMode, setBrushMode] = useState(false);
  const [selectedTokenKey, setSelectedTokenKey] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<LiveTranslationResult | null>(null);

  const liveElRef = useRef<HTMLDivElement | null>(null);
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const translateReqId = useRef(0);

  // Mount MP3 for SQUAD Originals
  useEffect(() => {
    if (!isOriginal) return;
    const { el, release } = songAudio(song.id);
    el.preload = 'auto';
    el.ontimeupdate = () => setMp3Time(el.currentTime);
    el.onloadedmetadata = () => setMp3Dur(el.duration || 0);
    el.onplay = () => setMp3Playing(true);
    el.onpause = () => setMp3Playing(false);
    el.onended = () => setMp3Playing(false);
    mp3Ref.current = el;
    return () => {
      release();
      mp3Ref.current = null;
    };
  }, [song, isOriginal]);

  // If YouTube reports an error (101/150) and we have an iTunes previewUrl, fall back gracefully
  useEffect(() => {
    if (!isOriginal && yt.errorCode && song.previewUrl && !usingPreviewFallback) {
      setUsingPreviewFallback(true);
      const a = new Audio(song.previewUrl);
      a.ontimeupdate = () => setMp3Time(a.currentTime);
      a.onloadedmetadata = () => setMp3Dur(a.duration || 30);
      a.onplay = () => setMp3Playing(true);
      a.onpause = () => setMp3Playing(false);
      a.onended = () => setMp3Playing(false);
      previewRef.current = a;
    }
    return () => {
      previewRef.current?.pause();
    };
  }, [isOriginal, yt.errorCode, song.previewUrl, usingPreviewFallback]);

  useEffect(() => () => stopAllSpeech(), [song]);

  const useHtmlAudio = isOriginal || usingPreviewFallback;
  const activeAudio = isOriginal ? mp3Ref.current : previewRef.current;
  const playing = useHtmlAudio ? mp3Playing : yt.playing;
  const currentTime = useHtmlAudio ? mp3Time : yt.currentTime;
  const duration = useHtmlAudio ? mp3Dur : (yt.duration || song.durationSec || 210);

  const times = song.times ?? [];
  const adjustedTime = currentTime + syncOffset;
  const activeLineIdx = useMemo(() => {
    if (!times.length) return -1;
    let idx = -1;
    for (let i = 0; i < times.length; i++) {
      if (adjustedTime >= times[i]) idx = i;
      else break;
    }
    return idx;
  }, [times, adjustedTime]);

  // Auto-scroll active lyric line to vertical center
  useEffect(() => {
    const box = scrollBoxRef.current;
    const el = liveElRef.current;
    if (box && el) {
      box.scrollTo({
        top: Math.max(0, el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2),
        behavior: 'smooth',
      });
    }
  }, [activeLineIdx]);

  // Loop single lyric line
  useEffect(() => {
    if (!loopLine || !playing || activeLineIdx < 0 || !times.length) return;
    const start = times[activeLineIdx];
    const nextStart = times[activeLineIdx + 1] ?? duration;
    if (adjustedTime >= nextStart - 0.15) {
      seekTo(Math.max(0, start - syncOffset));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adjustedTime, loopLine, playing, activeLineIdx]);

  const [adActive, setAdActive] = useState(false);
  const [adLeftMs, setAdLeftMs] = useState(2000);
  const adTimerRef = useRef<number | null>(null);

  const startTrackAudio = () => {
    if (useHtmlAudio) void activeAudio?.play().catch(() => {});
    else yt.play();
  };

  const closeAdAndPlay = () => {
    if (adTimerRef.current) {
      window.clearInterval(adTimerRef.current);
      adTimerRef.current = null;
    }
    setAdActive(false);
    startTrackAudio();
  };

  useEffect(() => {
    return () => {
      if (adTimerRef.current) window.clearInterval(adTimerRef.current);
    };
  }, []);

  const play = () => {
    // Spotify-style 2-second skippable @iqlab4u promo (max once every 12 minutes so it stays classy!)
    let shouldShowAd = false;
    try {
      const last = Number(sessionStorage.getItem('ubt_iqlab_song_ad_ts') || '0');
      if (Date.now() - last >= 12 * 60 * 1000) {
        sessionStorage.setItem('ubt_iqlab_song_ad_ts', String(Date.now()));
        shouldShowAd = true;
      }
    } catch {}

    if (shouldShowAd) {
      setAdActive(true);
      setAdLeftMs(2800);
      const started = Date.now();
      if (adTimerRef.current) window.clearInterval(adTimerRef.current);
      adTimerRef.current = window.setInterval(() => {
        const rem = Math.max(0, 2800 - (Date.now() - started));
        setAdLeftMs(rem);
        if (rem <= 0) {
          closeAdAndPlay();
        }
      }, 60);
      return;
    }
    startTrackAudio();
  };

  const pause = () => {
    if (useHtmlAudio) activeAudio?.pause();
    else yt.pause();
  };

  const toggle = () => {
    if (playing) pause();
    else play();
  };

  const seekTo = (sec: number) => {
    const safe = Math.max(0, sec);
    if (useHtmlAudio && activeAudio) {
      activeAudio.currentTime = safe;
      setMp3Time(safe);
    } else {
      yt.seekTo(safe);
    }
  };

  const jumpLine = (idx: number) => {
    const clamped = Math.max(0, Math.min(song.lines.length - 1, idx));
    const target = times[clamped];
    if (typeof target === 'number') {
      seekTo(Math.max(0, target - syncOffset));
      if (!playing) play();
    } else {
      speakText(plainLine(song.lines[clamped].text), { rate: 0.9 });
    }
  };

  // Click ANY word in the synced lyrics -> AUTO-PAUSE song + LIVE Google Translate (KZ + RU + Full Line)!
  const handleWordClick = (tokenKey: string, word: string, lineText: string) => {
    if (playing) pause();
    const baseline = getInstantBaseline(word, lineText, song.glossary);
    setSelectedTokenKey(tokenKey);
    setSelectedWord(baseline);

    if (brushMode) {
      if (activeMarker === null) wordBank.setHighlight(tokenKey, null);
      else {
        const cur = wordBank.highlights[tokenKey];
        wordBank.setHighlight(tokenKey, cur === activeMarker ? null : activeMarker);
      }
    }

    const req = ++translateReqId.current;
    void fetchLiveGoogleTranslation(word, lineText, song.glossary).then((live) => {
      if (translateReqId.current === req) setSelectedWord(live);
    });
  };

  const handlePickGloss = (g: WordGloss) => {
    if (playing) pause();
    setSelectedTokenKey(null);
    const req = ++translateReqId.current;
    setSelectedWord({
      surface: g.en,
      lemma: g.en,
      pos: g.pos,
      ru: g.ru,
      kk: g.kk,
      example: g.example,
      ieltsTip: g.ieltsTip,
      provider: 'lexicon',
      loading: true,
    });
    void fetchLiveGoogleTranslation(g.en, g.example, song.glossary).then((live) => {
      if (translateReqId.current === req) setSelectedWord(live);
    });
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {adActive && (
        <aside className="sp-iqlab-ad" role="status" aria-label="IQ LAB @iqlab4u">
          <img src={iqlabLogo} alt="IQ LAB" className="sp-iqlab-ad-logo" />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="sp-iqlab-ad-kicker">
              <span>СПОНСОР · IQ LAB (@iqlab4u)</span>
              <span>{(adLeftMs / 1000).toFixed(1)}s</span>
            </div>
            <strong style={{ display: 'block', fontSize: 14, color: '#ffffff', marginTop: 2 }}>
              {t(['Сливы, разборы ЕНТ и топовые шпаргалки в @iqlab4u!', 'ҰБТ разборлары мен мықты материалдар — @iqlab4u арнасында!'])}
            </strong>
            <div className="sp-iqlab-ad-bar">
              <i style={{ width: `${Math.min(100, ((2800 - adLeftMs) / 2800) * 100)}%` }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <a
              href={TELEGRAM_CHANNEL}
              target="_blank"
              rel="noreferrer"
              className="sp-iqlab-ad-cta"
            >
              <Send size={13} aria-hidden="true" />
              <span>@iqlab4u</span>
            </a>
            <button
              type="button"
              className="sp-iqlab-ad-close"
              onClick={closeAdAndPlay}
              aria-label={t(['Закрыть рекламу', 'Жарнаманы жабу'])}
            >
              <X size={15} />
              <span>{t(['Закрыть', 'Жабу'])}</span>
            </button>
          </div>
        </aside>
      )}
      <div className="sp-vinyl-stage">
        {/* Left: Spinning Vinyl Turntable + Full Track Controls */}
        <div className="sp-turntable-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="sp-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Disc3 size={14} aria-hidden="true" />
              {isOriginal ? 'SQUAD ORIGINAL · FULL' : `FULL TRACK · ${formatTimecode(duration)}`}
            </span>
            {!isOriginal && song.youtubeId && (
              <button
                type="button"
                className="ws-mode-pill"
                style={{ minHeight: 30, padding: '0 10px', fontSize: 11.5, background: showVideo ? '#f3c969' : 'rgba(255,255,255,0.1)', color: showVideo ? '#16120a' : '#fff', borderColor: 'rgba(255,255,255,0.18)' }}
                onClick={() => setShowVideo((v) => !v)}
              >
                {showVideo ? <Disc3 size={13} /> : <Youtube size={13} />}
                {showVideo ? t(['Винил', 'Винил']) : t(['Клип', 'Клип'])}
              </button>
            )}
          </div>

          {/* Mounted YT.Player (visible when Клип is toggled, or hidden audio deck while spinning Vinyl!) */}
          {!isOriginal && song.youtubeId && (
            <div className="sp-yt-deck" data-hidden={!showVideo || undefined}>
              <div ref={yt.containerRef} style={{ width: '100%', height: '100%' }} />
            </div>
          )}

          {!showVideo && (
            <div className="sp-platter-wrap">
              <div className="sp-vinyl" data-spinning={playing || undefined}>
                <div className="sp-vinyl-label">
                  {song.artworkUrl ? (
                    <img src={song.artworkUrl} alt={song.title} referrerPolicy="no-referrer" />
                  ) : (
                    <Cover song={song} size="md" />
                  )}
                </div>
                <span className="sp-vinyl-spindle" aria-hidden="true" />
              </div>
              <div className="sp-tonearm" data-playing={playing || undefined} aria-hidden="true" />
            </div>
          )}

          <div style={{ textAlign: 'center', display: 'grid', gap: 4 }}>
            <h1 style={{ margin: 0, font: '800 clamp(22px, 3vw, 28px)/1.08 var(--b-font-display)', letterSpacing: '-0.03em' }} lang="en">
              {song.title}
            </h1>
            <div style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.78)', fontWeight: 700 }}>
              <b className="sp-artist"><BadgeCheck size={14} aria-hidden="true" /> {artist}</b> · {song.cefr} {song.year ? `· ${song.year}` : ''}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.58)' }}>{t(song.grammar)}</div>
          </div>

          {/* Scrubber */}
          <div style={{ display: 'grid', gap: 5 }}>
            <input
              type="range"
              min={0}
              max={Math.max(1, duration)}
              step={0.25}
              value={Math.min(currentTime, duration)}
              onChange={(e) => seekTo(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#f3c969', cursor: 'pointer' }}
              aria-label={t(['Позиция трека', 'Трек орны'])}
            />
            <div className="sp-times">
              <span>{formatTimecode(currentTime)}</span>
              <span>{formatTimecode(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="sp-controls" style={{ gap: 14 }}>
            <button type="button" className="sp-icon" aria-label={t(['Сначала', 'Басынан'])} onClick={() => seekTo(0)}>
              <RotateCcw size={18} />
            </button>
            <button type="button" className="sp-icon" aria-label={t(['Предыдущая строка', 'Алдыңғы жол'])} onClick={() => jumpLine(activeLineIdx - 1)}>
              <SkipBack size={22} />
            </button>
            <button
              type="button"
              className="sp-play"
              style={{ background: '#f3c969', color: '#16120a' }}
              aria-label={playing ? t(['Пауза', 'Кідіріс']) : t(['Играть', 'Ойнату'])}
              onClick={toggle}
            >
              {playing ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" style={{ marginLeft: 3 }} />}
            </button>
            <button type="button" className="sp-icon" aria-label={t(['Следующая строка', 'Келесі жол'])} onClick={() => jumpLine(activeLineIdx + 1)}>
              <SkipForward size={22} />
            </button>
            <button
              type="button"
              className="sp-icon"
              style={{ color: loopLine ? '#f3c969' : undefined }}
              aria-label={t(['Повтор строки', 'Жолды қайталау'])}
              onClick={() => setLoopLine((v) => !v)}
            >
              <Repeat size={18} />
            </button>
          </div>

          {/* Speed + Fine Sync Offset + YouTube Direct Link */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div className="sp-sync-nudge">
              <span>{t(['Синхрон:', 'Синхрон:'])} {syncOffset >= 0 ? `+${syncOffset.toFixed(1)}s` : `${syncOffset.toFixed(1)}s`}</span>
              <button type="button" onClick={() => setSyncOffset((s) => Math.round((s - 0.5) * 10) / 10)}>−0.5</button>
              <button type="button" onClick={() => setSyncOffset((s) => Math.round((s + 0.5) * 10) / 10)}>+0.5</button>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {([0.75, 1] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRate(r);
                    if (useHtmlAudio && activeAudio) activeAudio.playbackRate = r;
                    else yt.setRate(r);
                  }}
                  style={{
                    border: 0,
                    borderRadius: 999,
                    padding: '5px 10px',
                    background: rate === r ? '#f3c969' : 'rgba(255,255,255,0.12)',
                    color: rate === r ? '#16120a' : '#fff',
                    font: '800 11px/1 var(--b-font-text)',
                    cursor: 'pointer',
                  }}
                >
                  {r}×
                </button>
              ))}
              {song.youtubeId && (
                <a
                  href={`https://www.youtube.com/watch?v=${song.youtubeId}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    borderRadius: 999,
                    padding: '5px 9px',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    font: '700 11px/1 var(--b-font-text)',
                    textDecoration: 'none',
                  }}
                >
                  YT <ExternalLink size={10} />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right: Kinetic Live Synced LRC Lyrics (Every Word Clickable -> Google Translate!) */}
        <div className="sp-kinetic-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ font: '800 13px/1 var(--b-font-text)', color: '#f3c969', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Globe size={14} aria-hidden="true" />
              {t([`Полный текст (${song.lines.length} строк) · Клик по слову = Google Переводчик`, `Толық мәтін (${song.lines.length} жол) · Сөзді бас = Google Аудармашы`])}
            </span>
          </div>

          <div className="sp-kinetic-scroll" ref={scrollBoxRef}>
            {song.lines.map((line, i) => {
              const isLive = i === activeLineIdx;
              const isPast = activeLineIdx >= 0 && i < activeLineIdx;
              const tSec = times[i];
              return (
                <div
                  key={i}
                  ref={isLive ? liveElRef : undefined}
                  className="sp-lrc-row"
                  data-live={isLive || undefined}
                  data-past={isPast || undefined}
                >
                  <button
                    type="button"
                    className="sp-lrc-time"
                    title={t(['Перемотать сюда', 'Осы жерге өту'])}
                    onClick={() => jumpLine(i)}
                  >
                    {typeof tSec === 'number' ? formatTimecode(tSec) : `${i + 1}`}
                  </button>
                  <p className="sp-lrc-text">
                    <InteractiveLine
                      sourceId={song.id}
                      lineIdx={i}
                      text={line.text}
                      highlights={wordBank.highlights}
                      selectedTokenKey={selectedTokenKey}
                      isSaved={wordBank.isSaved}
                      onWordClick={handleWordClick}
                    />
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom: Pastel Marker Toolbar + Live Google Translate Word Card */}
      <div
        style={{
          display: 'grid',
          gap: 14,
          padding: 18,
          borderRadius: 20,
          background: '#faf7f0',
          color: '#1f1d1a',
          border: '1.5px solid #e3dacb',
        }}
      >
        <MarkerToolbar
          activeMarker={activeMarker}
          onPickMarker={setActiveMarker}
          brushMode={brushMode}
          onToggleBrush={setBrushMode}
          savedCount={wordBank.savedCount}
          onOpenBank={onOpenBank}
        />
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
          onResumePlayback={!playing ? play : undefined}
        />
      </div>
    </div>
  );
}

// ---------- Mode 2: Gap game ----------

function GapGame({ song, onScore }: { song: Song; onScore: (pct: number) => void }) {
  const { t } = useIeltsLang();
  const [level, setLevel] = useState<Level>('easy');
  const [started, setStarted] = useState(false);
  const [line, setLine] = useState(0);
  const [filled, setFilled] = useState<Record<string, 'ok' | 'miss'>>({});
  const [value, setValue] = useState('');
  const [streak, setStreak] = useState(0);
  const [shake, setShake] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const voiceRef = useRef<SpeakHandle | null>(null);

  const studyLines = useMemo(() => song.lines.slice(0, 16), [song.lines]);
  const gaps = useMemo(
    () => studyLines.map((l, i) => tokenize(l.text).map((tok, k) => (isGap(song, i, k, tok, level) ? k : -1)).filter((k) => k >= 0)),
    [song, studyLines, level],
  );
  const total = gaps.reduce((n, g) => n + g.length, 0);
  const done = Object.keys(filled).length;
  const right = Object.values(filled).filter((v) => v === 'ok').length;
  const finished = started && line >= studyLines.length;
  const nextGap = !finished ? gaps[line]?.find((k) => !filled[`${line}:${k}`]) : undefined;

  useEffect(() => () => voiceRef.current?.cancel(), []);
  useEffect(() => { if (finished) onScore(total ? Math.round((right / total) * 100) : 100); }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { input.current?.focus(); }, [line, nextGap]);

  const speakLine = (i: number) => {
    voiceRef.current?.cancel();
    if (studyLines[i]) voiceRef.current = speakText(plainLine(studyLines[i].text), { rate: 0.9 });
  };
  const goLine = (i: number) => { setLine(i); setValue(''); if (i < studyLines.length) speakLine(i); };

  useEffect(() => {
    if (!started || finished || nextGap !== undefined) return;
    const timer = window.setTimeout(() => goLine(line + 1), 900);
    return () => window.clearTimeout(timer);
  }, [started, finished, nextGap, line]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (skip = false) => {
    if (nextGap === undefined) return;
    const tok = tokenize(studyLines[line].text)[nextGap];
    if (skip || norm(value) === norm(tok.word)) {
      setFilled((f) => ({ ...f, [`${line}:${nextGap}`]: skip ? 'miss' : 'ok' }));
      setStreak((s) => (skip ? 0 : s + 1));
      setValue('');
    } else { setShake(true); window.setTimeout(() => setShake(false), 350); }
  };

  if (!started) {
    return (
      <div className="il-stack">
        <p className="il-lead">{t(['Впиши пропущенные слова на слух по реальным строкам трека.', 'Әннің нақты жолдары бойынша түсіп қалған сөздерді жаз.'])}</p>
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
        <p className="il-lead">{t([`Угадано: ${right} из ${total}.`, `Табылды: ${right} / ${total}.`])}</p>
        <div className="il-btn-row"><button type="button" className="b-btn" onClick={() => setStarted(false)}><RotateCcw size={16} aria-hidden="true" /> {t(['Ещё раз', 'Тағы бір рет'])}</button></div>
      </div>
    );
  }

  return (
    <div className="il-stack">
      <div className="il-row">
        <span className="il-chip il-chip--paper">{line + 1}/{studyLines.length}</span>
        <span className="il-chip il-chip--paper">{done}/{total}</span>
        {streak >= 3 && <span className="il-chip il-chip--tone">🔥 {streak}</span>}
      </div>
      <div className="il-song-lyrics il-song-game" lang="en">
        {studyLines.slice(Math.max(0, line - 2), line + 1).map((l, off) => {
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
        <button type="button" className="b-btn b-btn--paper" onClick={() => speakLine(line)}><RotateCcw size={16} aria-hidden="true" /> {t(['Повторить строку', 'Жолды қайталау'])}</button>
        {nextGap !== undefined && <button type="button" className="b-btn b-btn--paper" onClick={() => submit(true)}><SkipForward size={16} aria-hidden="true" /> {t(['Показать слово', 'Сөзді көрсету'])}</button>}
      </div>
    </div>
  );
}

// ---------- Mode 3: Sing along ----------

function SingAlong({ song }: { song: Song }) {
  const { t } = useIeltsLang();
  const [line, setLine] = useState(0);
  const [heard, setHeard] = useState('');
  const [listening, setListening] = useState(false);
  const rec = useRef<any>(null);
  const voiceRef = useRef<SpeakHandle | null>(null);
  const Recognition = typeof window !== 'undefined' ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : null;

  useEffect(() => () => { voiceRef.current?.cancel(); try { rec.current?.abort(); } catch { /* ignore */ } }, []);

  const target = plainLine(song.lines[line].text).split(' ');
  const said = new Set(heard.split(/\s+/).map(norm).filter(Boolean));
  const hit = target.filter((w) => said.has(norm(w))).length;
  const pct = heard ? Math.round((hit / target.length) * 100) : null;

  const listen = () => {
    if (!Recognition) return;
    if (listening) { try { rec.current?.stop(); } catch { /* ignore */ } return; }
    voiceRef.current?.cancel();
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
      <p className="il-lead">{t(['Послушай строку, нажми микрофон и спой её. Зелёные слова распознаны.', 'Жолды тыңда, микрофонды басып айт. Жасыл сөздер танылды.'])}</p>
      <span className="il-chip il-chip--paper">{line + 1}/{song.lines.length}</span>
      <p className="il-song-sing" lang="en">
        {target.map((w, k) => <span key={k} data-hit={heard ? (said.has(norm(w)) ? 'yes' : 'no') : undefined}>{w} </span>)}
      </p>
      {heard && <p className="il-muted" lang="en">{t(['Услышано:', 'Естілді:'])} {heard}</p>}
      {pct !== null && !listening && <span className="il-chip il-chip--tone">{pct}%</span>}
      <div className="il-btn-row">
        <button type="button" className="b-btn b-btn--paper" onClick={() => { voiceRef.current = speakText(plainLine(song.lines[line].text), { rate: 0.9 }); }}><Play size={16} aria-hidden="true" /> {t(['Послушать', 'Тыңдау'])}</button>
        <button type="button" className="b-btn" onClick={listen}>{listening ? <><MicOff size={16} aria-hidden="true" /> {t(['Стоп', 'Тоқта'])}</> : <><Mic size={16} aria-hidden="true" /> {t(['Спеть', 'Айту'])}</>}</button>
        <button type="button" className="b-btn b-btn--paper" disabled={line >= song.lines.length - 1} onClick={() => { setHeard(''); setLine((l) => l + 1); }}><SkipForward size={16} aria-hidden="true" /> {t(['Дальше', 'Келесі'])}</button>
      </div>
    </div>
  );
}

// ---------- SongView & Playlist Catalog ----------

type Mode = 'vinyl' | 'game' | 'sing';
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
  const [mode, setMode] = useState<Mode>('vinyl');
  const artist = songArtistName(song);
  const modes: Array<[Mode, [string, string]]> = [
    ['vinyl', ['Винил · Синхрон & Google', 'Винил · Синхрон & Google']],
    ['game', ['Впиши слово', 'Сөзді жаз']],
    ['sing', ['Спой сам', 'Өзің айт']],
  ];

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
            {t(name)}
          </button>
        ))}
      </div>
      {mode === 'vinyl' && <VinylSyncStage key={song.id} song={song} wordBank={wordBank} onOpenBank={onOpenBank} />}
      {mode !== 'vinyl' && (
        <div className="sp-mini">
          <Cover song={song} size="sm" />
          <div><strong lang="en">{song.title}</strong><span>{artist} · {song.cefr} · {t(song.grammar)}</span></div>
        </div>
      )}
      {mode === 'game' && <div className="sp-panel"><GapGame key={song.id} song={song} onScore={onScore} /></div>}
      {mode === 'sing' && <div className="sp-panel"><SingAlong key={song.id} song={song} /></div>}
    </div>
  );
}

/** SQUAD Vinyl Sync Studio — 50 Full-Length Tracks */
export function SongsPlayer({ onBack, update }: TrainerProps) {
  const { t } = useIeltsLang();
  const [open, setOpen] = useState<Song | null>(null);
  const [scores, setScores] = useState(readScores);
  const [artistFilter, setArtistFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showBank, setShowBank] = useState(false);

  const wordBank = useWordBank((pts) => update((cur) => ({ ...cur, xp: cur.xp + pts })));

  useEffect(() => {
    document.getElementById('sq-main')?.scrollTo?.({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [open, showBank]);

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

  const save = (id: string, pct: number) => {
    const first = scores[id] === undefined;
    const next = { ...scores, [id]: Math.max(scores[id] ?? 0, pct) };
    setScores(next);
    try { localStorage.setItem(SCORE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    if (first) update((c) => ({ ...c, xp: c.xp + 10 }));
  };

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
          <span className="sp-label">{t(['SQUAD VINYL SYNC · ПОЛНЫЕ ТРЕКИ + ТОЧНЫЙ ТЕКСТ (.LRC)', 'SQUAD VINYL SYNC · ТОЛЫҚ ӘНДЕР + ДӘЛ МӘТІН (.LRC)'])}</span>
          <h1>SQUAD Songs</h1>
          <p>
            {t([
              'Полные версии 50 треков (Lana Del Rey, Steve Lacy, Arctic Monkeys, Sia, Michael Jackson, Akon, The Weeknd, The Neighbourhood + ҰБТ SQUAD) с посекундным реальным текстом, крутящимся винилом и Google Переводчиком по клику на любое слово.',
              '50 әннің толық нұсқасы: нақты секундтық мәтін, айналатын винил және кез келген сөзді басқанда Google Аудармашы (KZ + RU).',
            ])}
          </p>
          <span className="sp-hero-meta">
            <b className="sp-artist"><BadgeCheck size={15} aria-hidden="true" /> ҰБТ SQUAD</b> · {SONGS.length} {t([ruForm(SONGS.length, ['песня', 'песни', 'песен']), 'ән'])} · 100% Synced LRC
          </span>
        </div>
      </header>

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
              style={{ background: '#f3c969', color: '#16120a' }}
              aria-label={t(['Открыть первую песню', 'Бірінші әнді ашу'])}
              onClick={() => filteredSongs[0] && setOpen(filteredSongs[0])}
            >
              <Play size={30} fill="currentColor" style={{ marginLeft: 3 }} />
            </button>
            <span className="sp-actions-hint">
              {t([`Показано: ${filteredSongs.length} · Полные треки с точными таймкодами`, `Көрсетілді: ${filteredSongs.length} · Дәл таймкодты толық әндер`])}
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
                    {artist} · {song.lines.length} {t(['строк', 'жол'])} {song.durationSec ? `· ${formatTimecode(song.durationSec)}` : ''}
                  </span>
                </span>
                <span className="sp-track-gram">{t(song.grammar)}</span>
                <span className="sp-track-score">{scores[song.id] !== undefined ? `${scores[song.id]}%` : '▶'}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
