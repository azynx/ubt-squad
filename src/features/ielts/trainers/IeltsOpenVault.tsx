import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Clock,
  ExternalLink, Eye, EyeOff, Film, GraduationCap, Languages, MessageSquare,
  PenLine, Play, RotateCcw, Search, Sparkles, Volume2, XCircle,
} from 'lucide-react';
import { useIeltsLang } from '../i18n';
import { speakText, type SpeakHandle } from '../speech';
import type { Bi } from '../types';
import { TopBar } from '../ui';
import { fetchCourseJson, formatStructuredGrammarText } from '../../courseAcademy/fullCourseLoader';

type VaultSection = 'videos' | 'speaking' | 'grammar' | 'writing' | 'reading' | 'vocab';

interface VideoItem {
  id: string;
  category: string;
  channel: string;
  title: string;
  level: string;
  lang: string;
}

interface SpeakingCard {
  id: string;
  part: number;
  topic: string;
  difficulty: string;
  tags: string[];
  questions: string[];
  bullets: string[];
  followUps: string[];
  tenseFocus: string;
  bandMove: string;
}

interface GrammarItem {
  id: string;
  cefr: string;
  name: string;
  canDo: string;
  why: string;
  rule: string;
  falseRule: string;
  meaning: string;
  form: string;
  errors: Array<{ wrong: string; right: string; why: string }>;
  models: Array<{ surface: string; model: string }>;
}

interface WritingItem {
  id: string;
  taskType: string;
  genre: string;
  difficulty: number;
  tags: string[];
  prompt: string;
  bullets: string[];
  teaches?: string;
  overview: string;
  traps: string[];
  vocab: string[];
  modelAnswer?: string;
}

interface ReadingQuestion {
  no: number;
  type: string;
  instruction: string;
  prompt: string;
  options: string[];
  answers: string[];
  anchors: string[];
  evidence: string;
  explain: string;
}

interface ReadingItem {
  id: string;
  format: string;
  title: string;
  topic: string;
  bandTarget: number;
  wordCount: number;
  paragraphs: Array<{ id: string; text: string }>;
  questions: ReadingQuestion[];
}

interface VocabItem {
  w: string;
  ipa: string;
  pos: string;
  cefr: string;
  topic: string;
  def: string;
  ex: string;
  col: string[];
}

const cache = new Map<string, Promise<unknown>>();
function fetchBank<T>(file: string): Promise<T> {
  if (!cache.has(file)) {
    const p = fetchCourseJson<T>(`ielts-bank/${file}`).catch((err) => {
      cache.delete(file);
      throw err;
    });
    cache.set(file, p);
  }
  return cache.get(file) as Promise<T>;
}

const SECTION_TABS: Array<{ id: VaultSection; icon: React.ReactNode; label: Bi; count: string }> = [
  { id: 'videos', icon: <Film size={15} />, label: ['Видеоуроки', 'Бейнесабақтар'], count: '16' },
  { id: 'speaking', icon: <MessageSquare size={15} />, label: ['Speaking', 'Speaking'], count: '496' },
  { id: 'grammar', icon: <GraduationCap size={15} />, label: ['Грамматика', 'Грамматика'], count: '156' },
  { id: 'writing', icon: <PenLine size={15} />, label: ['Writing', 'Writing'], count: '102' },
  { id: 'reading', icon: <BookOpen size={15} />, label: ['Reading', 'Reading'], count: '44' },
  { id: 'vocab', icon: <Languages size={15} />, label: ['Словарь', 'Сөздік'], count: '4 995' },
];

