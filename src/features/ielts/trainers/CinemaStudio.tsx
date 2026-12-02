// SQUAD IMAX OBSERVATORY — Full-Length Movies, Full 3D Cartoons, K-Dramas & Anime
// Features:
// 1. Direct full-length HD <video> streaming (up to 2 hours!) + live parsed WebVTT/SRT subtitles
// 2. Floating Glass Interactive Subtitle Teleprompter right OVER the cinema frame
// 3. Auto-pause on word click + LIVE Google Translate (EN -> KZ + RU + Dictionary Synonyms + Full Sentence!)
// 4. Word-Search inside the entire movie (click to teleport to exact timestamp!)
// 5. Built-in "Open Your Own Full Movie (.MP4 / .WebM / Cloud URL + .SRT/.VTT)" custom theater loader!
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Film,
  FolderOpen,
  Globe,
  Maximize2,
  Moon,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  Sun,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import {
  InteractiveLine,
  MarkerToolbar,
  WordBankPanel,
  WordInspectorCard,
} from '../components/WordStudyUI';
import { useYouTubePlayer } from '../components/YouTubeController';
import {
  CINEMA_CATEGORIES,
  CINEMA_ITEMS,
  cinemaCountByCategory,
  type CinemaCategory,
  type CinemaItem,
  type WordGloss,
} from '../data/cinema';
import { useIeltsLang } from '../i18n';
import {
  fetchRemoteSubtitles,
  findActiveCueIndex,
  formatTimecode,
  parseSubtitles,
  type SubtitleCue,
} from '../subtitleParser';
import {
  fetchLiveGoogleTranslation,
  getInstantBaseline,
  type LiveTranslationResult,
} from '../translateService';
import { LangToggle } from '../ui';
import { useWordBank, type MarkerColor } from '../wordBank';
import type { TrainerProps } from './shared';
import './cinemaStudio.css';

const THEME_KEY = 'squad_ielts_imax_theme_v2';

const posterVars = (item: CinemaItem) =>
  ({
    '--p1': item.palette[0],
    '--p2': item.palette[1],
    '--p3': item.palette[2],
  }) as React.CSSProperties;

const CAT_BADGE: Record<CinemaCategory, [string, string]> = {
  cartoon: ['Мультфильм', 'Мультфильм'],
  movie: ['Фильм', 'Фильм'],
  kdrama: ['K-Дорама', 'K-Дорама'],
  anime: ['Аниме', 'Аниме'],
};

