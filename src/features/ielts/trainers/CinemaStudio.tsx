// IELTS Cinema, Cartoons, K-Dramas & Anime Studio
// 20 Movies + 10 Cartoons + 5 K-Dramas + 2 Anime Films = 37 interactive study scenes
// Features: Dual Audio/YouTube stage, click-any-word KZ+RU+Example translator,
// 5 Stabilo-style pastel markers, Personal Word Bank, and IELTS Speaking mini-quizzes.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ExternalLink,
  Film,
  Headphones,
  Moon,
  Pause,
  Play,
  Repeat,
  Search,
  Sparkles,
  Sun,
  Volume2,
  Youtube,
} from 'lucide-react';
import {
  InteractiveLine,
  MarkerToolbar,
  WordBankPanel,
  WordInspectorCard,
} from '../components/WordStudyUI';
import {
  CINEMA_CATEGORIES,
  CINEMA_ITEMS,
  cinemaCountByCategory,
  type CinemaCategory,
  type CinemaItem,
  type WordGloss,
} from '../data/cinema';
import { resolveWordForUi, type ResolvedWord } from '../data/wordLexicon';
import { useIeltsLang } from '../i18n';
import { speakLines, speakText, stopAllSpeech, type SpeakHandle } from '../speech';
import { LangToggle } from '../ui';
import { useWordBank, type MarkerColor } from '../wordBank';
import type { TrainerProps } from './shared';
import './cinemaStudio.css';

const CINEMA_DONE_KEY = 'squad_ielts_cinema_v1';
const THEME_KEY = 'squad_ielts_cinema_theme_v1';

type SubMode = 'en' | 'kz' | 'ru' | 'both';
type StageMode = 'audio' | 'video';

const readDone = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(CINEMA_DONE_KEY) || '{}');
  } catch {
    return {};
  }
};