const normAnswer = (s: string) => s.trim().toLowerCase().replace(/[.,!?;:'"()]+/g, '').replace(/\s+/g, ' ');

export function IeltsOpenVault({ onBack }: { onBack: () => void }) {
  const { t } = useIeltsLang();
  const [tab, setTab] = useState<VaultSection>('videos');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ttsRef = useRef<SpeakHandle | null>(null);

  // Lazy-loaded datasets
  const [videos, setVideos] = useState<VideoItem[] | null>(null);
  const [speaking, setSpeaking] = useState<SpeakingCard[] | null>(null);
  const [grammar, setGrammar] = useState<GrammarItem[] | null>(null);
  const [writing, setWriting] = useState<WritingItem[] | null>(null);
  const [reading, setReading] = useState<ReadingItem[] | null>(null);
  const [vocab, setVocab] = useState<VocabItem[] | null>(null);

  // Video state
  const [videoCat, setVideoCat] = useState<string>('all');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  // Speaking state
  const [spPart, setSpPart] = useState<'all' | 1 | 2 | 3>('all');
  const [spSearch, setSpSearch] = useState('');
  const [spPage, setSpPage] = useState(0);
  const [activeCard, setActiveCard] = useState<SpeakingCard | null>(null);
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Grammar state
  const [grCefr, setGrCefr] = useState<string>('all');
  const [grSearch, setGrSearch] = useState('');
  const [grPage, setGrPage] = useState(0);
  const [activeGrammar, setActiveGrammar] = useState<GrammarItem | null>(null);

  // Writing state
  const [wrType, setWrType] = useState<string>('all');
  const [wrSearch, setWrSearch] = useState('');
  const [wrPage, setWrPage] = useState(0);
  const [activeWriting, setActiveWriting] = useState<WritingItem | null>(null);
  const [draft, setDraft] = useState('');
  const [showModel, setShowModel] = useState(false);

  // Reading state
  const [rdFormat, setRdFormat] = useState<string>('all');
  const [rdSearch, setRdSearch] = useState('');
  const [activeReading, setActiveReading] = useState<ReadingItem | null>(null);
  const [rdAnswers, setRdAnswers] = useState<Record<number, string>>({});
  const [rdChecked, setRdChecked] = useState(false);
  const [highlightPara, setHighlightPara] = useState<string | null>(null);

  // Vocab state
  const [vcCefr, setVcCefr] = useState<string>('all');
  const [vcTopic, setVcTopic] = useState<string>('all');
  const [vcSearch, setVcSearch] = useState('');
  const [vcPage, setVcPage] = useState(0);

  useEffect(() => () => ttsRef.current?.cancel(), []);

  useEffect(() => {
    if (!timerRunning || timerSec <= 0) {
      if (timerSec <= 0 && timerRunning) setTimerRunning(false);
      return;
    }
    const id = window.setTimeout(() => setTimerSec((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [timerRunning, timerSec]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      setError(null);
      if (tab === 'videos' && !videos) {
        setLoading(true);
        try {
          const data = await fetchBank<VideoItem[]>('videos.json');
          if (alive) {
            setVideos(data);
            setActiveVideo(data[0] ?? null);
          }
        } catch (e) {
          if (alive) setError(String(e));
        } finally {
          if (alive) setLoading(false);
        }
      } else if (tab === 'speaking' && !speaking) {
        setLoading(true);
        try {
          const data = await fetchBank<SpeakingCard[]>('speaking_cards.json');
          if (alive) setSpeaking(data);
        } catch (e) {
          if (alive) setError(String(e));
        } finally {
          if (alive) setLoading(false);
        }
      } else if (tab === 'grammar' && !grammar) {
        setLoading(true);
        try {
          const data = await fetchBank<GrammarItem[]>('grammar_lessons.json');
          if (alive) setGrammar(data);
        } catch (e) {
          if (alive) setError(String(e));
        } finally {
          if (alive) setLoading(false);
        }
      } else if (tab === 'writing' && !writing) {
        setLoading(true);
        try {
          const data = await fetchBank<WritingItem[]>('writing_prompts.json');
          if (alive) setWriting(data);
        } catch (e) {
          if (alive) setError(String(e));
        } finally {
          if (alive) setLoading(false);
        }
      } else if (tab === 'reading' && !reading) {
        setLoading(true);
        try {
          const data = await fetchBank<ReadingItem[]>('reading_passages.json');
          if (alive) setReading(data);
        } catch (e) {
          if (alive) setError(String(e));
        } finally {
          if (alive) setLoading(false);
        }
      } else if (tab === 'vocab' && !vocab) {
        setLoading(true);
        try {
          const data = await fetchBank<VocabItem[]>('vocab_bank.json');
          if (alive) setVocab(data);
        } catch (e) {
          if (alive) setError(String(e));
        } finally {
          if (alive) setLoading(false);
        }
      }
    };
    load();
    return () => { alive = false; };
  }, [tab, videos, speaking, grammar, writing, reading, vocab]);

  const say = (text: string) => {
    ttsRef.current?.cancel();
    ttsRef.current = speakText(text, { rate: 0.94 });
  };

  const startTimer = (seconds: number) => {
    setTimerSec(seconds);
    setTimerRunning(true);
  };

  // Filtered lists
  const filteredVideos = useMemo(() => {
    if (!videos) return [];
    return videoCat === 'all' ? videos : videos.filter((v) => v.category === videoCat);
  }, [videos, videoCat]);

  const filteredSpeaking = useMemo(() => {
    if (!speaking) return [];
    const q = spSearch.trim().toLowerCase();
    return speaking.filter((c) => {
      if (spPart !== 'all' && c.part !== spPart) return false;
      if (!q) return true;
      return `${c.topic} ${c.tags.join(' ')} ${c.questions.join(' ')}`.toLowerCase().includes(q);
    });
  }, [speaking, spPart, spSearch]);

  const filteredGrammar = useMemo(() => {
    if (!grammar) return [];
    const q = grSearch.trim().toLowerCase();
    return grammar.filter((g) => {
      if (grCefr !== 'all' && g.cefr !== grCefr) return false;
      if (!q) return true;
      return `${g.name} ${g.rule} ${g.canDo}`.toLowerCase().includes(q);
    });
  }, [grammar, grCefr, grSearch]);

  const filteredWriting = useMemo(() => {
    if (!writing) return [];
    const q = wrSearch.trim().toLowerCase();
    return writing.filter((w) => {
      if (wrType !== 'all' && w.taskType !== wrType) return false;
      if (!q) return true;
      return `${w.prompt} ${w.genre} ${w.tags.join(' ')}`.toLowerCase().includes(q);
    });
  }, [writing, wrType, wrSearch]);

  const filteredReading = useMemo(() => {
    if (!reading) return [];
    const q = rdSearch.trim().toLowerCase();
    return reading.filter((r) => {
      if (rdFormat !== 'all' && r.format !== rdFormat) return false;
      if (!q) return true;
      return `${r.title} ${r.topic}`.toLowerCase().includes(q);
    });
  }, [reading, rdFormat, rdSearch]);

  const vocabTopics = useMemo(() => {
    if (!vocab) return [];
    return Array.from(new Set(vocab.map((v) => v.topic).filter(Boolean))).sort().slice(0, 28);
  }, [vocab]);

  const filteredVocab = useMemo(() => {
    if (!vocab) return [];
    const q = vcSearch.trim().toLowerCase();
    return vocab.filter((v) => {
      if (vcCefr !== 'all' && v.cefr !== vcCefr) return false;
      if (vcTopic !== 'all' && v.topic !== vcTopic) return false;
      if (!q) return true;
      return `${v.w} ${v.def} ${v.topic} ${v.col.join(' ')}`.toLowerCase().includes(q);
    });
  }, [vocab, vcCefr, vcTopic, vcSearch]);

  const wordCount = useMemo(() => {
    const trimmed = draft.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [draft]);

  const openReading = (item: ReadingItem) => {
    setActiveReading(item);
    setRdAnswers({});
    setRdChecked(false);
    setHighlightPara(null);
  };

  const isReadingCorrect = (q: ReadingQuestion): boolean => {
    const user = normAnswer(rdAnswers[q.no] ?? '');
    if (!user) return false;
    return q.answers.some((ans) => {
      const a = normAnswer(ans);
      return a === user || (a.length <= 2 && user.startsWith(`${a} `));
    });
  };

  const readingScore = useMemo(() => {
    if (!activeReading || !rdChecked) return null;
    const total = activeReading.questions.length;
    const right = activeReading.questions.filter((q) => isReadingCorrect(q)).length;
    return { right, total };
  }, [activeReading, rdChecked, rdAnswers]);

  const PAGE_SIZE = 24;
  const VOCAB_PAGE = 30;

  return (
    <div className="il-view">
      <TopBar
        onBack={onBack}
        label={t(['Открытая библиотека IELTS · 5 800+ материалов', 'IELTS ашық кітапханасы · 5 800+ материал'])}
      />

      {/* Hero Header */}
      <section className="il-paper il-stack" data-tone="blue">
        <div className="il-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="il-stack" style={{ gap: 4 }}>
            <span className="il-chip il-chip--ok">
              <Sparkles size={13} aria-hidden="true" /> OPEN LIBRARY · 100% FREE
            </span>
            <h1 className="il-card-title" style={{ margin: 0 }}>
              {t(['Полный банк IELTS: видеоуроки, 496 карточек Speaking, 156 тем грамматики и 4 995 слов', 'Толық IELTS банкі: бейнесабақтар, 496 Speaking карточкасы, 156 грамматика сабағы және 4 995 сөз'])}
            </h1>
            <p className="il-muted" style={{ margin: 0 }}>
              {t([
                'Лицензионный открытый корпус BandReady (CC0-1.0 / MIT) + 16 проверенных видео-мастер-классов от IELTS Advantage, E2 IELTS, Fastrack IELTS и English with Lucy.',
                'Ашық лицензиялы BandReady корпусы (CC0-1.0 / MIT) + IELTS Advantage, E2 IELTS, Fastrack IELTS және English with Lucy тексерілген 16 бейнесабағы.',
              ])}
            </p>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="il-seg" role="tablist" style={{ flexWrap: 'wrap' }}>
          {SECTION_TABS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-pressed={tab === s.id}
              onClick={() => {
                setTab(s.id);
                setActiveCard(null);
                setActiveGrammar(null);
                setActiveWriting(null);
                setActiveReading(null);
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {s.icon}
              <span>{t(s.label)}</span>
              <span className="il-chip il-chip--paper" style={{ fontSize: 11, padding: '1px 6px' }}>{s.count}</span>
            </button>
          ))}
        </div>
      </section>

      {loading && (
        <div className="il-sheet" style={{ textAlign: 'center', padding: 32 }}>
          <p className="il-muted">{t(['Загружаем библиотеку…', 'Кітапхана жүктелуде…'])}</p>
        </div>
      )}

      {error && (
        <div className="il-sheet" style={{ padding: 20 }}>
          <p style={{ color: 'var(--b-red-fg, #b91c1c)', margin: 0 }}>{error}</p>
        </div>
      )}

      {/* ==================== TAB 1: VIDEO MASTERCLASSES (16) ==================== */}
      {!loading && tab === 'videos' && videos && (
        <section className="il-stack--lg">
          <div className="il-seg" style={{ flexWrap: 'wrap' }}>
            {(['all', 'writing', 'speaking', 'reading', 'listening', 'grammar'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={videoCat === cat}
                onClick={() => setVideoCat(cat)}
              >
                {cat === 'all' ? t(['Все (16)', 'Бәрі (16)']) : cat.toUpperCase()}
              </button>
            ))}
          </div>

          {activeVideo && (
            <div className="il-sheet il-stack" style={{ padding: 16 }}>
              <div className="il-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                <div className="il-row" style={{ gap: 8, flexWrap: 'wrap' }}>
                  <span className="il-chip il-chip--ok">{activeVideo.category.toUpperCase()}</span>
                  <span className="il-chip il-chip--paper">{activeVideo.level}</span>
                  <span className="il-chip">{activeVideo.channel}</span>
                </div>
                <a
                  href={`https://www.youtube.com/watch?v=${activeVideo.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="il-link"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13 }}
                >
                  YouTube <ExternalLink size={13} />
                </a>
              </div>
              <h2 className="il-h3" style={{ margin: 0 }} lang="en">{activeVideo.title}</h2>
              <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 12, overflow: 'hidden', background: '#0f172a' }}>
                <iframe
                  key={activeVideo.id}
                  src={`https://www.youtube-nocookie.com/embed/${activeVideo.id}?rel=0`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
            {filteredVideos.map((v) => {
              const isCurrent = activeVideo?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setActiveVideo(v)}
                  className="il-sheet"
                  style={{
                    textAlign: 'left',
                    padding: 12,
                    cursor: 'pointer',
                    display: 'grid',
                    gap: 8,
                    border: isCurrent ? '2px solid var(--b-blue, #2563eb)' : undefined,
                  }}
                >
                  <div style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: 8, overflow: 'hidden', background: '#1e293b' }}>
                    <img
                      src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
                      alt={v.title}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 8,
                        right: 8,
                        background: 'rgba(15,23,42,0.86)',
                        color: '#fff',
                        padding: '3px 8px',
                        borderRadius: 999,
                        fontSize: 11,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Play size={11} /> {v.level}
                    </span>
                  </div>
                  <div className="il-row" style={{ gap: 6, flexWrap: 'wrap' }}>
                    <span className="il-chip il-chip--paper" style={{ fontSize: 11 }}>{v.category.toUpperCase()}</span>
                    <span className="il-muted" style={{ fontSize: 12 }}>{v.channel}</span>
                  </div>
                  <strong style={{ fontSize: 14, lineHeight: 1.35 }} lang="en">{v.title}</strong>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== TAB 2: SPEAKING CUE CARDS (496) ==================== */}
      {!loading && tab === 'speaking' && speaking && (
        <section className="il-stack--lg">
          {activeCard ? (
            <div className="il-paper il-stack--lg" data-tone="yellow">
              <div className="il-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="b-btn b-btn--sm b-btn--ghost" onClick={() => { setActiveCard(null); setTimerRunning(false); }}>
                  <ChevronLeft size={15} /> {t(['Все 496 карточек', 'Барлық 496 карточка'])}
                </button>
                <div className="il-row" style={{ gap: 6 }}>
                  <span className="il-chip il-chip--ok">PART {activeCard.part}</span>
                  <span className="il-chip il-chip--paper">{activeCard.difficulty}</span>
                </div>
              </div>

              <h2 className="il-h2" style={{ margin: 0 }} lang="en">{activeCard.topic}</h2>

              {/* Prep / Speak Countdown Timer */}
              <div className="il-sheet il-between" style={{ padding: '10px 14px', flexWrap: 'wrap', gap: 10 }}>
                <div className="il-row" style={{ gap: 8 }}>
                  <Clock size={18} />
                  <strong style={{ fontSize: 20, fontVariantNumeric: 'tabular-nums' }}>
                    {String(Math.floor(timerSec / 60)).padStart(2, '0')}:{String(timerSec % 60).padStart(2, '0')}
                  </strong>
                </div>
                <div className="il-row" style={{ gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="b-btn b-btn--sm" onClick={() => startTimer(60)}>
                    {t(['Подготовка 1 мин', 'Дайындық 1 мин'])}
                  </button>
                  <button type="button" className="b-btn b-btn--sm b-btn--pink" onClick={() => startTimer(120)}>
                    {t(['Ответ 2 мин', 'Жауап 2 мин'])}
                  </button>
                  <button type="button" className="b-btn b-btn--sm b-btn--ghost" onClick={() => { setTimerRunning(false); setTimerSec(0); }}>
                    <RotateCcw size={14} />
                  </button>
                </div>
              </div>

              {/* Questions / Cue Card */}
              <div className="il-sheet il-stack" style={{ padding: 16 }}>
                <div className="il-between">
                  <strong>{activeCard.part === 2 ? 'Cue Card Prompt' : 'Examiner Questions'}</strong>
                  <button
                    type="button"
                    className="b-btn b-btn--sm b-btn--ghost"
                    onClick={() => say(`${activeCard.questions.join('. ')} ${activeCard.bullets.join('. ')}`)}
                  >
                    <Volume2 size={14} /> {t(['Озвучить', 'Тыңдау'])}
                  </button>
                </div>
                {activeCard.questions.map((q, i) => (
                  <p key={i} style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }} lang="en">
                    {activeCard.part !== 2 ? `${i + 1}. ` : ''}{q}
                  </p>
                ))}
                {activeCard.bullets.length > 0 && (
                  <ul style={{ margin: '6px 0 0 18px', display: 'grid', gap: 6 }}>
                    {activeCard.bullets.map((b, i) => (
                      <li key={i} lang="en" style={{ fontSize: 15 }}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>

              {activeCard.followUps.length > 0 && (
                <div className="il-sheet il-stack" style={{ padding: 14 }}>
                  <strong style={{ fontSize: 13 }}>{t(['Дополнительные вопросы экзаменатора (Rounding-off):', 'Емтихан алушының қосымша сұрақтары:'])}</strong>
                  {activeCard.followUps.map((f, i) => (
                    <p key={i} style={{ margin: 0, fontSize: 14 }} lang="en">• {f}</p>
                  ))}
                </div>
              )}

              {(activeCard.bandMove || activeCard.tenseFocus) && (
                <div className="il-sheet il-stack" style={{ padding: 14, borderLeft: '4px solid var(--b-green, #16a34a)' }}>
                  <strong style={{ fontSize: 13 }}>⚡ Band 8+ Strategy</strong>
                  {activeCard.tenseFocus && <p style={{ margin: 0, fontSize: 14 }} lang="en"><strong>Tense Focus:</strong> {activeCard.tenseFocus}</p>}
                  {activeCard.bandMove && <p style={{ margin: 0, fontSize: 14 }} lang="en"><strong>Examiner Move:</strong> {activeCard.bandMove}</p>}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="il-between" style={{ flexWrap: 'wrap', gap: 10 }}>
                <div className="il-seg">
                  {(['all', 1, 2, 3] as const).map((p) => (
                    <button key={String(p)} type="button" aria-pressed={spPart === p} onClick={() => { setSpPart(p); setSpPage(0); }}>
                      {p === 'all' ? t(['Все (496)', 'Бәрі (496)']) : `Part ${p}`}
                    </button>
                  ))}
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--b-paper, #fff)', color: 'var(--b-on-paper, #111)', border: '1.5px solid var(--b-outline, #cbd5e1)', borderRadius: 10, padding: '6px 12px', minWidth: 220 }}>
                  <Search size={15} />
                  <input
                    value={spSearch}
                    onChange={(e) => { setSpSearch(e.target.value); setSpPage(0); }}
                    placeholder={t(['Поиск темы (travel, tech, food)…', 'Тақырып іздеу (travel, tech)…'])}
                    style={{ border: 0, outline: 0, background: 'transparent', color: 'var(--b-on-paper, #111)', width: '100%', fontSize: 14 }}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
                {filteredSpeaking.slice(spPage * PAGE_SIZE, (spPage + 1) * PAGE_SIZE).map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    className="il-sheet"
                    onClick={() => { setActiveCard(card); setTimerSec(card.part === 2 ? 60 : 0); setTimerRunning(false); }}
                    style={{ textAlign: 'left', padding: 14, cursor: 'pointer', display: 'grid', gap: 8 }}
                  >
                    <div className="il-between">
                      <span className="il-chip il-chip--tone" data-tone={card.part === 2 ? 'pink' : card.part === 3 ? 'blue' : 'yellow'}>
                        Part {card.part}
                      </span>
                      <span className="il-muted" style={{ fontSize: 12 }}>{card.questions.length} Q</span>
                    </div>
                    <strong style={{ fontSize: 15, lineHeight: 1.35 }} lang="en">{card.topic}</strong>
                    {card.questions[0] && (
                      <p className="il-muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.4 }} lang="en">
                        {card.questions[0].slice(0, 95)}{card.questions[0].length > 95 ? '…' : ''}
                      </p>
                    )}
                  </button>
                ))}
              </div>

              {filteredSpeaking.length > PAGE_SIZE && (
                <div className="il-between">
                  <button type="button" className="b-btn b-btn--sm b-btn--ghost" disabled={spPage === 0} onClick={() => setSpPage((p) => p - 1)}>
                    <ChevronLeft size={15} /> {t(['Назад', 'Артқа'])}
                  </button>
                  <span className="il-muted">
                    {spPage + 1} / {Math.ceil(filteredSpeaking.length / PAGE_SIZE)} ({filteredSpeaking.length})
                  </span>
                  <button
                    type="button"
                    className="b-btn b-btn--sm b-btn--ghost"
                    disabled={(spPage + 1) * PAGE_SIZE >= filteredSpeaking.length}
                    onClick={() => setSpPage((p) => p + 1)}
                  >
                    {t(['Вперёд', 'Келесі'])} <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* ==================== TAB 3: GRAMMAR CLINIC (156) ==================== */}
      {!loading && tab === 'grammar' && grammar && (
        <section className="il-stack--lg">
          {activeGrammar ? (
            <div className="il-paper il-stack--lg" data-tone="green">
              <div className="il-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="b-btn b-btn--sm b-btn--ghost" onClick={() => setActiveGrammar(null)}>
                  <ChevronLeft size={15} /> {t(['Все 156 уроков грамматики', 'Барлық 156 грамматика сабағы'])}
                </button>
                <span className="il-chip il-chip--ok">CEFR {activeGrammar.cefr}</span>
              </div>

              <h2 className="il-h2" style={{ margin: 0 }} lang="en">{activeGrammar.name}</h2>
              {activeGrammar.canDo && <p className="il-muted" style={{ margin: 0, fontSize: 15 }} lang="en">{activeGrammar.canDo}</p>}

              {activeGrammar.rule && (
                <div className="il-sheet" style={{ padding: 14, borderLeft: '4px solid var(--b-blue, #2563eb)' }}>
                  <strong style={{ fontSize: 12, textTransform: 'uppercase' }}>Core Rule</strong>
                  <p style={{ margin: '6px 0 0', fontSize: 16, fontWeight: 600 }} lang="en">{activeGrammar.rule}</p>
                </div>
              )}

              {activeGrammar.falseRule && (
                <div className="il-sheet" style={{ padding: 14, borderLeft: '4px solid var(--b-orange, #ea580c)' }}>
                  <strong style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <AlertTriangle size={14} /> Common Myth to Avoid
                  </strong>
                  <p style={{ margin: '6px 0 0', fontSize: 14 }} lang="en">{activeGrammar.falseRule}</p>
                </div>
              )}

              <div className="il-sheet il-stack" style={{ padding: 16 }}>
                {activeGrammar.meaning && (
                  <div>
                    <strong>Meaning & Usage</strong>
                    <p style={{ margin: '6px 0 0', lineHeight: 1.6 }} lang="en">{activeGrammar.meaning}</p>
                  </div>
                )}
                {activeGrammar.form && (
                  <div>
                    <strong>Structure & Form</strong>
                    <p style={{ margin: '6px 0 0', lineHeight: 1.6, whiteSpace: 'pre-line' }} lang="en">
                      {formatStructuredGrammarText(activeGrammar.form).replace(/\*\*/g, '')}
                    </p>
                  </div>
                )}
              </div>

              {activeGrammar.errors.length > 0 && (
                <div className="il-sheet il-stack" style={{ padding: 16 }}>
                  <strong>{t(['Разбор частых ошибок (Wrong ✗ → Right ✓)', 'Жиі қателерді түзету (Wrong ✗ → Right ✓)'])}</strong>
                  {activeGrammar.errors.map((e, i) => (
                    <div key={i} style={{ padding: 12, borderRadius: 10, background: 'var(--b-ink-3, rgba(255,255,255,0.06))', border: '1px solid var(--b-line-strong)', display: 'grid', gap: 5 }}>
                      <div style={{ color: '#f87171', fontSize: 14, fontWeight: 600 }} lang="en">✗ {e.wrong}</div>
                      <div style={{ color: '#4ade80', fontWeight: 700, fontSize: 14.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }} lang="en">
                        <span>✓ {e.right}</span>
                        <button type="button" className="il-icon-btn" onClick={() => say(e.right)} aria-label="Listen">
                          <Volume2 size={14} />
                        </button>
                      </div>
                      {e.why && <div className="il-muted" style={{ fontSize: 13 }} lang="en">{e.why}</div>}
                    </div>
                  ))}
                </div>
              )}

              {activeGrammar.models.length > 0 && (
                <div className="il-sheet il-stack" style={{ padding: 16 }}>
                  <strong>IELTS Band 8+ Payoff Models</strong>
                  {activeGrammar.models.map((m, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                      <div>
                        <span className="il-chip il-chip--paper" style={{ fontSize: 11 }}>{m.surface.replace(/_/g, ' ').toUpperCase()}</span>
                        <p style={{ margin: '6px 0 0', fontSize: 14, lineHeight: 1.5 }} lang="en">«{m.model}»</p>
                      </div>
                      <button type="button" className="il-icon-btn" onClick={() => say(m.model)} aria-label="Listen">
                        <Volume2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="il-between" style={{ flexWrap: 'wrap', gap: 10 }}>
                <div className="il-seg">
                  {(['all', 'A1', 'A2', 'B1', 'B2', 'C1'] as const).map((lvl) => (
                    <button key={lvl} type="button" aria-pressed={grCefr === lvl} onClick={() => { setGrCefr(lvl); setGrPage(0); }}>
                      {lvl === 'all' ? t(['Все (156)', 'Бәрі (156)']) : lvl}
                    </button>
                  ))}
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--b-paper, #fff)', color: 'var(--b-on-paper, #111)', border: '1.5px solid var(--b-outline, #cbd5e1)', borderRadius: 10, padding: '6px 12px', minWidth: 220 }}>
                  <Search size={15} />
                  <input
                    value={grSearch}
                    onChange={(e) => { setGrSearch(e.target.value); setGrPage(0); }}
                    placeholder={t(['Поиск правила (passive, inversion)…', 'Ереже іздеу (passive, modal)…'])}
                    style={{ border: 0, outline: 0, background: 'transparent', color: 'var(--b-on-paper, #111)', width: '100%', fontSize: 14 }}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 12 }}>
                {filteredGrammar.slice(grPage * PAGE_SIZE, (grPage + 1) * PAGE_SIZE).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className="il-sheet"
                    onClick={() => setActiveGrammar(g)}
                    style={{ textAlign: 'left', padding: 14, cursor: 'pointer', display: 'grid', gap: 8 }}
                  >
                    <div className="il-between">
                      <span className="il-chip il-chip--ok">{g.cefr}</span>
                      <span className="il-muted" style={{ fontSize: 12 }}>{g.errors.length} fixes</span>
                    </div>
                    <strong style={{ fontSize: 15, lineHeight: 1.35 }} lang="en">{g.name}</strong>
                    {g.rule && (
                      <p className="il-muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.4 }} lang="en">
                        {g.rule.slice(0, 105)}{g.rule.length > 105 ? '…' : ''}
                      </p>
                    )}
                  </button>
                ))}
              </div>

              {filteredGrammar.length > PAGE_SIZE && (
                <div className="il-between">
                  <button type="button" className="b-btn b-btn--sm b-btn--ghost" disabled={grPage === 0} onClick={() => setGrPage((p) => p - 1)}>
                    <ChevronLeft size={15} /> {t(['Назад', 'Артқа'])}
                  </button>
                  <span className="il-muted">
                    {grPage + 1} / {Math.ceil(filteredGrammar.length / PAGE_SIZE)} ({filteredGrammar.length})
                  </span>
                  <button
                    type="button"
                    className="b-btn b-btn--sm b-btn--ghost"
                    disabled={(grPage + 1) * PAGE_SIZE >= filteredGrammar.length}
                    onClick={() => setGrPage((p) => p + 1)}
                  >
                    {t(['Вперёд', 'Келесі'])} <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* ==================== TAB 4: WRITING PROMPTS (102) ==================== */}
      {!loading && tab === 'writing' && writing && (
        <section className="il-stack--lg">
          {activeWriting ? (
            <div className="il-paper il-stack--lg" data-tone="pink">
              <div className="il-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="b-btn b-btn--sm b-btn--ghost" onClick={() => { setActiveWriting(null); setDraft(''); setShowModel(false); }}>
                  <ChevronLeft size={15} /> {t(['Все 102 задания Writing', 'Барлық 102 Writing тапсырмасы'])}
                </button>
                <div className="il-row" style={{ gap: 6 }}>
                  <span className="il-chip il-chip--ok">{activeWriting.taskType.toUpperCase()}</span>
                  {activeWriting.genre && <span className="il-chip il-chip--paper">{activeWriting.genre}</span>}
                </div>
              </div>

              <div className="il-sheet il-stack" style={{ padding: 16 }}>
                <strong>Official Prompt</strong>
                <p style={{ margin: 0, whiteSpace: 'pre-line', lineHeight: 1.6, fontSize: 15 }} lang="en">{activeWriting.prompt}</p>
                {activeWriting.bullets.length > 0 && (
                  <ul style={{ margin: '4px 0 0 18px', display: 'grid', gap: 4 }}>
                    {activeWriting.bullets.map((b, i) => <li key={i} lang="en">{b}</li>)}
                  </ul>
                )}
              </div>

              <div className="il-sheet il-stack" style={{ padding: 14, borderLeft: '4px solid var(--b-blue, #2563eb)' }}>
                <strong>⚡ Band 8+ Blueprint</strong>
                {activeWriting.teaches && <p style={{ margin: 0, fontSize: 14 }} lang="en">{activeWriting.teaches}</p>}
                {activeWriting.overview && <p style={{ margin: 0, fontSize: 14 }} lang="en"><strong>Move:</strong> {activeWriting.overview}</p>}
                {activeWriting.traps.length > 0 && (
                  <div style={{ display: 'grid', gap: 4, marginTop: 4 }}>
                    <strong style={{ fontSize: 13 }}>⚠️ Examiner Traps:</strong>
                    {activeWriting.traps.map((tr, i) => (
                      <p key={i} className="il-muted" style={{ margin: 0, fontSize: 13 }} lang="en">• {tr}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Writing Scratchpad + Live Word Count */}
              <div className="il-sheet il-stack" style={{ padding: 14 }}>
                <div className="il-between">
                  <strong>{t(['Твой черновик', 'Сенің нұсқаң'])}</strong>
                  <span
                    className={`il-chip ${wordCount >= (activeWriting.taskType === 'task2' ? 250 : 150) ? 'il-chip--ok' : 'il-chip--paper'}`}
                  >
                    {wordCount} / {activeWriting.taskType === 'task2' ? 250 : 150} words
                  </span>
                </div>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={8}
                  placeholder={t(['Пиши эссе или отчёт здесь…', 'Эссе немесе есепті осында жаз…'])}
                  style={{ width: '100%', padding: 12, borderRadius: 10, border: '1.5px solid var(--b-line-strong, #475569)', background: 'var(--b-ink-3, #0f172a)', color: 'var(--b-text, #f8fafc)', fontSize: 15, lineHeight: 1.6, resize: 'vertical' }}
                />
              </div>

              {activeWriting.modelAnswer && (
                <div className="il-sheet il-stack" style={{ padding: 14 }}>
                  <div className="il-between">
                    <strong>Band 8–9 Model Answer</strong>
                    <button type="button" className="b-btn b-btn--sm b-btn--ghost" onClick={() => setShowModel((s) => !s)}>
                      {showModel ? <EyeOff size={14} /> : <Eye size={14} />}
                      {showModel ? t(['Скрыть образец', 'Үлгіні жасыру']) : t(['Показать образец Band 8–9', 'Band 8–9 үлгісін көру'])}
                    </button>
                  </div>
                  {showModel && (
                    <p style={{ margin: 0, whiteSpace: 'pre-line', lineHeight: 1.65, fontSize: 14 }} lang="en">
                      {activeWriting.modelAnswer}
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="il-between" style={{ flexWrap: 'wrap', gap: 10 }}>
                <div className="il-seg">
                  {[
                    { id: 'all', label: t(['Все (102)', 'Бәрі (102)']) },
                    { id: 'task2', label: 'Task 2 Essay' },
                    { id: 'ac_task1', label: 'Academic Task 1' },
                    { id: 'gt_task1', label: 'General Letter' },
                  ].map((item) => (
                    <button key={item.id} type="button" aria-pressed={wrType === item.id} onClick={() => { setWrType(item.id); setWrPage(0); }}>
                      {item.label}
                    </button>
                  ))}
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--b-paper, #fff)', color: 'var(--b-on-paper, #111)', border: '1.5px solid var(--b-outline, #cbd5e1)', borderRadius: 10, padding: '6px 12px', minWidth: 220 }}>
                  <Search size={15} />
                  <input
                    value={wrSearch}
                    onChange={(e) => { setWrSearch(e.target.value); setWrPage(0); }}
                    placeholder={t(['Поиск темы (education, chart)…', 'Тақырып іздеу…'])}
                    style={{ border: 0, outline: 0, background: 'transparent', color: 'var(--b-on-paper, #111)', width: '100%', fontSize: 14 }}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                {filteredWriting.slice(wrPage * PAGE_SIZE, (wrPage + 1) * PAGE_SIZE).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    className="il-sheet"
                    onClick={() => { setActiveWriting(w); setDraft(''); setShowModel(false); }}
                    style={{ textAlign: 'left', padding: 14, cursor: 'pointer', display: 'grid', gap: 8 }}
                  >
                    <div className="il-between">
                      <span className="il-chip il-chip--tone" data-tone={w.taskType === 'task2' ? 'pink' : w.taskType === 'ac_task1' ? 'blue' : 'green'}>
                        {w.taskType.toUpperCase()}
                      </span>
                      <span className="il-muted" style={{ fontSize: 12 }}>{w.genre}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45, fontWeight: 500 }} lang="en">
                      {w.prompt.slice(0, 130)}{w.prompt.length > 130 ? '…' : ''}
                    </p>
                  </button>
                ))}
              </div>

              {filteredWriting.length > PAGE_SIZE && (
                <div className="il-between">
                  <button type="button" className="b-btn b-btn--sm b-btn--ghost" disabled={wrPage === 0} onClick={() => setWrPage((p) => p - 1)}>
                    <ChevronLeft size={15} /> {t(['Назад', 'Артқа'])}
                  </button>
                  <span className="il-muted">
                    {wrPage + 1} / {Math.ceil(filteredWriting.length / PAGE_SIZE)} ({filteredWriting.length})
                  </span>
                  <button
                    type="button"
                    className="b-btn b-btn--sm b-btn--ghost"
                    disabled={(wrPage + 1) * PAGE_SIZE >= filteredWriting.length}
                    onClick={() => setWrPage((p) => p + 1)}
                  >
                    {t(['Вперёд', 'Келесі'])} <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* ==================== TAB 5: READING PASSAGES (44) ==================== */}
      {!loading && tab === 'reading' && reading && (
        <section className="il-stack--lg">
          {activeReading ? (
            <div className="il-stack--lg">
              <div className="il-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="b-btn b-btn--sm b-btn--ghost" onClick={() => setActiveReading(null)}>
                  <ChevronLeft size={15} /> {t(['Все 44 текста Reading', 'Барлық 44 Reading мәтіні'])}
                </button>
                <div className="il-row" style={{ gap: 6 }}>
                  <span className="il-chip il-chip--ok">{activeReading.format.toUpperCase()}</span>
                  <span className="il-chip il-chip--paper">Band {activeReading.bandTarget}</span>
                  <span className="il-chip">{activeReading.wordCount} words</span>
                </div>
              </div>

              <div className="il-grid-2" style={{ alignItems: 'start' }}>
                {/* Passage Column */}
                <article className="il-sheet il-stack" style={{ padding: 18, maxHeight: '72vh', overflowY: 'auto' }}>
                  <h2 className="il-h3" style={{ margin: 0 }} lang="en">{activeReading.title}</h2>
                  {activeReading.paragraphs.map((p) => (
                    <div
                      key={p.id}
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        background: highlightPara === p.id ? 'rgba(250, 204, 21, 0.25)' : 'transparent',
                        transition: 'background 0.2s',
                      }}
                    >
                      <strong style={{ marginRight: 8, color: 'var(--b-blue, #2563eb)' }}>[{p.id}]</strong>
                      <span style={{ lineHeight: 1.65, fontSize: 15 }} lang="en">{p.text}</span>
                    </div>
                  ))}
                </article>

                {/* Questions Column */}
                <div className="il-sheet il-stack" style={{ padding: 18 }}>
                  <div className="il-between">
                    <strong>{t([`Вопросы (${activeReading.questions.length})`, `Сұрақтар (${activeReading.questions.length})`])}</strong>
                    {readingScore && (
                      <span className="il-chip il-chip--ok">
                        {readingScore.right} / {readingScore.total}
                      </span>
                    )}
                  </div>

                  {activeReading.questions.map((q) => {
                    const isTfng = q.type.includes('true_false');
                    const isYnng = q.type.includes('yes_no');
                    const quickChoices = isTfng
                      ? ['TRUE', 'FALSE', 'NOT GIVEN']
                      : isYnng
                        ? ['YES', 'NO', 'NOT GIVEN']
                        : q.options.length > 0 && q.options.length <= 6
                          ? q.options
                          : null;
                    const correct = rdChecked ? isReadingCorrect(q) : false;

                    return (
                      <div key={q.no} style={{ padding: 12, borderRadius: 10, border: '1px solid var(--b-edge, #e2e8f0)', display: 'grid', gap: 8 }}>
                        <div style={{ fontSize: 14, lineHeight: 1.45 }} lang="en">
                          <strong>Q{q.no}.</strong> {q.prompt}
                        </div>
                        {q.instruction && <div className="il-muted" style={{ fontSize: 12 }} lang="en">{q.instruction}</div>}

                        {quickChoices ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {quickChoices.map((ch) => {
                              const val = ch.includes(':') ? ch.split(':')[0].trim() : ch;
                              const picked = (rdAnswers[q.no] ?? '') === val;
                              return (
                                <button
                                  key={ch}
                                  type="button"
                                  disabled={rdChecked}
                                  onClick={() => setRdAnswers((prev) => ({ ...prev, [q.no]: val }))}
                                  className={`b-btn b-btn--sm ${picked ? '' : 'b-btn--ghost'}`}
                                  style={{ fontSize: 12, textAlign: 'left' }}
                                >
                                  {ch}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <input
                            type="text"
                            disabled={rdChecked}
                            value={rdAnswers[q.no] ?? ''}
                            onChange={(e) => setRdAnswers((prev) => ({ ...prev, [q.no]: e.target.value }))}
                            placeholder={t(['Введи ответ из текста…', 'Мәтіннен жауап енгіз…'])}
                            style={{ padding: '8px 10px', borderRadius: 8, border: '1.5px solid var(--b-line-strong, #475569)', background: 'var(--b-ink-3, #0f172a)', color: 'var(--b-text, #f8fafc)', fontSize: 14 }}
                          />
                        )}

                        {rdChecked && (
                          <div style={{ fontSize: 13, display: 'grid', gap: 4, paddingTop: 4, borderTop: '1px dashed var(--b-line-strong, #475569)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: correct ? '#4ade80' : '#f87171', fontWeight: 700 }}>
                              {correct ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                              <span>Answer: {q.answers.join(' / ')}</span>
                              {q.anchors[0] && (
                                <button
                                  type="button"
                                  className="il-link"
                                  style={{ fontSize: 12, marginLeft: 'auto', color: 'var(--b-yellow, #facc15)' }}
                                  onClick={() => setHighlightPara(q.anchors[0])}
                                >
                                  ¶ {q.anchors.join(', ')}
                                </button>
                              )}
                            </div>
                            {q.evidence && <div style={{ fontStyle: 'italic', color: 'var(--b-text-2, #cbd5e1)' }} lang="en">«{q.evidence}»</div>}
                            {q.explain && <div className="il-muted" lang="en">{q.explain}</div>}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div className="il-btn-row">
                    {!rdChecked ? (
                      <button type="button" className="b-btn" onClick={() => setRdChecked(true)}>
                        {t(['Проверить ответы и показать доказательства', 'Жауаптарды тексеру және дәлелдерді көру'])}
                      </button>
                    ) : (
                      <button type="button" className="b-btn b-btn--ghost" onClick={() => { setRdAnswers({}); setRdChecked(false); setHighlightPara(null); }}>
                        <RotateCcw size={15} /> {t(['Пройти заново', 'Қайта өту'])}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="il-between" style={{ flexWrap: 'wrap', gap: 10 }}>
                <div className="il-seg">
                  {[
                    { id: 'all', label: t(['Все (44)', 'Бәрі (44)']) },
                    { id: 'academic', label: 'Academic' },
                    { id: 'gt', label: 'General Training' },
                  ].map((item) => (
                    <button key={item.id} type="button" aria-pressed={rdFormat === item.id} onClick={() => setRdFormat(item.id)}>
                      {item.label}
                    </button>
                  ))}
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--b-paper, #fff)', color: 'var(--b-on-paper, #111)', border: '1.5px solid var(--b-outline, #cbd5e1)', borderRadius: 10, padding: '6px 12px', minWidth: 220 }}>
                  <Search size={15} />
                  <input
                    value={rdSearch}
                    onChange={(e) => setRdSearch(e.target.value)}
                    placeholder={t(['Поиск текста…', 'Мәтін іздеу…'])}
                    style={{ border: 0, outline: 0, background: 'transparent', color: 'var(--b-on-paper, #111)', width: '100%', fontSize: 14 }}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 12 }}>
                {filteredReading.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className="il-sheet"
                    onClick={() => openReading(r)}
                    style={{ textAlign: 'left', padding: 14, cursor: 'pointer', display: 'grid', gap: 8 }}
                  >
                    <div className="il-between">
                      <span className="il-chip il-chip--tone" data-tone={r.format === 'academic' ? 'orange' : 'green'}>
                        {r.format.toUpperCase()}
                      </span>
                      <span className="il-muted" style={{ fontSize: 12 }}>Band {r.bandTarget} · {r.questions.length} Q</span>
                    </div>
                    <strong style={{ fontSize: 15, lineHeight: 1.35 }} lang="en">{r.title}</strong>
                    <span className="il-muted" style={{ fontSize: 12 }}>{r.wordCount} words · {r.paragraphs.length} paragraphs</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* ==================== TAB 6: IELTS VOCABULARY (4,995) ==================== */}
      {!loading && tab === 'vocab' && vocab && (
        <section className="il-stack--lg">
          <div className="il-between" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div className="il-seg" style={{ flexWrap: 'wrap' }}>
              {(['all', 'A2', 'B1', 'B2', 'C1', 'C2'] as const).map((lvl) => (
                <button key={lvl} type="button" aria-pressed={vcCefr === lvl} onClick={() => { setVcCefr(lvl); setVcPage(0); }}>
                  {lvl === 'all' ? t(['Все (4 995)', 'Бәрі (4 995)']) : lvl}
                </button>
              ))}
            </div>
            <div className="il-row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <select
                value={vcTopic}
                onChange={(e) => { setVcTopic(e.target.value); setVcPage(0); }}
                style={{ padding: '7px 10px', borderRadius: 10, border: '1.5px solid var(--b-outline, #cbd5e1)', background: 'var(--b-paper, #fff)', color: 'var(--b-on-paper, #111)', fontSize: 13 }}
              >
                <option value="all">{t(['Все темы', 'Барлық тақырып'])}</option>
                {vocabTopics.map((tp) => <option key={tp} value={tp}>{tp}</option>)}
              </select>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--b-paper, #fff)', color: 'var(--b-on-paper, #111)', border: '1.5px solid var(--b-outline, #cbd5e1)', borderRadius: 10, padding: '6px 12px', minWidth: 200 }}>
                <Search size={15} />
                <input
                  value={vcSearch}
                  onChange={(e) => { setVcSearch(e.target.value); setVcPage(0); }}
                  placeholder={t(['Слово или перевод…', 'Сөз іздеу…'])}
                  style={{ border: 0, outline: 0, background: 'transparent', color: 'var(--b-on-paper, #111)', width: '100%', fontSize: 14 }}
                />
              </label>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 12 }}>
            {filteredVocab.slice(vcPage * VOCAB_PAGE, (vcPage + 1) * VOCAB_PAGE).map((v, i) => (
              <div key={`${v.w}-${i}`} className="il-sheet" style={{ padding: 14, display: 'grid', gap: 6, alignContent: 'start' }}>
                <div className="il-between">
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 17 }} lang="en">{v.w}</strong>
                    {v.ipa && <span className="il-muted" style={{ fontSize: 12 }} lang="en">{v.ipa}</span>}
                  </div>
                  <button type="button" className="il-icon-btn" onClick={() => say(`${v.w}. ${v.ex}`)} aria-label={`Listen to ${v.w}`}>
                    <Volume2 size={15} />
                  </button>
                </div>
                <div className="il-row" style={{ gap: 6, flexWrap: 'wrap' }}>
                  <span className="il-chip il-chip--ok" style={{ fontSize: 11 }}>{v.cefr}</span>
                  {v.pos && <span className="il-chip il-chip--paper" style={{ fontSize: 11 }}>{v.pos}</span>}
                  {v.topic && <span className="il-muted" style={{ fontSize: 11 }}>#{v.topic}</span>}
                </div>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.45 }} lang="en">{v.def}</p>
                {v.ex && <p className="il-muted" style={{ margin: 0, fontSize: 12.5, fontStyle: 'italic', lineHeight: 1.4 }} lang="en">«{v.ex}»</p>}
                {v.col.length > 0 && (
                  <div className="il-row" style={{ gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
                    {v.col.map((c) => (
                      <span key={c} className="il-chip" style={{ fontSize: 11 }}>{c}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {filteredVocab.length > VOCAB_PAGE && (
            <div className="il-between">
              <button type="button" className="b-btn b-btn--sm b-btn--ghost" disabled={vcPage === 0} onClick={() => setVcPage((p) => p - 1)}>
                <ChevronLeft size={15} /> {t(['Назад', 'Артқа'])}
              </button>
              <span className="il-muted">
                {vcPage + 1} / {Math.ceil(filteredVocab.length / VOCAB_PAGE)} ({filteredVocab.length} words)
              </span>
              <button
                type="button"
                className="b-btn b-btn--sm b-btn--ghost"
                disabled={(vcPage + 1) * VOCAB_PAGE >= filteredVocab.length}
                onClick={() => setVcPage((p) => p + 1)}
              >
                {t(['Вперёд', 'Келесі'])} <ChevronRight size={15} />
              </button>
            </div>
          )}
        </section>
      )}

      {/* Attribution Footer */}
      <p className="il-muted" style={{ fontSize: 12, textAlign: 'center', marginTop: 8 }}>
        Open Educational Content Attribution: BandReady Core (CC0-1.0 Public Domain / MIT · github.com/Luxshan2000/ielts-prep) & official free YouTube lessons. Practice feedback is educational, not an official IELTS Band Score.
      </p>
    </div>
  );
}