function PosterArt({ item, className }: { item: CinemaItem; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!item.posterUrl || failed) {
    return (
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          fontSize: 48,
          background: `linear-gradient(145deg, ${item.palette[0]}, ${item.palette[1]})`,
        }}
      >
        {item.motif}
      </span>
    );
  }
  return (
    <img
      src={item.posterUrl}
      alt={item.title}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

/** Converts fallback item.lines into timed SubtitleCues when no external .vtt file is present. */
function cuesFromItemLines(item: CinemaItem): SubtitleCue[] {
  return item.lines.map((line, i) => {
    const parts = line.time.split(':').map(Number);
    const start = parts.length === 2 ? parts[0] * 60 + parts[1] : i * 8;
    const nextParts = item.lines[i + 1]?.time.split(':').map(Number);
    const end = nextParts && nextParts.length === 2 ? Math.max(start + 3, nextParts[0] * 60 + nextParts[1]) : start + 7;
    return { index: i, start, end, text: line.en };
  });
}

// ---------- Full IMAX Cinema Player View ----------

function ImaxPlayerView({
  item,
  theme,
  onToggleTheme,
  onBack,
  onOpenBank,
  wordBank,
  customVideoUrl,
  customCues,
  onAttachCustomMedia,
}: {
  item: CinemaItem;
  theme: 'imax' | 'light';
  onToggleTheme: () => void;
  onBack: () => void;
  onOpenBank: () => void;
  wordBank: ReturnType<typeof useWordBank>;
  customVideoUrl?: string;
  customCues?: SubtitleCue[];
  onAttachCustomMedia: (videoUrl: string, cues?: SubtitleCue[]) => void;
}) {
  const { t } = useIeltsLang();
  const effectiveVideoUrl = customVideoUrl || item.videoUrl;
  const isDirectVideo = Boolean(effectiveVideoUrl);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const activeCueElRef = useRef<HTMLDivElement | null>(null);
  const transcriptBoxRef = useRef<HTMLDivElement | null>(null);

  const [vPlaying, setVPlaying] = useState(false);
  const [vTime, setVTime] = useState(0);
  const [vDur, setVDur] = useState(0);
  const [rate, setRate] = useState<0.75 | 1 | 1.25>(1);
  const [loopCue, setLoopCue] = useState(false);
  const [showOverlaySubs, setShowOverlaySubs] = useState(true);
  const [showAttachDrawer, setShowAttachDrawer] = useState(false);
  const [cloudUrlInput, setCloudUrlInput] = useState('');

  // Full subtitle cues (loaded from remote .vtt or local .srt upload or fallback item.lines)
  const [enCues, setEnCues] = useState<SubtitleCue[]>(() => customCues ?? cuesFromItemLines(item));
  const [ruCues, setRuCues] = useState<SubtitleCue[]>([]);
  const [subsLoading, setSubsLoading] = useState(false);
  const [transcriptQuery, setTranscriptQuery] = useState('');

  // Pastel marker + Live Google Translate inspector
  const [activeMarker, setActiveMarker] = useState<MarkerColor | null>('butter');
  const [brushMode, setBrushMode] = useState(false);
  const [selectedTokenKey, setSelectedTokenKey] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<LiveTranslationResult | null>(null);
  const translateReqId = useRef(0);

  // YouTube controlled player (only mounted when NOT playing direct <video>)
  const yt = useYouTubePlayer(!isDirectVideo ? item.youtubeId : undefined, undefined, { controls: 1 });

  // Fetch remote WebVTT/SRT subtitles for full-length films
  useEffect(() => {
    if (customCues && customCues.length > 0) {
      setEnCues(customCues);
      return;
    }
    if (!item.subtitleUrl) {
      setEnCues(cuesFromItemLines(item));
      return;
    }
    let alive = true;
    setSubsLoading(true);
    fetchRemoteSubtitles(item.subtitleUrl)
      .then((parsed) => {
        if (alive && parsed.length > 0) setEnCues(parsed);
      })
      .catch(() => {
        if (alive) setEnCues(cuesFromItemLines(item));
      })
      .finally(() => {
        if (alive) setSubsLoading(false);
      });

    if (item.subtitleRuUrl) {
      fetchRemoteSubtitles(item.subtitleRuUrl)
        .then((parsed) => {
          if (alive && parsed.length > 0) setRuCues(parsed);
        })
        .catch(() => {});
    }
    return () => {
      alive = false;
    };
  }, [item, customCues]);

  const currentTime = isDirectVideo ? vTime : yt.currentTime;
  const duration = isDirectVideo ? vDur : yt.duration;
  const playing = isDirectVideo ? vPlaying : yt.playing;

  const activeCueIdx = useMemo(() => findActiveCueIndex(enCues, currentTime), [enCues, currentTime]);
  const activeCue = activeCueIdx >= 0 ? enCues[activeCueIdx] : enCues[0] ?? null;
  const activeRuCue = useMemo(() => {
    if (!ruCues.length) return null;
    const idx = findActiveCueIndex(ruCues, currentTime);
    return idx >= 0 ? ruCues[idx] : null;
  }, [ruCues, currentTime]);

  // Loop current subtitle cue when Loop is enabled
  useEffect(() => {
    if (!loopCue || !playing || activeCueIdx < 0) return;
    const cue = enCues[activeCueIdx];
    if (cue && currentTime >= cue.end - 0.12) {
      seekTo(cue.start);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTime, loopCue, playing, activeCueIdx]);

  // Smoothly auto-scroll transcript list to the active cue
  useEffect(() => {
    if (transcriptQuery.trim()) return;
    const box = transcriptBoxRef.current;
    const el = activeCueElRef.current;
    if (box && el) {
      box.scrollTo({
        top: Math.max(0, el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2),
        behavior: 'smooth',
      });
    }
  }, [activeCueIdx, transcriptQuery]);

  const play = useCallback(() => {
    if (isDirectVideo) void videoRef.current?.play().catch(() => {});
    else yt.play();
  }, [isDirectVideo, yt]);

  const pause = useCallback(() => {
    if (isDirectVideo) videoRef.current?.pause();
    else yt.pause();
  }, [isDirectVideo, yt]);

  const togglePlay = useCallback(() => {
    if (playing) pause();
    else play();
  }, [playing, pause, play]);

  const seekTo = useCallback(
    (sec: number) => {
      const safe = Math.max(0, sec);
      if (isDirectVideo && videoRef.current) {
        videoRef.current.currentTime = safe;
        setVTime(safe);
      } else {
        yt.seekTo(safe);
      }
    },
    [isDirectVideo, yt],
  );

  const changeRate = (nextRate: 0.75 | 1 | 1.25) => {
    setRate(nextRate);
    if (isDirectVideo && videoRef.current) videoRef.current.playbackRate = nextRate;
    else yt.setRate(nextRate);
  };

  // Click ANY word -> AUTO-PAUSE film + LIVE Google Translate (KZ + RU + Full Sentence)!
  const handleWordClick = (tokenKey: string, word: string, lineText: string) => {
    if (playing) pause();

    const baseline = getInstantBaseline(word, lineText, item.glossary);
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
    void fetchLiveGoogleTranslation(word, lineText, item.glossary).then((live) => {
      if (translateReqId.current === req) setSelectedWord(live);
    });
  };

  const handlePickGlossary = (g: WordGloss) => {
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
    void fetchLiveGoogleTranslation(g.en, g.example, item.glossary).then((live) => {
      if (translateReqId.current === req) setSelectedWord(live);
    });
  };

  const handleLocalSubtitleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => {
      const parsed = parseSubtitles(txt);
      if (parsed.length > 0) {
        setEnCues(parsed);
        onAttachCustomMedia(effectiveVideoUrl || '', parsed);
        setShowAttachDrawer(false);
      }
    });
  };

  const handleLocalVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    onAttachCustomMedia(blobUrl, enCues.length > 1 ? enCues : undefined);
    setShowAttachDrawer(false);
  };

  const visibleTranscriptCues = useMemo(() => {
    const q = transcriptQuery.trim().toLowerCase();
    if (!q) {
      // Keep rendering silky-fast even on 2-hour movies (1,800 cues): show a smart window around activeCueIdx
      if (enCues.length <= 160) return enCues;
      const center = Math.max(0, activeCueIdx);
      const start = Math.max(0, center - 40);
      return enCues.slice(start, start + 120);
    }
    return enCues.filter((c) => c.text.toLowerCase().includes(q)).slice(0, 100);
  }, [enCues, transcriptQuery, activeCueIdx]);

  return (
    <div className="cm" data-cm-theme={theme} style={posterVars(item)}>
      <div className="cm-top">
        <button type="button" className="cm-btn" onClick={() => { pause(); onBack(); }}>
          ← {t(['Все фильмы и мультфильмы', 'Барлық фильмдер мен мультфильмдер'])}
        </button>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <button type="button" className="cm-btn" onClick={() => setShowAttachDrawer((v) => !v)}>
            <FolderOpen size={14} aria-hidden="true" />
            {t(['Свой файл / .SRT', 'Өз файлың / .SRT'])}
          </button>
          <button type="button" className="cm-btn" onClick={onToggleTheme}>
            {theme === 'imax' ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
            {theme === 'imax' ? t(['Светлый зал', 'Жарық зал']) : t(['IMAX Зал', 'IMAX Зал'])}
          </button>
          <button type="button" className="cm-btn cm-btn--warm" onClick={onOpenBank}>
            <BookOpen size={14} aria-hidden="true" />
            {t(['Банк Слов', 'Сөздік қор'])} ({wordBank.savedCount})
          </button>
          <LangToggle />
        </div>
      </div>

      {/* Optional Attach Custom Local / Cloud Full Movie + .SRT Drawer */}
      {showAttachDrawer && (
        <section className="cm-custom-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 16 }}>
              📂 {t(['Подключить свой полный фильм (.MP4 / облачный URL) и субтитры (.SRT / .VTT)', 'Өз толық фильміңді (.MP4 / сілтеме) және субтитрді (.SRT / .VTT) қосу'])}
            </strong>
            <button type="button" className="cm-btn" style={{ minHeight: 30, padding: '0 10px' }} onClick={() => setShowAttachDrawer(false)}>
              <X size={14} />
            </button>
          </div>
          <div className="cm-custom-grid">
            <label className="cm-file-drop">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Upload size={15} /> {t(['Выбрать видео с устройства (.mp4 / .webm / .mkv)', 'Құрылғыдан видео таңдау (.mp4 / .webm)'])}</span>
              <small style={{ color: 'var(--cm-muted)' }}>{t(['Открывается локально, 0 МБ загрузки на сервер', 'Серверге жүктелмей, бірден ойнайды'])}</small>
              <input type="file" accept="video/*" onChange={handleLocalVideoFile} style={{ display: 'none' }} />
            </label>
            <label className="cm-file-drop">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Globe size={15} /> {t(['Загрузить файл субтитров (.srt / .vtt)', 'Субтитр файлын жүктеу (.srt / .vtt)'])}</span>
              <small style={{ color: 'var(--cm-muted)' }}>{t(['Каждое слово сразу станет кликабельным с Google Translate', 'Әр сөз Google Переводчикпен кликке дайын болады'])}</small>
              <input type="file" accept=".srt,.vtt,text/plain" onChange={handleLocalSubtitleFile} style={{ display: 'none' }} />
            </label>
          </div>
          <form
            style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (cloudUrlInput.trim()) {
                onAttachCustomMedia(cloudUrlInput.trim());
                setShowAttachDrawer(false);
              }
            }}
          >
            <input
              type="url"
              value={cloudUrlInput}
              onChange={(e) => setCloudUrlInput(e.target.value)}
              placeholder="https://cdn.../full-movie.mp4"
              style={{ flex: '1 1 240px', minHeight: 38, padding: '0 14px', borderRadius: 999, border: '1.5px solid var(--cm-border)', background: 'var(--cm-surface-2)', color: 'var(--cm-ink)', font: '600 13px var(--b-font-text)' }}
            />
            <button type="submit" className="cm-btn cm-btn--primary">{t(['Подключить поток', 'Ағынды қосу'])}</button>
          </form>
        </section>
      )}

      {/* ---------- Ambilight IMAX Cinema Stage ---------- */}
      <section className="cm-imax-shell" style={posterVars(item)}>
        <div className="cm-hero-header">
          <div className="cm-hero-left">
            <div className="cm-hero-poster" style={posterVars(item)}>
              <PosterArt item={item} />
            </div>
            <div style={{ display: 'grid', gap: 4, minWidth: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                {item.isFullFeature && (
                  <span className="cm-badge cm-badge--gold">
                    🎞️ {t(['ПОЛНЫЙ ФИЛЬМ', 'ТОЛЫҚ ФИЛЬМ'])} · {item.runtimeLabel}
                  </span>
                )}
                <span className="cm-badge">{item.motif} {t(CAT_BADGE[item.category])}</span>
                <span className="cm-badge">{item.cefr} · {item.accent}</span>
                <span className="cm-badge">
                  <Globe size={11} aria-hidden="true" /> Google Translate · {enCues.length} {t(['субтитров', 'субтитр'])}
                </span>
              </div>
              <h1 className="cm-hero-title" lang="en">{item.title}</h1>
              <p className="cm-hero-local">
                {t(item.localTitle)} {item.originalTitle ? `· ${item.originalTitle}` : ''}
              </p>
              <p style={{ margin: '2px 0 0', fontSize: 13.5, color: 'var(--cm-muted)', lineHeight: 1.45 }}>
                {t(item.synopsis)}
              </p>
            </div>
          </div>

          {!isDirectVideo && item.youtubeId && (
            <a
              href={`https://www.youtube.com/watch?v=${item.youtubeId}`}
              target="_blank"
              rel="noreferrer"
              className="cm-btn"
              style={{ textDecoration: 'none' }}
            >
              YouTube <ExternalLink size={13} aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Widescreen 16:9 Cinema Frame + Floating Interactive Subtitle Teleprompter */}
        <div className="cm-cinema-frame" ref={frameRef}>
          {isDirectVideo ? (
            <video
              ref={videoRef}
              src={effectiveVideoUrl}
              poster={item.posterUrl}
              playsInline
              preload="metadata"
              onPlay={() => setVPlaying(true)}
              onPause={() => setVPlaying(false)}
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur)) setVDur(dur);
                e.currentTarget.playbackRate = rate;
              }}
              onTimeUpdate={(e) => setVTime(e.currentTarget.currentTime)}
              onClick={togglePlay}
            />
          ) : (
            <div className="cm-yt-mount" ref={yt.containerRef} />
          )}

          {showOverlaySubs && activeCue && (
            <div className="cm-sub-overlay" role="region" aria-label={t(['Живые субтитры', 'Тірі субтитрлер'])}>
              <p className="cm-sub-overlay-en">
                <InteractiveLine
                  sourceId={item.id}
                  lineIdx={activeCue.index}
                  text={activeCue.text}
                  highlights={wordBank.highlights}
                  selectedTokenKey={selectedTokenKey}
                  isSaved={wordBank.isSaved}
                  onWordClick={handleWordClick}
                />
              </p>
              {activeRuCue && <p className="cm-sub-overlay-ru">{activeRuCue.text}</p>}
              <p className="cm-sub-overlay-hint">
                {subsLoading
                  ? t(['Загружаем полную дорожку субтитров…', 'Толық субтитр жолы жүктелуде…'])
                  : t(['Нажми на любое слово = авто-пауза + Google Переводчик (KZ / RU)', 'Кез келген сөзді бас = авто-кідіріс + Google Аудармашы (KZ / RU)'])}
              </p>
            </div>
          )}
        </div>

        {/* Cinema Transport Controls */}
        <div className="cm-transport">
          <div className="cm-scrubber">
            <span>{formatTimecode(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={Math.max(1, duration || 100)}
              step={0.5}
              value={Math.min(currentTime, duration || 100)}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label={t(['Перемотка фильма', 'Фильмді жылжыту'])}
            />
            <span>{formatTimecode(duration)}</span>
          </div>

          <div className="cm-stage-bar">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <button type="button" className="cm-btn cm-btn--primary" onClick={togglePlay}>
                {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                {playing ? t(['Пауза', 'Кідіріс']) : t(['Смотреть', 'Көру'])}
              </button>
              <button type="button" className="cm-btn" onClick={() => seekTo(currentTime - 5)}>
                <RotateCcw size={14} aria-hidden="true" /> −5с
              </button>
              <button type="button" className="cm-btn" onClick={() => seekTo(currentTime + 5)}>
                <RotateCw size={14} aria-hidden="true" /> +5с
              </button>
              <button
                type="button"
                className={`cm-btn${loopCue ? ' cm-btn--warm' : ''}`}
                aria-pressed={loopCue}
                onClick={() => setLoopCue((v) => !v)}
              >
                <Repeat size={14} aria-hidden="true" /> {t(['Повтор фразы', 'Фразаны қайталау'])}
              </button>
              <button
                type="button"
                className={`cm-btn${showOverlaySubs ? ' cm-btn--warm' : ''}`}
                onClick={() => setShowOverlaySubs((v) => !v)}
              >
                CC {showOverlaySubs ? 'ON' : 'OFF'}
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {([0.75, 1, 1.25] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`cm-btn${rate === r ? ' cm-btn--primary' : ''}`}
                  style={{ minHeight: 34, padding: '0 10px', fontSize: 12 }}
                  onClick={() => changeRate(r)}
                >
                  {r}×
                </button>
              ))}
              {isDirectVideo && (
                <button
                  type="button"
                  className="cm-btn"
                  style={{ minHeight: 34, padding: '0 10px' }}
                  aria-label="Fullscreen"
                  onClick={() => frameRef.current?.requestFullscreen?.().catch(() => {})}
                >
                  <Maximize2 size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Pastel Marker Toolbar ---------- */}
      <MarkerToolbar
        activeMarker={activeMarker}
        onPickMarker={setActiveMarker}
        brushMode={brushMode}
        onToggleBrush={setBrushMode}
        savedCount={wordBank.savedCount}
        onOpenBank={onOpenBank}
      />

      {/* ---------- Split Layout: Live Searchable Movie Transcript + Live Google Translate Inspector ---------- */}
      <div className="cm-workspace">
        <section className="cm-transcript-panel" aria-label={t(['Интерактивные субтитры фильма', 'Фильмнің интерактивті субтитрлері'])}>
          <div className="cm-stage-bar">
            <div>
              <strong style={{ fontSize: 16 }}>
                📜 {t(['Живая лента субтитров', 'Тірі субтитр лентасы'])} ({enCues.length})
              </strong>
              <div style={{ fontSize: 12.5, color: 'var(--cm-muted)', marginTop: 2 }}>
                {t(['Кликни на таймкод — фильм перейдёт на эту секунду · Кликни на слово — Google Переводчик', 'Уақытты бас — фильм сол секундқа өтеді · Сөзді бас — Google Аудармашы'])}
              </div>
            </div>
            <label className="cm-search">
              <Search size={14} aria-hidden="true" style={{ color: 'var(--cm-muted)' }} />
              <input
                type="search"
                value={transcriptQuery}
                onChange={(e) => setTranscriptQuery(e.target.value)}
                placeholder={t(['Найти слово в фильме…', 'Фильмнен сөз іздеу…'])}
              />
            </label>
          </div>

          <div className="cm-transcript-list" ref={transcriptBoxRef}>
            {visibleTranscriptCues.map((cue) => {
              const isLive = cue.index === activeCueIdx;
              return (
                <div
                  key={cue.index}
                  ref={isLive ? activeCueElRef : undefined}
                  className="cm-cue-row"
                  data-live={isLive || undefined}
                >
                  <button
                    type="button"
                    className="cm-cue-time"
                    title={t(['Перейти к этой секунде', 'Осы секундқа өту'])}
                    onClick={() => {
                      seekTo(cue.start);
                      play();
                    }}
                  >
                    {formatTimecode(cue.start)}
                  </button>
                  <p className="cm-cue-text">
                    <InteractiveLine
                      sourceId={item.id}
                      lineIdx={cue.index}
                      text={cue.text}
                      highlights={wordBank.highlights}
                      selectedTokenKey={selectedTokenKey}
                      isSaved={wordBank.isSaved}
                      onWordClick={handleWordClick}
                    />
                  </p>
                </div>
              );
            })}
            {!visibleTranscriptCues.length && (
              <p style={{ margin: 0, color: 'var(--cm-muted)', fontSize: 14 }}>
                {t(['Слово не найдено в субтитрах этого фильма.', 'Бұл фильмнің субтитрінен сөз табылмады.'])}
              </p>
            )}
          </div>
        </section>

        <div className="cm-sticky-insp">
          <WordInspectorCard
            resolved={selectedWord}
            tokenKey={selectedTokenKey}
            currentMarker={selectedTokenKey ? (wordBank.highlights[selectedTokenKey] ?? null) : null}
            saved={selectedWord ? wordBank.isSaved(selectedWord.lemma || selectedWord.surface) : false}
            sourceKind={item.category}
            sourceId={item.id}
            sourceTitle={item.title}
            glossaryHints={item.glossary}
            onPickGlossaryWord={handlePickGlossary}
            onSetHighlight={wordBank.setHighlight}
            onSaveWord={wordBank.saveWord}
            onRemoveWord={wordBank.removeWord}
            onResumePlayback={!playing ? play : undefined}
          />
        </div>
      </div>
    </div>
  );
}

