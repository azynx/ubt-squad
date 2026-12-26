import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen, Check, Copy, Flame, Layers, RotateCcw, Search,
  Sparkles, Star, Trophy, Volume2, X, Zap,
} from 'lucide-react';
import '../ielts.css';
import './idiomsLab.css';
import {
  IDIOMS, IDIOM_CATEGORIES, type IdiomCategory, type IdiomItem,
} from '../data/idioms';
import { useIeltsLang } from '../i18n';
import { speakText, type SpeakHandle } from '../speech';
import type { Tone } from '../types';
import { LangToggle, TopBar, useToast } from '../ui';

interface IdiomsLabProps {
  standalone?: boolean;
  onBack?: () => void;
}

interface IdiomsProgress {
  learned: string[];
  saved: string[];
  bestQuiz: number;
  quizzesTaken: number;
}

type Mode = 'catalog' | 'flash' | 'quiz';
type QuizType = 'meaning' | 'gap' | 'upgrade';

interface QuizQuestion {
  item: IdiomItem;
  kind: QuizType;
  prompt: string;
  sub?: string;
  options: string[];
  answer: number;
}

const STORAGE_KEY = 'squad_idioms_v1';
const LETTERS = ['A', 'B', 'C', 'D'];

const EMPTY_PROGRESS: IdiomsProgress = {
  learned: [],
  saved: [],
  bestQuiz: 0,
  quizzesTaken: 0,
};