const writeDone = (next: Record<string, number>) => {
  try {
    localStorage.setItem(CINEMA_DONE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
};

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

function SceneView({
  item,
  theme,
  onToggleTheme,
  onBack,
  onOpenBank,
  onComplete,
  wordBank,
}: {
  item: CinemaItem;
  theme: 'light' | 'cozy';
  onToggleTheme: () => void;
  onBack: () => void;
  onOpenBank: () => void;
  onComplete: (score: number) => void;
  wordBank: ReturnType<typeof useWordBank>;
}) {
  const { t } = useIeltsLang();
  const [stageMode, setStageMode] = useState<StageMode>('audio');
  const [subMode, setSubMode] = useState<SubMode>('both');
  const [rate, setRate] = useState<0.75 | 0.9 | 1>(0.9);
  const [playing, setPlaying] = useState(false);
  const [liveLine, setLiveLine] = useState(0);
  const [loopLine, setLoopLine] = useState(false);
  const [activeMarker, setActiveMarker] = useState<MarkerColor | null>('butter');
  const [brushMode, setBrushMode] = useState(false);
  const [selectedTokenKey, setSelectedTokenKey] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<ResolvedWord | null>(null);

  // Mini quiz state
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);

  const voiceRef = useRef<SpeakHandle | null>(null);
  const loopRef = useRef(loopLine);
  loopRef.current = loopLine;

  useEffect(() => () => {
    voiceRef.current?.cancel();
    stopAllSpeech();
  }, []);

  const stopPlayback = () => {
    voiceRef.current?.cancel();
    voiceRef.current = null;
    setPlaying(false);
  };

  const playFrom = (startIndex: number) => {
    stopPlayback();
    setPlaying(true);
    setLiveLine(startIndex);
    const slice = item.lines.slice(startIndex).map((l) => ({ who: l.who, text: l.en }));
    voiceRef.current = speakLines(slice, {
      rate,
      onLine: (offset) => setLiveLine(startIndex + offset),
      onEnd: (ok) => {
        if (ok && loopRef.current) {
          playSingle(startIndex);
        } else {
          setPlaying(false);
        }
      },
    });
  };

  const playSingle = (idx: number) => {
    stopPlayback();
    setPlaying(true);
    setLiveLine(idx);
    const line = item.lines[idx];
    voiceRef.current = speakText(line.en, {
      rate,
      onEnd: (ok) => {
        if (ok && loopRef.current) {
          playSingle(idx);
        } else {
          setPlaying(false);
        }
      },
    });
  };

  const handleWordClick = (tokenKey: string, word: string, lineText: string) => {
    const resolved = resolveWordForUi(word, lineText, item.glossary);
    setSelectedTokenKey(tokenKey);
    setSelectedWord(resolved);

    if (brushMode) {
      if (activeMarker === null) {
        wordBank.setHighlight(tokenKey, null);
      } else {
        const current = wordBank.highlights[tokenKey];
        wordBank.setHighlight(tokenKey, current === activeMarker ? null : activeMarker);
      }
    }
  };

  const handlePickGlossary = (g: WordGloss) => {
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

  const currentLine = item.lines[liveLine] ?? item.lines[0];
  const quizScore = item.quiz.filter((q, idx) => picked[idx] === q.answer).length;
  const allAnswered = item.quiz.every((_, idx) => picked[idx] !== undefined);
  const ytSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(item.youtubeQuery)}`;
  const ytWatchUrl = `https://www.youtube.com/watch?v=${item.youtubeId}`;

  return (
    <div className="cm" data-cm-theme={theme}>
      <div className="cm-top">
        <button type="button" className="cm-btn" onClick={() => { stopPlayback(); onBack(); }}>
          ← {t(['Все фильмы и мультфильмы', 'Барлық фильмдер мен мультфильмдер'])}
        </button>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <button type="button" className="cm-btn" onClick={onToggleTheme}>
            {theme === 'light' ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
            {theme === 'light' ? t(['Тёплый вечер', 'Жылы кеш']) : t(['Светлый уют', 'Жарық қағаз'])}
          </button>
          <button type="button" className="cm-btn cm-btn--warm" onClick={onOpenBank}>
            <BookOpen size={14} aria-hidden="true" />
            {t(['Банк Слов', 'Сөздік қор'])} ({wordBank.savedCount})
          </button>
          <LangToggle />
        </div>
      </div>

      {/* ---------- Dual Stage: Interactive Audio Scene OR Official YouTube Trailer ---------- */}
      <section className="cm-stage-card">
        <div className="cm-hero-header">
          <div className="cm-hero-left">
            <div className="cm-hero-poster" style={posterVars(item)}>
              <PosterArt item={item} />
            </div>
            <div style={{ display: 'grid', gap: 4, minWidth: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <span className="cm-badge">{item.motif} {t(CAT_BADGE[item.category])}</span>
                <span className="cm-badge">{item.cefr}</span>
                <span className="cm-badge">{item.accent}</span>
                <span className="cm-badge">{item.year}</span>
                <span className="cm-badge">IELTS · {t(item.ieltsTopic)}</span>
              </div>
              <h1 className="cm-hero-title" lang="en">
                {item.title}
              </h1>
              <p className="cm-hero-local">
                {t(item.localTitle)}
                {item.originalTitle ? ` · ${item.originalTitle}` : ''}
              </p>
              <p style={{ margin: '2px 0 0', fontSize: 13.5, color: 'var(--cm-muted)', lineHeight: 1.5 }}>
                {t(item.sceneTitle)} — {t(item.synopsis)}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className={`cm-btn${stageMode === 'audio' ? ' cm-btn--primary' : ''}`}
              onClick={() => setStageMode('audio')}
            >
              <Headphones size={14} aria-hidden="true" />
              {t(['Озвучка сцены', 'Сахна дыбыстауы'])}
            </button>
            <button
              type="button"
              className={`cm-btn${stageMode === 'video' ? ' cm-btn--primary' : ''}`}
              onClick={() => { stopPlayback(); setStageMode('video'); }}
            >
              <Youtube size={14} aria-hidden="true" />
              {t(['Видео YouTube', 'YouTube видео'])}
            </button>
          </div>
        </div>

        {stageMode === 'audio' ? (
          <div className="cm-stage-screen" style={posterVars(item)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, position: 'relative', zIndex: 1 }}>
              <span className="cm-poster-pill">
                {item.motif} {currentLine.speaker} · {currentLine.time}
              </span>
              <span className="cm-poster-pill">
                {liveLine + 1} / {item.lines.length}
              </span>
            </div>

            <div className="cm-stage-live-line">
              <p className="cm-stage-live-en" lang="en">{currentLine.en}</p>
              {(subMode === 'kz' || subMode === 'both') && (
                <p className="cm-stage-live-sub">🇰🇿 {currentLine.kk}</p>
              )}
              {(subMode === 'ru' || subMode === 'both') && (
                <p className="cm-stage-live-sub">🇷🇺 {currentLine.ru}</p>
              )}
            </div>

            <div className="cm-stage-bar" style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className="cm-btn cm-btn--primary"
                  onClick={() => (playing ? stopPlayback() : playFrom(liveLine))}
                >
                  {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                  {playing ? t(['Пауза', 'Кідіріс']) : t(['Слушать сцену', 'Сахнаны тыңдау'])}
                </button>
                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => playSingle(liveLine)}
                >
                  <Volume2 size={14} aria-hidden="true" />
                  {t(['Повторить реплику', 'Репликаны қайталау'])}
                </button>
                <button
                  type="button"
                  className={`cm-btn${loopLine ? ' cm-btn--warm' : ''}`}
                  aria-pressed={loopLine}
                  onClick={() => setLoopLine((v) => !v)}
                >
                  <Repeat size={14} aria-hidden="true" />
                  {t(['Повтор фразы', 'Қайталау'])}
                </button>
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                {([0.75, 0.9, 1] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`cm-btn${rate === r ? ' cm-btn--primary' : ''}`}
                    style={{ minHeight: 34, padding: '0 11px' }}
                    onClick={() => setRate(r)}
                  >
                    {r}×
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            <div className="cm-video-frame">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}?cc_load_policy=1&rel=0`}
                title={`${item.title} trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="cm-stage-bar">
              <span style={{ fontSize: 13, color: 'var(--cm-muted)', fontWeight: 600 }}>
                {t([
                  'Видео стримится напрямую с YouTube (0 МБ нагрузки на платформу). Включи субтитры CC в плеере или изучай каждую реплику ниже!',
                  'Видео тікелей YouTube-тан ойнайды (платформаға 0 МБ жүктеме). Плеерде CC субтитрін қос немесе төмендегі әр репликаны талда!',
                ])}
              </span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <a className="cm-btn" href={ytWatchUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                  YouTube <ExternalLink size={13} aria-hidden="true" />
                </a>
                <a className="cm-btn" href={ytSearchUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                  {t(['Найти сцены с субтитрами', 'Субтитрлі сахналарды табу'])} <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ---------- Subtitle Language & Pastel Marker Toolbar ---------- */}
      <div style={{ display: 'grid', gap: 10 }}>
        <div className="cm-stage-bar">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--cm-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {t(['Субтитры:', 'Субтитрлер:'])}
            </span>
            {(
              [
                ['en', ['Только EN', 'Тек EN']],
                ['kz', ['EN + Қазақша', 'EN + Қазақша']],
                ['ru', ['EN + Русский', 'EN + Орысша']],
                ['both', ['EN + KZ + RU', 'EN + KZ + RU']],
              ] as Array<[SubMode, [string, string]]>
            ).map(([m, lbl]) => (
              <button
                key={m}
                type="button"
                className={`cm-btn${subMode === m ? ' cm-btn--primary' : ''}`}
                style={{ minHeight: 34, padding: '0 12px', fontSize: 12.5 }}
                onClick={() => setSubMode(m)}
              >
                {t(lbl)}
              </button>
            ))}
          </div>
        </div>

        <MarkerToolbar
          activeMarker={activeMarker}
          onPickMarker={setActiveMarker}
          brushMode={brushMode}
          onToggleBrush={setBrushMode}
          savedCount={wordBank.savedCount}
          onOpenBank={onOpenBank}
        />
      </div>

      {/* ---------- Interactive Script + Sticky KZ/RU Word Translator ---------- */}
      <div className="cm-workspace">
        <div className="cm-script" aria-label={t(['Интерактивные субтитры', 'Интерактивті субтитрлер'])}>
          {item.lines.map((line, idx) => (
            <div
              key={idx}
              className="cm-line"
              data-live={idx === liveLine || undefined}
              onClick={() => setLiveLine(idx)}
            >
              <div className="cm-line-head">
                <span className="cm-speaker">
                  <span className="cm-speaker-dot" aria-hidden="true" />
                  {line.speaker} · {line.time}
                </span>
                <button
                  type="button"
                  className="cm-btn"
                  style={{ minHeight: 30, padding: '0 10px', fontSize: 12 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    playSingle(idx);
                  }}
                >
                  <Volume2 size={13} aria-hidden="true" /> {t(['Слушать', 'Тыңдау'])}
                </button>
              </div>

              <p className="cm-line-en">
                <InteractiveLine
                  sourceId={item.id}
                  lineIdx={idx}
                  text={line.en}
                  highlights={wordBank.highlights}
                  selectedTokenKey={selectedTokenKey}
                  isSaved={wordBank.isSaved}
                  onWordClick={handleWordClick}
                />
              </p>

              {subMode !== 'en' && (
                <div className="cm-line-tr">
                  {(subMode === 'kz' || subMode === 'both') && <span>🇰🇿 {line.kk}</span>}
                  {(subMode === 'ru' || subMode === 'both') && <span>🇷🇺 {line.ru}</span>}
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
            sourceKind={item.category}
            sourceId={item.id}
            sourceTitle={item.title}
            glossaryHints={item.glossary}
            onPickGlossaryWord={handlePickGlossary}
            onSetHighlight={wordBank.setHighlight}
            onSaveWord={wordBank.saveWord}
            onRemoveWord={wordBank.removeWord}
          />
        </div>
      </div>

      {/* ---------- Key IELTS Expressions from this Scene ---------- */}
      <section style={{ display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>
            ✨ {t(['Золотые выражения из этой сцены (для IELTS)', 'Осы сахнаның алтын тіркестері (IELTS үшін)'])}
          </h2>
          <span style={{ fontSize: 13, color: 'var(--cm-muted)', fontWeight: 600 }}>
            {t(['Нажми на карточку, чтобы прослушать и добавить в Банк Слов', 'Тыңдап, сөздік қорға қосу үшін карточканы бас'])}
          </span>
        </div>
        <div className="cm-phrases-grid">
          {item.glossary.map((g) => {
            const saved = wordBank.isSaved(g.en);
            return (
              <button
                key={g.en}
                type="button"
                className="cm-phrase-card"
                onClick={() => handlePickGlossary(g)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 15.5 }} lang="en">{g.en}</strong>
                  <span className="cm-badge">{saved ? '✓ В банке' : g.pos}</span>
                </div>
                <span style={{ fontSize: 13, color: 'var(--cm-muted)' }}>🇰🇿 {g.kk}</span>
                <span style={{ fontSize: 13, color: 'var(--cm-muted)' }}>🇷🇺 {g.ru}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ---------- 3-Question Comprehension & Vocab Check ---------- */}
      <section className="cm-quiz-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>
            🎯 {t(['Мини-проверка понимания (3 вопроса)', 'Түсінуді шағын тексеру (3 сұрақ)'])}
          </h2>
          {checked && (
            <span className="cm-badge cm-badge--done">
              <Check size={13} aria-hidden="true" /> {quizScore} / {item.quiz.length}
            </span>
          )}
        </div>

        {item.quiz.map((q, qIdx) => (
          <div key={qIdx} style={{ display: 'grid', gap: 8 }}>
            <strong style={{ fontSize: 15 }} lang="en">{qIdx + 1}. {q.question}</strong>
            <div style={{ display: 'grid', gap: 6 }}>
              {q.options.map((opt, oIdx) => {
                const isPicked = picked[qIdx] === oIdx;
                const state = !checked
                  ? (isPicked ? 'picked' : undefined)
                  : oIdx === q.answer
                    ? 'right'
                    : isPicked
                      ? 'wrong'
                      : undefined;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    className="cm-quiz-opt"
                    data-state={state}
                    disabled={checked}
                    onClick={() => setPicked((cur) => ({ ...cur, [qIdx]: oIdx }))}
                  >
                    <span style={{ fontWeight: 800, opacity: 0.65 }}>{String.fromCharCode(65 + oIdx)}.</span>
                    <span lang="en">{opt}</span>
                  </button>
                );
              })}
            </div>
            {checked && (
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--cm-muted)', fontWeight: 600 }}>
                💡 {t(q.why)}
              </p>
            )}
          </div>
        ))}

        <div>
          {!checked ? (
            <button
              type="button"
              className="cm-btn cm-btn--primary"
              disabled={!allAnswered}
              style={{ opacity: allAnswered ? 1 : 0.45 }}
              onClick={() => {
                setChecked(true);
                onComplete(quizScore);
              }}
            >
              <Sparkles size={15} aria-hidden="true" />
              {t(['Проверить ответы (+15 XP)', 'Жауаптарды тексеру (+15 XP)'])}
            </button>
          ) : (
            <button type="button" className="cm-btn cm-btn--warm" onClick={onBack}>
              ← {t(['Выбрать следующий фильм или мультфильм', 'Келесі фильм не мультфильмді таңдау'])}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

/** IELTS Cinema, Cartoons, K-Dramas & Anime Studio */
export function CinemaStudio({ onBack, update }: TrainerProps) {
  const { t } = useIeltsLang();
  const [theme, setTheme] = useState<'light' | 'cozy'>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'cozy' ? 'cozy' : 'light';
    } catch {
      return 'light';
    }
  });
  const [category, setCategory] = useState<'all' | CinemaCategory>('all');
  const [cefr, setCefr] = useState<'all' | 'A1-A2' | 'B1' | 'B2-C1'>('all');
  const [search, setSearch] = useState('');
  const [openItem, setOpenItem] = useState<CinemaItem | null>(null);
  const [showBank, setShowBank] = useState(false);
  const [doneMap, setDoneMap] = useState<Record<string, number>>(readDone);

  useEffect(() => {
    document.getElementById('sq-main')?.scrollTo?.({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [openItem, showBank]);

  const wordBank = useWordBank((pts) => update((cur) => ({ ...cur, xp: cur.xp + pts })));

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'cozy' : 'light';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const highlightCountFor = (itemId: string) =>
    Object.keys(wordBank.highlights).filter((k) => k.startsWith(`${itemId}:`)).length;

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CINEMA_ITEMS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (cefr === 'A1-A2' && item.cefr !== 'A1' && item.cefr !== 'A2') return false;
      if (cefr === 'B1' && item.cefr !== 'B1') return false;
      if (cefr === 'B2-C1' && item.cefr !== 'B2' && item.cefr !== 'C1') return false;
      if (!q) return true;
      return `${item.title} ${item.localTitle[0]} ${item.localTitle[1]} ${item.originalTitle ?? ''} ${item.ieltsTopic[0]} ${item.ieltsTopic[1]} ${item.synopsis[0]} ${item.synopsis[1]}`
        .toLowerCase()
        .includes(q);
    });
  }, [category, cefr, search]);

  if (showBank) {
    return (
      <div className="cm" data-cm-theme={theme}>
        <div className="cm-top">
          <button type="button" className="cm-btn" onClick={() => setShowBank(false)}>
            ← {openItem ? openItem.title : t(['Кинозал и Мультфильмы', 'Кинозал және Мультфильмдер'])}
          </button>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button type="button" className="cm-btn" onClick={toggleTheme}>
              {theme === 'light' ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
              {theme === 'light' ? t(['Тёплый вечер', 'Жылы кеш']) : t(['Светлый уют', 'Жарық қағаз'])}
            </button>
            <LangToggle />
          </div>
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
    return (
      <SceneView
        key={openItem.id}
        item={openItem}
        theme={theme}
        onToggleTheme={toggleTheme}
        onBack={() => setOpenItem(null)}
        onOpenBank={() => setShowBank(true)}
        wordBank={wordBank}
        onComplete={(score) => {
          const first = doneMap[openItem.id] === undefined;
          const next = { ...doneMap, [openItem.id]: Math.max(doneMap[openItem.id] ?? 0, score) };
          setDoneMap(next);
          writeDone(next);
          if (first) update((cur) => ({ ...cur, xp: cur.xp + 15 }));
        }}
      />
    );
  }

  const completedTotal = Object.keys(doneMap).length;

  return (
    <div className="cm" data-cm-theme={theme}>
      <div className="cm-top">
        <button type="button" className="cm-btn" onClick={onBack}>
          ← IELTS
        </button>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <button type="button" className="cm-btn" onClick={toggleTheme}>
            {theme === 'light' ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
            {theme === 'light' ? t(['Тёплый вечер', 'Жылы кеш']) : t(['Светлый уют', 'Жарық қағаз'])}
          </button>
          <button type="button" className="cm-btn cm-btn--warm" onClick={() => setShowBank(true)}>
            <BookOpen size={14} aria-hidden="true" />
            {t(['Мой Банк Слов', 'Менің сөз қорым'])} ({wordBank.savedCount})
          </button>
          <LangToggle />
        </div>
      </div>

      <header className="cm-hero">
        <span className="cm-kicker">
          <Film size={15} aria-hidden="true" />
          IELTS CINEMA & CARTOONS · {CINEMA_ITEMS.length} {t(['СЦЕН', 'САХНА'])}
        </span>
        <h1>{t(['Учи английский по мультфильмам, фильмам, дорамам и аниме', 'Мультфильм, фильм, дорама және аниме арқылы ағылшын үйрен'])}</h1>
        <p>
          {t([
            '10 мультфильмов, 20 популярных фильмов, 5 корейских дорам и 2 аниме-фильма. Нажимай на любое слово в субтитрах — получай перевод на казахский и русский, пример, выделяй пастельными маркерами и сохраняй в личный Банк Слов.',
            '10 мультфильм, 20 танымал фильм, 5 корей дорамасы және 2 аниме-фильм. Субтитрдегі кез келген сөзді бас — қазақша және орысша аудармасын, мысалын көр, пастель маркермен белгілеп, жеке Сөздік қорыңа сақта.',
          ])}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <span className="cm-badge">🧸 10 {t(['мультфильмов', 'мультфильм'])}</span>
          <span className="cm-badge">🎬 20 {t(['фильмов', 'фильм'])}</span>
          <span className="cm-badge">🇰🇷 5 {t(['K-дорам', 'K-дорама'])}</span>
          <span className="cm-badge">🌸 2 {t(['аниме', 'аниме'])}</span>
          <span className="cm-badge">🖍️ 5 {t(['пастельных маркеров', 'пастель маркер'])}</span>
          {completedTotal > 0 && (
            <span className="cm-badge cm-badge--done">
              ✓ {t(['Пройдено', 'Өтілді'])}: {completedTotal}/{CINEMA_ITEMS.length}
            </span>
          )}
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
        {filteredItems.map((item) => {
          const hlCount = highlightCountFor(item.id);
          const doneScore = doneMap[item.id];
          return (
            <button
              key={item.id}
              type="button"
              className="cm-card"
              onClick={() => setOpenItem(item)}
            >
              <div className="cm-poster" style={posterVars(item)}>
                <PosterArt item={item} className="cm-poster-img" />
                <div className="cm-poster-scrim" aria-hidden="true" />
                <div className="cm-poster-top">
                  <span className="cm-poster-pill">{item.motif} {t(CAT_BADGE[item.category])}</span>
                  <span className="cm-poster-pill cm-poster-pill--dark">{item.cefr} · {item.accent}</span>
                </div>
                <div className="cm-poster-title-wrap">
                  <h2 className="cm-poster-title" lang="en">{item.title}</h2>
                  <span className="cm-poster-local">{t(item.localTitle)}</span>
                  <div className="cm-poster-meta">
                    <span>{item.originalTitle || `${item.lines.length} реплик`}</span>
                    <span>{item.year}</span>
                  </div>
                </div>
              </div>

              <div className="cm-card-body">
                <p className="cm-card-desc">{t(item.synopsis)}</p>
                <div className="cm-card-foot">
                  <span className="cm-badge">IELTS · {t(item.ieltsTopic)}</span>
                  {hlCount > 0 && <span className="cm-badge">🖍️ {hlCount}</span>}
                  {doneScore !== undefined && (
                    <span className="cm-badge cm-badge--done">✓ {doneScore}/3</span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