/** SQUAD IMAX Cinema, Cartoons, K-Dramas & Anime Observatory */
export function CinemaStudio({ onBack, update }: TrainerProps) {
  const { t } = useIeltsLang();
  const [theme, setTheme] = useState<'imax' | 'light'>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'imax';
    } catch {
      return 'imax';
    }
  });
  const [category, setCategory] = useState<'all' | 'full' | CinemaCategory>('full');
  const [cefr, setCefr] = useState<'all' | 'A1-A2' | 'B1' | 'B2-C1'>('all');
  const [search, setSearch] = useState('');
  const [openItem, setOpenItem] = useState<CinemaItem | null>(null);
  const [showBank, setShowBank] = useState(false);
  const [customMediaMap, setCustomMediaMap] = useState<Record<string, { videoUrl?: string; cues?: SubtitleCue[] }>>({});
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customCuesDraft, setCustomCuesDraft] = useState<SubtitleCue[] | undefined>(undefined);

  const wordBank = useWordBank((pts) => update((cur) => ({ ...cur, xp: cur.xp + pts })));

  useEffect(() => {
    document.getElementById('sq-main')?.scrollTo?.({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [openItem, showBank]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'imax' ? 'light' : 'imax';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CINEMA_ITEMS.filter((item) => {
      if (category === 'full' && !item.isFullFeature) return false;
      if (category !== 'all' && category !== 'full' && item.category !== category) return false;
      if (cefr === 'A1-A2' && item.cefr !== 'A1' && item.cefr !== 'A2') return false;
      if (cefr === 'B1' && item.cefr !== 'B1') return false;
      if (cefr === 'B2-C1' && item.cefr !== 'B2' && item.cefr !== 'C1') return false;
      if (!q) return true;
      return `${item.title} ${item.localTitle[0]} ${item.localTitle[1]} ${item.originalTitle ?? ''} ${item.ieltsTopic[0]} ${item.synopsis[0]}`
        .toLowerCase()
        .includes(q);
    });
  }, [category, cefr, search]);

  const launchCustomFilm = (videoUrl: string, title: string, cues?: SubtitleCue[]) => {
    const customItem: CinemaItem = {
      id: `custom-${Date.now()}`,
      category: 'movie',
      title: title.trim() || 'My Full Movie',
      localTitle: [title.trim() || 'Мой полный фильм', title.trim() || 'Менің толық фильмім'],
      posterUrl: '',
      year: new Date().getFullYear(),
      accent: 'US',
      cefr: 'B1',
      ieltsTopic: ['Личный кинозал · Full Movie', 'Жеке кинозал · Толық фильм'],
      sceneTitle: ['Полный фильм', 'Толық фильм'],
      synopsis: ['Полнометражный фильм с интерактивными субтитрами и Google Переводчиком.', 'Интерактивті субтитрлері бар толық фильм.'],
      palette: ['#1a1714', '#f3c969', '#ffffff'],
      motif: '🎞️',
      youtubeId: '',
      youtubeQuery: title,
      runtimeLabel: 'FULL',
      videoUrl,
      isFullFeature: true,
      lines: [{ who: 'N', speaker: 'Subtitle', time: '0:00', en: 'Enjoy your full movie with Google Translate!', ru: '', kk: '' }],
      glossary: [],
      quiz: [
        { question: 'Ready?', options: ['Yes', 'No', 'Maybe', 'Later'], answer: 0, why: ['Отлично!', 'Керемет!'] },
        { question: 'Ready?', options: ['Yes', 'No', 'Maybe', 'Later'], answer: 0, why: ['Отлично!', 'Керемет!'] },
        { question: 'Ready?', options: ['Yes', 'No', 'Maybe', 'Later'], answer: 0, why: ['Отлично!', 'Керемет!'] },
      ],
    };
    setCustomMediaMap((m) => ({ ...m, [customItem.id]: { videoUrl, cues } }));
    setShowCustomModal(false);
    setOpenItem(customItem);
  };

  if (showBank) {
    return (
      <div className="cm" data-cm-theme={theme}>
        <div className="cm-top">
          <button type="button" className="cm-btn" onClick={() => setShowBank(false)}>
            ← {openItem ? openItem.title : 'SQUAD IMAX'}
          </button>
          <LangToggle />
        </div>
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

  if (openItem) {
    const custom = customMediaMap[openItem.id];
    return (
      <ImaxPlayerView
        key={openItem.id}
        item={openItem}
        theme={theme}
        onToggleTheme={toggleTheme}
        onBack={() => setOpenItem(null)}
        onOpenBank={() => setShowBank(true)}
        wordBank={wordBank}
        customVideoUrl={custom?.videoUrl}
        customCues={custom?.cues}
        onAttachCustomMedia={(videoUrl, cues) =>
          setCustomMediaMap((m) => ({
            ...m,
            [openItem.id]: {
              videoUrl: videoUrl || m[openItem.id]?.videoUrl,
              cues: cues ?? m[openItem.id]?.cues,
            },
          }))
        }
      />
    );
  }

  return (
    <div className="cm" data-cm-theme={theme}>
      <div className="cm-top">
        <button type="button" className="cm-btn" onClick={onBack}>
          ← IELTS
        </button>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <button type="button" className="cm-btn" onClick={() => setShowCustomModal((v) => !v)}>
            <FolderOpen size={14} aria-hidden="true" />
            {t(['Открыть свой фильм + .SRT', 'Өз фильміңді ашу + .SRT'])}
          </button>
          <button type="button" className="cm-btn" onClick={toggleTheme}>
            {theme === 'imax' ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
            {theme === 'imax' ? t(['Светлый зал', 'Жарық зал']) : t(['IMAX Зал', 'IMAX Зал'])}
          </button>
          <button type="button" className="cm-btn cm-btn--warm" onClick={() => setShowBank(true)}>
            <BookOpen size={14} aria-hidden="true" />
            {t(['Мой Банк Слов', 'Менің сөз қорым'])} ({wordBank.savedCount})
          </button>
          <LangToggle />
        </div>
      </div>

      {showCustomModal && (
        <section className="cm-custom-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 17 }}>
              🎞️ {t(['Смотри любой свой полный фильм/аниме/дораму с Google Переводчиком', 'Кез келген өз толық фильміңді Google Аудармашымен көр'])}
            </strong>
            <button type="button" className="cm-btn" style={{ minHeight: 30, padding: '0 10px' }} onClick={() => setShowCustomModal(false)}>
              <X size={14} />
            </button>
          </div>
          <div className="cm-custom-grid">
            <label className="cm-file-drop">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Upload size={15} /> {t(['1. Выбери видеофайл (.mp4 / .webm / .mkv)', '1. Видео файлды таңда (.mp4 / .webm)'])}</span>
              <small style={{ color: 'var(--cm-muted)' }}>{t(['Играет прямо с диска, 0 МБ на сервере', 'Бірден құрылғыдан ойнайды'])}</small>
              <input
                type="file"
                accept="video/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const url = URL.createObjectURL(f);
                  launchCustomFilm(url, customTitle || f.name.replace(/\.[^.]+$/, ''), customCuesDraft);
                }}
              />
            </label>
            <label className="cm-file-drop">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Globe size={15} /> {t(['2. Прикрепи субтитры (.srt / .vtt)', '2. Субтитрді қос (.srt / .vtt)'])}</span>
              <small style={{ color: 'var(--cm-muted)' }}>
                {customCuesDraft ? `✓ Загружено ${customCuesDraft.length} реплик` : t(['Необязательно до выбора видео — можно и потом', 'Видеодан кейін де қосуға болады'])}
              </small>
              <input
                type="file"
                accept=".srt,.vtt,text/plain"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  f.text().then((txt) => setCustomCuesDraft(parseSubtitles(txt)));
                }}
              />
            </label>
          </div>
          <form
            style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (customUrl.trim()) launchCustomFilm(customUrl.trim(), customTitle || 'Cloud Full Movie', customCuesDraft);
            }}
          >
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={t(['Название фильма…', 'Фильм атауы…'])}
              style={{ flex: '1 1 160px', minHeight: 38, padding: '0 14px', borderRadius: 999, border: '1.5px solid var(--cm-border)', background: 'var(--cm-surface-2)', color: 'var(--cm-ink)', font: '600 13px var(--b-font-text)' }}
            />
            <input
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://.../movie.mp4"
              style={{ flex: '2 1 240px', minHeight: 38, padding: '0 14px', borderRadius: 999, border: '1.5px solid var(--cm-border)', background: 'var(--cm-surface-2)', color: 'var(--cm-ink)', font: '600 13px var(--b-font-text)' }}
            />
            <button type="submit" className="cm-btn cm-btn--primary">{t(['Открыть в IMAX', 'IMAX-та ашу'])}</button>
          </form>
        </section>
      )}

      <header className="cm-hero">
        <span className="cm-kicker">
          <Film size={15} aria-hidden="true" />
          SQUAD IMAX OBSERVATORY · {CINEMA_ITEMS.length} {t(['КАРТИН', 'ТУЫНДЫ'])}
        </span>
        <h1>{t(['Полные фильмы, мультфильмы и живой Google Переводчик поверх экрана', 'Толық фильмдер, мультфильмдер және экран үстіндегі тірі Google Аудармашы'])}</h1>
        <p>
          {t([
            'Смотри полнометражные HD-фильмы (до 2 часов!) и полные 3D-мультфильмы целиком с живыми английскими субтитрами. Нажми на любое слово прямо на экране — фильм сам встанет на паузу, Google Переводчик покажет перевод на казахский и русский, синонимы и перевод всей фразы.',
            'Толықметражды HD-фильмдер мен толық 3D-мультфильмдерді тірі ағылшын субтитрлерімен тамашала. Экрандағы кез келген сөзді бас — фильм өзі кідіріп, Google Аудармашы қазақша және орысша аудармасын бірден көрсетеді.',
          ])}
        </p>
        <div className="cm-hero-actions">
          <button
            type="button"
            className="cm-btn cm-btn--primary"
            onClick={() => {
              const firstFull = CINEMA_ITEMS.find((x) => x.id === 'full-charade-1963') ?? CINEMA_ITEMS[0];
              if (firstFull) setOpenItem(firstFull);
            }}
          >
            <Play size={15} aria-hidden="true" /> {t(['Включить полный фильм (Charade · 1ч 53м)', 'Толық фильмді қосу (Charade · 1с 53м)'])}
          </button>
          <button
            type="button"
            className="cm-btn cm-btn--warm"
            onClick={() => {
              const firstCartoon = CINEMA_ITEMS.find((x) => x.id === 'full-sintel-cgi') ?? CINEMA_ITEMS[0];
              if (firstCartoon) setOpenItem(firstCartoon);
            }}
          >
            <Sparkles size={15} aria-hidden="true" /> {t(['Полный 3D-мультфильм (Sintel · HD)', 'Толық 3D-мультфильм (Sintel · HD)'])}
          </button>
        </div>
      </header>

      <div className="cm-controls">
        <div className="cm-tabs" role="tablist" aria-label={t(['Категории', 'Санаттар'])}>
          {CINEMA_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              className="cm-tab"
              aria-pressed={category === cat.id}
              onClick={() => setCategory(cat.id)}
            >
              <span>{cat.emoji}</span>
              <span>{t(cat.label)}</span>
              <span className="cm-tab-count">{cinemaCountByCategory(cat.id)}</span>
            </button>
          ))}
        </div>

        <div className="cm-search-row">
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(['all', 'A1-A2', 'B1', 'B2-C1'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`cm-btn${cefr === lvl ? ' cm-btn--primary' : ''}`}
                style={{ minHeight: 36, padding: '0 11px', fontSize: 12 }}
                onClick={() => setCefr(lvl)}
              >
                {lvl === 'all' ? t(['Все уровни', 'Барлығы']) : lvl}
              </button>
            ))}
          </div>

          <label className="cm-search">
            <Search size={14} aria-hidden="true" style={{ color: 'var(--cm-muted)' }} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(['Поиск фильма или темы…', 'Фильм не тақырып іздеу…'])}
            />
          </label>
        </div>
      </div>

      <div className="cm-grid">
        {filteredItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className="cm-card"
            data-full={item.isFullFeature || undefined}
            onClick={() => setOpenItem(item)}
          >
            <div className="cm-poster" style={posterVars(item)}>
              <PosterArt item={item} className="cm-poster-img" />
              <div className="cm-poster-scrim" aria-hidden="true" />
              <div className="cm-poster-top">
                {item.isFullFeature ? (
                  <span className="cm-poster-pill cm-poster-pill--gold">
                    🎞️ FULL · {item.runtimeLabel}
                  </span>
                ) : (
                  <span className="cm-poster-pill">{item.motif} {t(CAT_BADGE[item.category])}</span>
                )}
                <span className="cm-poster-pill cm-poster-pill--dark">{item.cefr} · {item.accent}</span>
              </div>
              <div className="cm-poster-title-wrap">
                <h2 className="cm-poster-title" lang="en">{item.title}</h2>
                <span className="cm-poster-local">{t(item.localTitle)}</span>
                <div className="cm-poster-meta">
                  <span>
                    {item.subtitleUrl ? 'CC · VTT + Google KZ/RU' : item.originalTitle || 'Subtitles + Google KZ/RU'}
                  </span>
                  <span>{item.year}</span>
                </div>
              </div>
            </div>

            <div className="cm-card-body">
              <p className="cm-card-desc">{t(item.synopsis)}</p>
              <div className="cm-card-foot">
                <span className="cm-badge">IELTS · {t(item.ieltsTopic)}</span>
                {item.isFullFeature && <span className="cm-badge cm-badge--gold">HD Stream</span>}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