function loadIdiomsProgress(): IdiomsProgress {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return EMPTY_PROGRESS;
    return {
      learned: Array.isArray(raw.learned) ? raw.learned.filter((x: unknown): x is string => typeof x === 'string') : [],
      saved: Array.isArray(raw.saved) ? raw.saved.filter((x: unknown): x is string => typeof x === 'string') : [],
      bestQuiz: typeof raw.bestQuiz === 'number' ? raw.bestQuiz : 0,
      quizzesTaken: typeof raw.quizzesTaken === 'number' ? raw.quizzesTaken : 0,
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function saveIdiomsProgress(next: IdiomsProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage limits */
  }
}

function shuffle<T>(arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function catTone(cat: IdiomCategory): Tone {
  return IDIOM_CATEGORIES.find((c) => c.id === cat)?.tone ?? 'yellow';
}

function catEmoji(cat: IdiomCategory): string {
  return IDIOM_CATEGORIES.find((c) => c.id === cat)?.emoji ?? '✨';
}

function buildQuizQuestions(
  pool: IdiomItem[],
  count: number,
  lang: 'ru' | 'kk',
): QuizQuestion[] {
  const chosen = shuffle(pool).slice(0, Math.min(count, pool.length));
  const kinds: QuizType[] = ['meaning', 'gap', 'upgrade'];

  return chosen.map((item, idx) => {
    const kind = kinds[idx % kinds.length];
    const others = shuffle(IDIOMS.filter((x) => x.id !== item.id));

    if (kind === 'meaning') {
      const meaningOf = (it: IdiomItem) => (lang === 'ru' ? it.ru : it.kk);
      const wrong = others
        .map(meaningOf)
        .filter((txt, i, a) => txt !== meaningOf(item) && a.indexOf(txt) === i)
        .slice(0, 3);
      const opts = shuffle([meaningOf(item), ...wrong]);
      return {
        item,
        kind,
        prompt: item.idiom,
        sub: item.example,
        options: opts,
        answer: opts.indexOf(meaningOf(item)),
      };
    }

    if (kind === 'gap') {
      const wrong = others
        .map((x) => x.idiom)
        .filter((txt, i, a) => txt !== item.idiom && a.indexOf(txt) === i)
        .slice(0, 3);
      const opts = shuffle([item.idiom, ...wrong]);
      return {
        item,
        kind,
        prompt: item.gap,
        sub: lang === 'ru' ? item.exampleRu : item.exampleKk,
        options: opts,
        answer: opts.indexOf(item.idiom),
      };
    }

    // upgrade: replace plain English phrase with Band 7.5+ idiom
    const wrong = others
      .map((x) => x.idiom)
      .filter((txt, i, a) => txt !== item.idiom && a.indexOf(txt) === i)
      .slice(0, 3);
    const opts = shuffle([item.idiom, ...wrong]);
    return {
      item,
      kind,
      prompt: item.plain,
      sub: lang === 'ru' ? item.ru : item.kk,
      options: opts,
      answer: opts.indexOf(item.idiom),
    };
  });
}

/** Platform Idioms Hub: 120 useful idioms with catalog, flashcards, audio & exam-style quiz. */
export function IdiomsLab({ standalone = false, onBack }: IdiomsLabProps) {
  const { t, lang } = useIeltsLang();
  const [store, setStore] = useState<IdiomsProgress>(loadIdiomsProgress);
  const [mode, setMode] = useState<Mode>('catalog');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | 'saved' | 'learned' | IdiomCategory>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'B1' | 'B2' | 'C1' | 'C2'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, showToast] = useToast();
  const ttsRef = useRef<SpeakHandle | null>(null);

  // Flashcards state
  const [flashScope, setFlashScope] = useState<'unlearned' | 'all' | 'saved' | IdiomCategory>('unlearned');
  const [flashQueue, setFlashQueue] = useState<IdiomItem[]>([]);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [flashSeen, setFlashSeen] = useState(0);
  const [flashKnown, setFlashKnown] = useState(0);
  const [flashStarted, setFlashStarted] = useState(false);

  // Quiz state
  const [quizScope, setQuizScope] = useState<'all' | IdiomCategory>('all');
  const [quizCount, setQuizCount] = useState<10 | 20>(10);
  const [quizItems, setQuizItems] = useState<QuizQuestion[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizMisses, setQuizMisses] = useState<QuizQuestion[]>([]);
  const [quizDone, setQuizDone] = useState(false);

  useEffect(() => () => ttsRef.current?.cancel(), []);

  const learnedSet = useMemo(() => new Set(store.learned), [store.learned]);
  const savedSet = useMemo(() => new Set(store.saved), [store.saved]);

  const updateStore = (fn: (cur: IdiomsProgress) => IdiomsProgress) => {
    setStore((cur) => {
      const next = fn(cur);
      saveIdiomsProgress(next);
      return next;
    });
  };

  const toggleSaved = (id: string) => {
    updateStore((cur) => ({
      ...cur,
      saved: cur.saved.includes(id) ? cur.saved.filter((x) => x !== id) : [...cur.saved, id],
    }));
  };

  const toggleLearned = (id: string, forceLearned?: boolean) => {
    updateStore((cur) => {
      const has = cur.learned.includes(id);
      const nextHas = forceLearned ?? !has;
      if (nextHas === has) return cur;
      return {
        ...cur,
        learned: nextHas ? [...cur.learned, id] : cur.learned.filter((x) => x !== id),
      };
    });
  };

  const say = (text: string) => {
    ttsRef.current?.cancel();
    ttsRef.current = speakText(text, { rate: 0.92 });
  };

  const copyIdiom = async (item: IdiomItem) => {
    try {
      await navigator.clipboard.writeText(`${item.idiom} — ${lang === 'ru' ? item.ru : item.kk}\n${item.example}`);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1600);
    } catch {
      showToast(t(['Скопируй вручную из карточки', 'Карточкадан қолмен көшіріп ал']));
    }
  };

  const filteredIdioms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return IDIOMS.filter((item) => {
      if (catFilter === 'saved' && !savedSet.has(item.id)) return false;
      if (catFilter === 'learned' && !learnedSet.has(item.id)) return false;
      if (catFilter !== 'all' && catFilter !== 'saved' && catFilter !== 'learned' && item.category !== catFilter) return false;
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (!q) return true;
      return `${item.idiom} ${item.ru} ${item.kk} ${item.example} ${item.plain}`.toLowerCase().includes(q);
    });
  }, [search, catFilter, levelFilter, savedSet, learnedSet]);

  const startFlashDeck = (scope = flashScope) => {
    let base = IDIOMS;
    if (scope === 'unlearned') base = IDIOMS.filter((x) => !learnedSet.has(x.id));
    else if (scope === 'saved') base = IDIOMS.filter((x) => savedSet.has(x.id));
    else if (scope !== 'all') base = IDIOMS.filter((x) => x.category === scope);
    if (!base.length) base = IDIOMS;
    setFlashQueue(shuffle(base));
    setFlashFlipped(false);
    setFlashSeen(0);
    setFlashKnown(0);
    setFlashStarted(true);
  };

  const answerFlash = (knew: boolean) => {
    const cur = flashQueue[0];
    if (!cur) return;
    if (knew) toggleLearned(cur.id, true);
    setFlashSeen((s) => s + 1);
    if (knew) setFlashKnown((k) => k + 1);
    setFlashQueue((q) => (knew ? q.slice(1) : [...q.slice(1), cur]));
    setFlashFlipped(false);
  };

  const startQuiz = () => {
    const pool = quizScope === 'all' ? IDIOMS : IDIOMS.filter((x) => x.category === quizScope);
    const qs = buildQuizQuestions(pool.length >= 4 ? pool : IDIOMS, quizCount, lang);
    setQuizItems(qs);
    setQuizIdx(0);
    setQuizPicked(null);
    setQuizCorrect(0);
    setQuizStreak(0);
    setQuizMisses([]);
    setQuizDone(false);
  };

  const pickQuizOption = (idx: number) => {
    if (quizPicked !== null) return;
    const q = quizItems[quizIdx];
    if (!q) return;
    const right = idx === q.answer;
    setQuizPicked(idx);
    if (right) {
      setQuizCorrect((c) => c + 1);
      setQuizStreak((s) => s + 1);
      toggleLearned(q.item.id, true);
    } else {
      setQuizStreak(0);
      setQuizMisses((m) => [...m, q]);
    }
  };

  const nextQuizStep = () => {
    if (quizIdx + 1 < quizItems.length) {
      setQuizIdx((i) => i + 1);
      setQuizPicked(null);
      return;
    }
    const finalPct = quizItems.length ? Math.round((quizCorrect / quizItems.length) * 100) : 0;
    updateStore((cur) => ({
      ...cur,
      bestQuiz: Math.max(cur.bestQuiz, finalPct),
      quizzesTaken: cur.quizzesTaken + 1,
    }));
    setQuizDone(true);
  };

  const usageLabel = (u: IdiomItem['usage']) =>
    u === 'academic-safe'
      ? t(['Speaking + Essay', 'Speaking + Эссе'])
      : u === 'speaking'
        ? 'Speaking'
        : t(['Разговорная', 'Күнделікті']);

  const curFlash = flashQueue[0];
  const curQuiz = quizItems[quizIdx];

  return (
    <div className={standalone ? 'il' : undefined} style={standalone ? { paddingTop: 20, paddingInline: 12 } : undefined}>
      <div className="il-view">
        {onBack ? (
          <TopBar onBack={onBack} label="IELTS">
            <span className="il-chip il-chip--paper">{store.learned.length} / {IDIOMS.length}</span>
          </TopBar>
        ) : (
          <div className="il-top" style={{ justifyContent: 'flex-end' }}>
            <LangToggle />
          </div>
        )}

        {/* Hero banner & mode switch */}
        <section className="il-paper idm-hero" data-tone="yellow">
          <div className="idm-hero-top">
            <div>
              <p className="b-kicker">IDIOMS LAB · B1 → C2 · ҰБТ / IELTS</p>
              <h1 className="idm-hero-title">
                {t(['120+ полезных английских идиом', '120+ пайдалы ағылшын идиомасы'])}
              </h1>
              <p className="il-muted" style={{ marginTop: 6, color: 'rgba(17,17,17,0.78)' }}>
                {t([
                  'Живые фразы носителей с переводом, дословным смыслом, озвучкой и квизами для ҰБТ, IELTS Speaking и реального общения.',
                  'Ағылшын тіліндегі дайын тірі орамдар: аудармасы, сөзбе-сөз мәні, дыбыстауы және ҰБТ мен IELTS-ке арналған тесттері.',
                ])}
              </p>
            </div>
            <div className="idm-stats">
              <span className="idm-stat"><Check size={15} /> {t(['Выучено', 'Жатталды'])}: {store.learned.length}/{IDIOMS.length}</span>
              <span className="idm-stat"><Star size={15} /> {store.saved.length}</span>
              <span className="idm-stat"><Trophy size={15} /> {t(['Рекорд', 'Рекорд'])}: {store.bestQuiz}%</span>
            </div>
          </div>

          <div className="idm-tabs" role="tablist" aria-label={t(['Режим изучения идиом', 'Идиома оқу режимі'])}>
            <button type="button" role="tab" aria-selected={mode === 'catalog'} className={`idm-tab${mode === 'catalog' ? ' is-active' : ''}`} onClick={() => setMode('catalog')}>
              <BookOpen size={17} aria-hidden="true" /> {t(['Каталог идиом', 'Идиомалар каталогы'])} ({IDIOMS.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'flash'}
              className={`idm-tab${mode === 'flash' ? ' is-active' : ''}`}
              onClick={() => { setMode('flash'); if (!flashStarted) startFlashDeck(); }}
            >
              <Layers size={17} aria-hidden="true" /> {t(['Карточки', 'Карточкалар'])}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'quiz'}
              className={`idm-tab${mode === 'quiz' ? ' is-active' : ''}`}
              onClick={() => { setMode('quiz'); if (!quizItems.length) startQuiz(); }}
            >
              <Zap size={17} aria-hidden="true" /> {t(['Квиз-тест', 'Квиз-тест'])}
            </button>
          </div>
        </section>

        {/* ===================== MODE 1: CATALOG ===================== */}
        {mode === 'catalog' && (
          <>
            <div className="idm-controls">
              <div className="idm-search-row">
                <div className="idm-search-box">
                  <Search size={17} className="idm-search-ico" aria-hidden="true" />
                  <input
                    className="idm-search-input"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t(['Поиск по идиоме, переводу или примеру…', 'Идиома, аударма не мысал бойынша іздеу…'])}
                  />
                  {search && (
                    <button type="button" className="idm-search-clear" onClick={() => setSearch('')} aria-label={t(['Очистить', 'Тазалау'])}>
                      <X size={14} />
                    </button>
                  )}
                </div>
                <div className="idm-levels" role="group" aria-label={t(['Уровень CEFR', 'CEFR деңгейі'])}>
                  {(['all', 'B1', 'B2', 'C1'] as const).map((lvl) => (
                    <button key={lvl} type="button" className="idm-pill" aria-pressed={levelFilter === lvl} onClick={() => setLevelFilter(lvl)}>
                      {lvl === 'all' ? t(['Все уровни', 'Барлығы']) : lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="idm-levels" role="group" aria-label={t(['Категории идиом', 'Идиома санаттары'])}>
                <button type="button" className="idm-pill" aria-pressed={catFilter === 'all'} onClick={() => setCatFilter('all')}>
                  {t(['Все', 'Барлығы'])} ({IDIOMS.length})
                </button>
                <button type="button" className="idm-pill" aria-pressed={catFilter === 'saved'} onClick={() => setCatFilter('saved')}>
                  <Star size={13} /> {t(['Избранное', 'Таңдаулы'])} ({store.saved.length})
                </button>
                <button type="button" className="idm-pill" aria-pressed={catFilter === 'learned'} onClick={() => setCatFilter('learned')}>
                  <Check size={13} /> {t(['Выучено', 'Жатталды'])} ({store.learned.length})
                </button>
                {IDIOM_CATEGORIES.map((c) => (
                  <button key={c.id} type="button" className="idm-pill" aria-pressed={catFilter === c.id} onClick={() => setCatFilter(c.id)}>
                    <span>{c.emoji}</span> {t(c.label)}
                  </button>
                ))}
              </div>
            </div>

            {filteredIdioms.length === 0 ? (
              <section className="il-paper il-stack" data-tone="pink">
                <strong>{t(['Ничего не найдено', 'Ештеңе табылмады'])}</strong>
                <p className="il-muted">{t(['Попробуй сбросить фильтр или изменить запрос.', 'Сүзгіні тазалап немесе басқа сөз енгізіп көр.'])}</p>
                <button type="button" className="b-btn b-btn--sm" onClick={() => { setSearch(''); setCatFilter('all'); setLevelFilter('all'); }}>
                  {t(['Сбросить фильтры', 'Сүзгіні тазалау'])}
                </button>
              </section>
            ) : (
              <div className="idm-grid">
                {filteredIdioms.map((item) => {
                  const isSaved = savedSet.has(item.id);
                  const isLearned = learnedSet.has(item.id);
                  return (
                    <article key={item.id} className="il-paper idm-card" data-tone={catTone(item.category)}>
                      <div className="il-stack" style={{ gap: 8 }}>
                        <div className="idm-card-head">
                          <div className="idm-chips">
                            <span className="il-chip il-chip--paper">{catEmoji(item.category)} {item.level}</span>
                            <span className="il-chip il-chip--ink">Band {item.band}</span>
                            <span className="il-chip il-chip--ok">{usageLabel(item.usage)}</span>
                          </div>
                        </div>

                        <h2 className="idm-phrase" lang="en">{item.idiom}</h2>

                        <div>
                          <div className="idm-tr">{lang === 'ru' ? item.ru : item.kk}</div>
                          <div className="idm-tr-sub">{lang === 'ru' ? item.kk : item.ru}</div>
                          <div className="idm-lit">
                            {t(['Дословно:', 'Сөзбе-сөз:'])} «{t(item.literal)}»
                          </div>
                        </div>

                        <div className="idm-example">
                          <strong lang="en">{item.example}</strong>
                          <small>{lang === 'ru' ? item.exampleRu : item.exampleKk}</small>
                        </div>

                        <div className="idm-tip">
                          <Sparkles size={13} style={{ marginRight: 5, verticalAlign: -2 }} aria-hidden="true" />
                          {t(item.tip)}
                        </div>
                      </div>

                      <div className="idm-actions">
                        <button type="button" className="idm-icon-btn" onClick={() => say(item.idiom)} title={t(['Произнести идиому', 'Идиоманы оқу'])}>
                          <Volume2 size={14} aria-hidden="true" /> {t(['Идиома', 'Идиома'])}
                        </button>
                        <button type="button" className="idm-icon-btn" onClick={() => say(item.example)} title={t(['Произнести пример', 'Мысалды оқу'])}>
                          <Volume2 size={14} aria-hidden="true" /> {t(['Пример', 'Мысал'])}
                        </button>
                        <button type="button" className="idm-icon-btn" onClick={() => copyIdiom(item)} aria-label={t(['Скопировать', 'Көшіру'])}>
                          {copiedId === item.id ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                        <button
                          type="button"
                          className={`idm-icon-btn${isSaved ? ' is-on' : ''}`}
                          onClick={() => toggleSaved(item.id)}
                          aria-pressed={isSaved}
                          aria-label={t(['В избранное', 'Таңдаулыға'])}
                        >
                          <Star size={14} fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          className={`idm-icon-btn${isLearned ? ' is-ok' : ''}`}
                          onClick={() => toggleLearned(item.id)}
                          aria-pressed={isLearned}
                        >
                          <Check size={14} /> {isLearned ? t(['Знаю', 'Білемін']) : t(['Отметить', 'Белгілеу'])}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ===================== MODE 2: FLASHCARDS ===================== */}
        {mode === 'flash' && (
          <div className="idm-flash-stage">
            <section className="il-paper idm-setup" data-tone="blue">
              <div className="il-between" style={{ flexWrap: 'wrap', gap: 10 }}>
                <strong>{t(['Колода карточек', 'Карточка жинағы'])}</strong>
                <div className="idm-levels">
                  {([
                    ['unlearned', ['Новые', 'Жаңалары']],
                    ['saved', ['Избранное ★', 'Таңдаулы ★']],
                    ['all', ['Все 120', 'Барлығы 120']],
                  ] as const).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      className="idm-pill"
                      aria-pressed={flashScope === id}
                      onClick={() => { setFlashScope(id); startFlashDeck(id); }}
                    >
                      {t(lbl)}
                    </button>
                  ))}
                  {IDIOM_CATEGORIES.slice(0, 5).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="idm-pill"
                      aria-pressed={flashScope === c.id}
                      onClick={() => { setFlashScope(c.id); startFlashDeck(c.id); }}
                    >
                      {c.emoji} {t(c.label)}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {curFlash ? (
              <div className="il-player">
                <div className="il-between">
                  <span className="il-chip il-chip--ink">
                    {catEmoji(curFlash.category)} {curFlash.level} · Band {curFlash.band}
                  </span>
                  <span className="il-chip il-chip--paper">
                    {t(['Осталось в колоде', 'Колодада қалды'])}: {flashQueue.length}
                  </span>
                </div>

                <button
                  type="button"
                  className="il-paper il-flash"
                  data-tone={catTone(curFlash.category)}
                  data-flip={flashFlipped}
                  onClick={() => setFlashFlipped((v) => !v)}
                  aria-live="polite"
                >
                  <span className="il-flash-word" lang="en">{curFlash.idiom}</span>
                  {flashFlipped ? (
                    <>
                      <span className="il-flash-tr">{lang === 'ru' ? curFlash.ru : curFlash.kk}</span>
                      <span className="il-muted">{lang === 'ru' ? curFlash.kk : curFlash.ru}</span>
                      <span className="idm-lit">{t(['Дословно:', 'Сөзбе-сөз:'])} «{t(curFlash.literal)}»</span>
                      <span className="il-flash-ex" lang="en">{curFlash.example}</span>
                      <span className="il-muted">{lang === 'ru' ? curFlash.exampleRu : curFlash.exampleKk}</span>
                    </>
                  ) : (
                    <span className="il-muted">
                      {t(['Подумай, что значит идиома, и нажми на карточку', 'Мағынасын есіңе түсіріп, карточканы бас'])}
                    </span>
                  )}
                </button>

                <div className="il-foot">
                  <button type="button" className="il-link" onClick={() => say(`${curFlash.idiom}. ${curFlash.example}`)}>
                    <Volume2 size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
                    {t(['Слушать', 'Тыңдау'])}
                  </button>
                  {flashFlipped ? (
                    <div className="il-btn-row">
                      <button type="button" className="b-btn b-btn--paper" onClick={() => answerFlash(false)}>
                        <RotateCcw size={17} /> {t(['Ещё раз', 'Қайталау'])}
                      </button>
                      <button type="button" className="b-btn b-btn--green" onClick={() => answerFlash(true)}>
                        <Check size={17} /> {t(['Знаю ✓', 'Білемін ✓'])}
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="b-btn" onClick={() => setFlashFlipped(true)}>
                      {t(['Открыть ответ', 'Жауабын ашу'])}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <section className="il-paper il-stack--lg" data-tone="green">
                <h2 className="il-card-title">{t(['Колода завершена! 🎉', 'Колода аяқталды! 🎉'])}</h2>
                <p>
                  {t([
                    `Пройдено карточек: ${flashSeen}, уверенно отмечено: ${flashKnown}.`,
                    `Өтілген карточка: ${flashSeen}, сенімді белгіленгені: ${flashKnown}.`,
                  ])}
                </p>
                <div className="il-btn-row">
                  <button type="button" className="b-btn" onClick={() => startFlashDeck(flashScope)}>
                    <RotateCcw size={17} /> {t(['Перемешать снова', 'Қайта араластыру'])}
                  </button>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ===================== MODE 3: QUIZ ===================== */}
        {mode === 'quiz' && (
          <div className="idm-flash-stage">
            <section className="il-paper idm-setup" data-tone="pink">
              <div className="il-between" style={{ flexWrap: 'wrap', gap: 10 }}>
                <div className="idm-levels">
                  {([10, 20] as const).map((cnt) => (
                    <button key={cnt} type="button" className="idm-pill" aria-pressed={quizCount === cnt} onClick={() => setQuizCount(cnt)}>
                      {cnt} {t(['вопросов', 'сұрақ'])}
                    </button>
                  ))}
                  <button type="button" className="idm-pill" aria-pressed={quizScope === 'all'} onClick={() => setQuizScope('all')}>
                    {t(['Все темы', 'Барлық тақырып'])}
                  </button>
                  {IDIOM_CATEGORIES.slice(0, 4).map((c) => (
                    <button key={c.id} type="button" className="idm-pill" aria-pressed={quizScope === c.id} onClick={() => setQuizScope(c.id)}>
                      {c.emoji} {t(c.label)}
                    </button>
                  ))}
                </div>
                <button type="button" className="b-btn b-btn--sm" onClick={startQuiz}>
                  <RotateCcw size={15} /> {t(['Новый тест', 'Жаңа тест'])}
                </button>
              </div>
            </section>

            {quizDone ? (
              <section className="il-paper il-stack--lg" data-tone="green">
                <h2 className="il-card-title">
                  {t(['Результат квиза', 'Квиз нәтижесі'])}: {quizCorrect} / {quizItems.length} ({quizItems.length ? Math.round((quizCorrect / quizItems.length) * 100) : 0}%)
                </h2>
                <p>
                  {t([
                    'Все правильные ответы автоматически добавлены в «Выучено». Ошибки можно сразу разобрать ниже.',
                    'Барлық дұрыс жауап «Жатталды» тізіміне қосылды. Қателерді төменнен қарап шық.',
                  ])}
                </p>
                {quizMisses.length > 0 && (
                  <div className="il-stack" style={{ gap: 10 }}>
                    <strong>{t(['Разбор ошибок:', 'Қателер талдауы:'])}</strong>
                    {quizMisses.map((m, i) => (
                      <div key={i} className="idm-example">
                        <strong lang="en">{m.item.idiom} — {lang === 'ru' ? m.item.ru : m.item.kk}</strong>
                        <small>{m.item.example}</small>
                      </div>
                    ))}
                  </div>
                )}
                <div className="il-btn-row">
                  <button type="button" className="b-btn" onClick={startQuiz}>{t(['Пройти ещё раз', 'Қайта тапсыру'])}</button>
                </div>
              </section>
            ) : curQuiz && (
              <section className="il-paper il-stack--lg" data-tone="yellow">
                <div className="il-between">
                  <span className="il-chip il-chip--ink">
                    {curQuiz.kind === 'meaning'
                      ? t(['Что означает идиома?', 'Идиома нені білдіреді?'])
                      : curQuiz.kind === 'gap'
                        ? t(['Вставь подходящую идиому в пропуск', 'Бос орынға сай идиоманы қой'])
                        : t(['Замени простую фразу на Band 7.5+ идиому', 'Қарапайым тіркесті Band 7.5+ идиомасына ауыстыр'])}
                  </span>
                  <div className="idm-chips">
                    {quizStreak >= 2 && (
                      <span className="il-chip il-chip--ok"><Flame size={13} /> x{quizStreak}</span>
                    )}
                    <span className="il-chip il-chip--paper">{quizIdx + 1} / {quizItems.length}</span>
                  </div>
                </div>

                <div>
                  <h2 className="il-card-title" lang="en">{curQuiz.prompt}</h2>
                  {curQuiz.sub && <p className="il-muted" style={{ marginTop: 6 }}>{curQuiz.sub}</p>}
                </div>

                <div className="idm-quiz-opts">
                  {curQuiz.options.map((opt, idx) => {
                    const state =
                      quizPicked === null
                        ? undefined
                        : idx === curQuiz.answer
                          ? 'right'
                          : idx === quizPicked
                            ? 'wrong'
                            : undefined;
                    return (
                      <button
                        key={idx}
                        type="button"
                        className="idm-quiz-opt"
                        data-state={state}
                        disabled={quizPicked !== null}
                        onClick={() => pickQuizOption(idx)}
                      >
                        <span className="idm-quiz-badge">{LETTERS[idx]}</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {quizPicked !== null && (
                  <div className="il-stack" style={{ gap: 10 }}>
                    <div className="idm-example">
                      <strong lang="en">{curQuiz.item.idiom} — {lang === 'ru' ? curQuiz.item.ru : curQuiz.item.kk}</strong>
                      <small>{curQuiz.item.example}</small>
                    </div>
                    <div className="il-between">
                      <button type="button" className="idm-icon-btn" onClick={() => say(`${curQuiz.item.idiom}. ${curQuiz.item.example}`)}>
                        <Volume2 size={14} /> {t(['Озвучить', 'Тыңдау'])}
                      </button>
                      <button type="button" className="b-btn" onClick={nextQuizStep}>
                        {quizIdx + 1 < quizItems.length ? t(['Дальше', 'Келесі']) : t(['Показать итог', 'Нәтижені көру'])}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>
      {toast}
    </div>
  );
}
