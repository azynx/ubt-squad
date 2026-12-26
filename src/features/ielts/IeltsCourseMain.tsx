import {flushSync} from 'react-dom';
import { PlanGallery } from './PlanGallery';
import { EnglishPath } from './EnglishPath';
import { ZeroStart } from './ZeroStart';
import { explainMistake } from '../academy/explain';
import { ExamPreview } from '../../components/courses/ExamPreview';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  ArrowRight, Award, BookMarked, BookOpenText, Calculator, Check, CheckCircle2,
  Clapperboard, Flame, Headphones, Languages, Lock, MessagesSquare, Music, PenLine, PhoneCall,
  Play, Radio, ShieldCheck, Sparkles, Target,
} from 'lucide-react';
import { Annot } from '../../design/Doodle';
import { auth } from '../../lib/firebase';
import { checkIeltsAccess, type IeltsAccess } from './access';
import {
  CEFR_BANDS, CEFR_LEVELS, cefrIndex, cefrOfBand, formatBand, LISTENING_BANDS,
  overallBand, READING_ACADEMIC_BANDS, scoreToBand,
} from './band';
import { formatPrice, IELTS_FREE_AI_CHECKS, IELTS_PRICE_KZT } from './config';
import { EXAM_TRAPS, PARAPHRASE_UPGRADES } from './data/bandVault';
import { BOOK } from './data/book';
import { CINEMA_ITEMS } from './data/cinema';
import { IDIOMS } from './data/idioms';
import { LESSON_BY_ID, LESSONS, lessonsOf, MODULES } from './data/course';
import { LISTENING_SETS } from './data/listening';
import { MOCK_TESTS } from './data/mocks';
import { PODCASTS } from './data/podcasts';
import { READING_SETS } from './data/reading';
import { SHADOWING_TRACKS } from './data/shadowing';
import { SONGS } from './data/songs';
import { SPEAKING_TOPICS } from './data/speaking';
import { VOCAB_DECKS } from './data/vocab';
import { WRITING_TASKS } from './data/writing';
import { RU_CHECK, RU_LESSON, RU_TASK, RU_TOPIC, RU_WORD, ruForm, useIeltsLang } from './i18n';
import { IeltsDiagnostic } from './IeltsDiagnostic';
import { IeltsLessonPlayer } from './IeltsLessonPlayer';
import { IeltsOffer } from './IeltsOffer';
import { PaidItem } from './PaidItem';
import { buildPlan, focusSkill, nextLesson, planWeeks } from './plan';
import { useIeltsProgress } from './progress';
import { stopAllSpeech } from './speech';
import type { Bi, Cefr, IeltsProgress, Lesson, PlanItem, Skill, Tone } from './types';
import { LangToggle, useToast } from './ui';
import './ielts.css';

/** Free outside resources: official sample tests and the PDFs Prep Edu gives away. Links only, nothing copied. */
const FREE_MATERIALS: Array<{ title: string; by: string; url: string; tone: Tone; text: Bi }> = [
  { title: 'IELTS sample test questions', by: 'IELTS.org', tone: 'blue', url: 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions',
    text: ['Официальные примеры заданий всех четырёх частей', 'Төрт бөлімнің ресми тапсырма үлгілері'] },
  { title: 'Free IELTS practice & mock tests', by: 'British Council', tone: 'pink', url: 'https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests',
    text: ['Бесплатные пробные тесты на время', 'Уақытпен тегін сынақ тесттері'] },
  { title: 'IELTS Speaking Topics Vocabulary', by: 'Prep Edu', tone: 'green', url: 'https://drive.google.com/file/d/1-0nF8j8wDtBelafpb-bF-zUmJw94Tg-x/view',
    text: ['Слова по темам Speaking, PDF', 'Speaking тақырыптары бойынша сөздер, PDF'] },
  { title: 'IELTS Writing Topics Vocabulary', by: 'Prep Edu', tone: 'yellow', url: 'https://drive.google.com/file/d/1X-k0fN3RmnWG6OReqbhHPptmTbE2_pee/view',
    text: ['Слова по темам Writing, PDF', 'Writing тақырыптары бойынша сөздер, PDF'] },
  { title: 'Paraphrase & Collocation Practice', by: 'Prep Edu', tone: 'orange', url: 'https://drive.google.com/file/d/1oO5c8RJBc45gjjtIn8znijDLv2uLAeRa/view',
    text: ['Практика парафраза и коллокаций, PDF', 'Парафраз бен коллокация жаттығулары, PDF'] },
];

const ReadingTrainer = React.lazy(() => import('./trainers/ReadingTrainer').then((m) => ({ default: m.ReadingTrainer })));
const ListeningTrainer = React.lazy(() => import('./trainers/ListeningTrainer').then((m) => ({ default: m.ListeningTrainer })));
const WritingLab = React.lazy(() => import('./trainers/WritingLab').then((m) => ({ default: m.WritingLab })));
const SpeakingSim = React.lazy(() => import('./trainers/SpeakingSim').then((m) => ({ default: m.SpeakingSim })));
const VocabTrainer = React.lazy(() => import('./trainers/VocabTrainer').then((m) => ({ default: m.VocabTrainer })));
const IdiomsLab = React.lazy(() => import('./trainers/IdiomsLab').then((m) => ({ default: m.IdiomsLab })));
const TextbookReader = React.lazy(() => import('./trainers/TextbookReader').then((m) => ({ default: m.TextbookReader })));
const MockTest = React.lazy(() => import('./trainers/MockTest').then((m) => ({ default: m.MockTest })));
const ShadowingStudio = React.lazy(() => import('./trainers/ShadowingStudio').then((m) => ({ default: m.ShadowingStudio })));
const BandVault = React.lazy(() => import('./trainers/BandVault').then((m) => ({ default: m.BandVault })));
const IeltsOpenVault = React.lazy(() => import('./trainers/IeltsOpenVault').then((m) => ({ default: m.IeltsOpenVault })));
const BookReader = React.lazy(() => import('./trainers/BookReader').then((m) => ({ default: m.BookReader })));
const CinemaStudio = React.lazy(() => import('./trainers/CinemaStudio').then((m) => ({ default: m.CinemaStudio })));
const SongsPlayer = React.lazy(() => import('./trainers/SongsPlayer').then((m) => ({ default: m.SongsPlayer })));
const PodcastPlayer = React.lazy(() => import('./trainers/PodcastPlayer').then((m) => ({ default: m.PodcastPlayer })));
const VoiceCall = React.lazy(() => import('./trainers/VoiceCall').then((m) => ({ default: m.VoiceCall })));
const BandCalculator = React.lazy(() => import('./trainers/BandCalculator').then((m) => ({ default: m.BandCalculator })));
const IeltsAdmin = React.lazy(() => import('./IeltsAdmin').then((m) => ({ default: m.IeltsAdmin })));

type ToolId =
  | 'mock' | 'open_vault' | 'shadowing' | 'vault' | 'idioms' | 'textbook'
  | 'reading' | 'listening' | 'writing' | 'speaking'
  | 'call' | 'vocab' | 'book' | 'cinema' | 'podcast' | 'songs' | 'calc';

type ToolCategory = 'all' | 'exam' | 'voice' | 'readwrite' | 'media';
const Academy = React.lazy(() => import('../academy/Academy'));
type View = { name: 'academy' | 'home' | 'diagnostic' | 'offer' | 'admin' | ToolId } | { name: 'lesson'; id: string };

const RUNG_NAMES: Record<Cefr, Bi> = {
  A1: ['Первые шаги', 'Алғашқы қадамдар'],
  A2: ['Основа', 'Негіз'],
  B1: ['Средний', 'Орта деңгей'],
  B2: ['Уверенный', 'Сенімді деңгей'],
  C1: ['Продвинутый', 'Жоғары деңгей'],
  C2: ['Свободное владение', 'Еркін меңгеру'],
};

const REASONS: Record<PlanItem['reason'], Bi | null> = {
  start: null,
  base: null,
  weak: ['Твоё слабое место', 'Әлсіз тұсың'],
  target: ['Для твоей цели', 'Мақсатың үшін'],
};

const TOOL_CATS: Array<{ id: ToolCategory; label: Bi }> = [
  { id: 'all', label: ['Все тренажёры', 'Барлық тренажёр'] },
  { id: 'exam', label: ['Банк и баллы', 'Қор және балл'] },
  { id: 'voice', label: ['Речь и Shadowing', 'Сөйлеу және Shadowing'] },
  { id: 'readwrite', label: ['Чтение, Письмо и Сейф', 'Оқу, Жазу және Сейф'] },
  { id: 'media', label: ['Словарь, Книга и Медиа', 'Сөздік, Кітап және Медиа'] },
];

const SKILL_TOOL: Record<Skill, ToolId> = { listening: 'listening', reading: 'reading', writing: 'writing', speaking: 'speaking' };

const paidCount = <T extends { free?: boolean }>(items: T[]) => items.filter((item) => !item.free).length;

function Ladder({ progress }: { progress: IeltsProgress }) {
  const { t } = useIeltsLang();
  const diagnostic = progress.diagnostic;
  const here = diagnostic ? cefrIndex(cefrOfBand(diagnostic.estimate)) : -1;
  const goal = diagnostic ? Math.max(here, cefrIndex(cefrOfBand(diagnostic.target))) : -1;
  return (
    <div className="b-sticker b-sticker--pink b-corner il-ladder">
      <div className="il-ladder-title">
        <span>{t(['Лестница курса', 'Курс сатысы'])}</span>
        <span>A1 → C2</span>
      </div>
      <div className="il-rungs">
        {[...CEFR_LEVELS].reverse().map((level) => {
          const position = cefrIndex(level);
          const state = !diagnostic
            ? undefined
            : position === here ? 'here' : position === goal ? 'goal' : position < here ? 'below' : position < goal ? 'path' : undefined;
          const count = LESSONS.filter((lesson) => lesson.cefr === level).length;
          return (
            <div className="il-rung" key={level} data-state={state}>
              <span className="il-rung-code">{level}</span>
              <span className="il-rung-name">
                {t(RUNG_NAMES[level])}
                {state === 'here' && <span className="il-rung-tag">{t(['ты здесь', 'сен осындасың'])}</span>}
                {state === 'goal' && <span className="il-rung-tag">{t(['цель', 'мақсат'])}</span>}
              </span>
              <span className="il-rung-band">
                band {CEFR_BANDS[level]} · {count} {t(['ур.', 'саб.'])}
              </span>
            </div>
          );
        })}
      </div>
      {!diagnostic && (
        <p className="il-muted" style={{ color: 'var(--b-on-paper-2)' }}>
          {t(['Диагностика покажет твою ступень и соберёт план до цели.', 'Диагностика сатыңды көрсетіп, мақсатқа дейінгі жоспарды құрады.'])}
        </p>
      )}
    </div>
  );
}

function LessonRow({
  lesson, index, state, isNext, reason, onOpen,
}: {
  lesson: Lesson;
  index: number;
  state: 'done' | 'open' | 'locked';
  isNext: boolean;
  reason?: Bi | null;
  onOpen: () => void;
}) {
  const { t } = useIeltsLang();
  const tone = MODULES.find((module) => module.id === lesson.module)?.tone;
  return (
    <button type="button" className="il-lesson" data-state={state} data-next={isNext} data-tone={tone} onClick={onOpen}>
      <span className="il-lesson-dot" aria-hidden="true">
        {state === 'done' ? <Check /> : state === 'locked' ? <Lock /> : isNext ? <Play /> : index + 1}
      </span>
      <span>
        <span className="il-lesson-title">{t(lesson.title)}</span>
        <span className="il-lesson-sub">
          {t(lesson.goal)} · {lesson.minutes} {t(['мин', 'мин'])}
        </span>
      </span>
      <span className="il-lesson-tags">
        {reason && <span className="il-chip il-chip--tone" data-tone="pink">{t(reason)}</span>}
        <span className="il-chip il-chip--paper">{lesson.cefr}</span>
        {state === 'done' && <span className="il-chip il-chip--ok">{t(['Пройден', 'Өтілді'])}</span>}
        {state === 'open' && lesson.free && <span className="il-chip">{t(['Бесплатно', 'Тегін'])}</span>}
        {state === 'locked' && <span className="il-chip">{t(['Полный курс', 'Толық курс'])}</span>}
      </span>
    </button>
  );
}

const bestBand = (results: IeltsProgress['reading'], table: typeof LISTENING_BANDS) => {
  const items = Object.values(results);
  if (!items.length) return null;
  const right = items.reduce((sum, item) => sum + item.best, 0);
  const total = items.reduce((sum, item) => sum + item.total, 0);
  return scoreToBand(right, total, table);
};

const lastBand = (attempts: IeltsProgress['writing']) => [...attempts].reverse().find((item) => item.band)?.band ?? null;

function latestMockBand(mocks: IeltsProgress['mocks'] | undefined, part: 'listening' | 'reading' | 'writing' | 'speaking'): number | null {
  if (!mocks) return null;
  const entries = Object.values(mocks)
    .map((m) => m[part])
    .filter((x): x is NonNullable<typeof x> => !!x && typeof x.band === 'number');
  if (!entries.length) return null;
  entries.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return entries[0].band;
}

export function IeltsCourseMain({ startWithIdioms = false }: { startWithIdioms?: boolean } = {}) {
  const { t, lang } = useIeltsLang();
  const [entry, changeEntry] = useState<"choose"|"zero"|"english"|"exam">("choose");
  const [uid, setUid] = useState<string | null>(auth.currentUser?.uid ?? null);
  const [access, setAccess] = useState<IeltsAccess>({ hasAccess: false, isAdmin: false, signedIn: false });
  const [checking, setChecking] = useState(false);
  const [view, setView] = useState<View>(() => {
    if (startWithIdioms) return { name: 'idioms' };
    if (typeof window === 'undefined') return { name: 'home' };
    const q = new URLSearchParams(window.location.search).get('tool') as ToolId | null;
    if (new URLSearchParams(window.location.search).get('tool') === 'academy') return { name: 'academy' };
    const valid: ToolId[] = ['mock', 'open_vault', 'shadowing', 'vault', 'idioms', 'textbook', 'reading', 'listening', 'writing', 'speaking', 'call', 'vocab', 'book', 'cinema', 'podcast', 'songs', 'calc'];
    return q && valid.includes(q) ? { name: q } : { name: 'home' };
  });
  const [lockReason, setLockReason] = useState<string | null>(null);
  const [mode, setMode] = useState<'plan' | 'all'>('plan');
  const [toolCat, setToolCat] = useState<ToolCategory>('all');
  const [toast, showToast] = useToast();
  const [tab, changeTab] = useState(0);
  function reveal(update:()=>void){
    const doc=document as Document & {startViewTransition?:(fn:()=>void)=>unknown}
    if(!doc.startViewTransition||window.matchMedia('(prefers-reduced-motion: reduce)').matches){update();return}
    doc.startViewTransition(()=>flushSync(update))
  }
  const setEntry=(next:typeof entry)=>reveal(()=>{changeEntry(next);if(next==='exam')changeTab(2)})
  const setTab=(next:number)=>reveal(()=>changeTab(next))
  const hub = useRef<HTMLDivElement>(null);
  function showProgram() {
    changeTab(1);
    hub.current?.scrollIntoView({block:'start'});
  }

  useEffect(() => onAuthStateChanged(auth, (user) => setUid(user?.uid ?? null)), []);
  // Leaving a screen (or the course) silences it: a voice that was still loading must not start later.
  const viewKey = JSON.stringify(view);
  useEffect(() => () => stopAllSpeech(), [viewKey]);
  const { progress, update } = useIeltsProgress(uid);

  const refreshAccess = useCallback(async (announce = false) => {
    setChecking(true);
    try {
      const result = await checkIeltsAccess();
      setAccess(result);
      if (announce) {
        showToast(
          result.hasAccess
            ? t(['Доступ открыт. Хорошей подготовки!', 'Қолжетімділік ашық. Дайындығың сәтті болсын!'])
            : t(['Доступ пока не открыт. Если ты уже отправил чек, подожди ответа куратора.', 'Қолжетімділік әзірге ашылмаған. Чекті жіберген болсаң, куратордың жауабын күт.']),
        );
      }
    } finally {
      setChecking(false);
    }
  }, [showToast, t]);

  useEffect(() => {
    refreshAccess();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const go = useCallback((next: View) => {
    setView(next);
    window.requestAnimationFrame(() => {
      document.getElementById('sq-main')?.scrollTo?.({ top: 0 });
      window.scrollTo({ top: 0 });
    });
  }, []);

  const home = useCallback(() => go({ name: 'home' }), [go]);
  const locked = useCallback((reason?: string) => {
    setLockReason(reason ?? null);
    go({ name: 'offer' });
  }, [go]);

  const plan = useMemo(() => (progress.diagnostic ? buildPlan(progress.diagnostic, LESSONS) : null), [progress.diagnostic]);
  const order = useMemo(() => (plan ? plan.map((item) => LESSON_BY_ID.get(item.lessonId)!).filter(Boolean) : LESSONS), [plan]);
  const isDone = (id: string) => !!progress.lessons[id]?.done;
  const canOpen = (lesson: Lesson) => access.hasAccess || !!lesson.free;
  const doneTotal = LESSONS.filter((lesson) => isDone(lesson.id)).length;
  const planDone = plan ? plan.filter((item) => isDone(item.lessonId)).length : 0;

  // What to study next: the first unfinished lesson that is open to this learner.
  const nextId = useMemo(() => {
    const pending = order.filter((lesson) => !progress.lessons[lesson.id]?.done);
    return (pending.find((lesson) => access.hasAccess || lesson.free) || pending[0])?.id ?? null;
  }, [order, progress.lessons, access.hasAccess]);
  const next = nextId ? LESSON_BY_ID.get(nextId) : undefined;
  const planNextId = plan ? nextLesson(plan, progress) : null;

  const openLesson = (lesson: Lesson) => (canOpen(lesson) ? go({ name: 'lesson', id: lesson.id }) : locked(t(lesson.title)));

  const completeLesson = useCallback(
    (id: string, score: number) =>
      update((current) => {
        const previous = current.lessons[id];
        return {
          ...current,
          xp: current.xp + (previous?.done ? 5 : 20),
          lessons: { ...current.lessons, [id]: { done: true, score: Math.max(previous?.score ?? 0, score), at: new Date().toISOString() } },
        };
      }),
    [update],
  );

  // ---------------- Readiness Metrics ----------------
  const diagnostic = progress.diagnostic;
  const skillBands = useMemo(() => {
    const l = latestMockBand(progress.mocks, 'listening') ?? bestBand(progress.listening, LISTENING_BANDS) ?? (diagnostic?.estimate ?? null);
    const r = latestMockBand(progress.mocks, 'reading') ?? bestBand(progress.reading, READING_ACADEMIC_BANDS) ?? (diagnostic?.estimate ?? null);
    const w = latestMockBand(progress.mocks, 'writing') ?? lastBand(progress.writing) ?? (diagnostic?.estimate ?? null);
    const s = latestMockBand(progress.mocks, 'speaking') ?? lastBand(progress.speaking) ?? (diagnostic?.estimate ?? null);
    return { l, r, w, s };
  }, [progress, diagnostic]);

  const estimatedOverall = useMemo(() => {
    const vals = [skillBands.l, skillBands.r, skillBands.w, skillBands.s].filter((x): x is number => x !== null);
    if (!vals.length) return null;
    if (vals.length === 4) return overallBand(vals[0], vals[1], vals[2], vals[3]);
    return Math.floor((vals.reduce((a, b) => a + b, 0) / vals.length) * 2 + 0.5) / 2;
  }, [skillBands]);

  const targetBand = diagnostic?.target ?? 7.5;
  const shadowingPracticed = Object.keys(progress.shadowing ?? {}).length;
  const mocksDoneCount = Object.values(progress.mocks ?? {}).filter(
    (m) => m.listening || m.reading || m.writing || m.speaking,
  ).length;

  // ---------------- Sub-views ----------------
  if (view.name === 'academy') {
    return <React.Suspense fallback={<p role="status">SQUAD ACADEMY…</p>}>
      <Academy startWorld="ielts" explain={uid ? explainMistake : undefined} user={uid || 'guest'} initial={lang} exit={home}/>
    </React.Suspense>;
  }


  if (view.name === 'lesson') {
    const lesson = LESSON_BY_ID.get(view.id);
    if (lesson) {
      const position = order.findIndex((item) => item.id === lesson.id);
      const after = entry==='english'?undefined:position >= 0 ? order[position + 1] : undefined;
      return (
        <div className="il">
          <PaidItem key={lesson.id} pack="lessons" item={lesson} onBack={home} onLocked={() => locked(t(lesson.title))}>
            {(full) => (
              <IeltsLessonPlayer
                lesson={full}
                onExit={home}
                onComplete={(score) => completeLesson(lesson.id, score)}
                nextTitle={after ? t(after.title) : undefined}
                onNext={after ? () => openLesson(after) : undefined}
              />
            )}
          </PaidItem>
          {toast}
        </div>
      );
    }
  }

  if (view.name === 'diagnostic') {
    return (
      <div className="il">
        <IeltsDiagnostic
          previous={progress.diagnostic}
          onExit={home}
          onDone={(result) => {
            update((current) => ({ ...current, diagnostic: result, xp: current.xp + (current.diagnostic ? 0 : 30) }));
            setMode('plan');
            home();
          }}
        />
      </div>
    );
  }

  if (view.name === 'offer') {
    return (
      <div className="il">
        <div className="il-view">
          <div className="il-top">
            <button type="button" className="il-back" onClick={home}>← IELTS</button>
            <LangToggle />
          </div>
          {access.hasAccess ? (
            <section className="il-paper il-stack--lg" data-tone="green">
              <h1 className="il-card-title">{t(['Полный курс уже открыт', 'Толық курс ашық'])}</h1>
              <div className="il-btn-row">
                <button type="button" className="b-btn" onClick={home}>{t(['К урокам', 'Сабақтарға'])}</button>
              </div>
            </section>
          ) : (
            <IeltsOffer access={access} checking={checking} onCheck={() => refreshAccess(true)} reason={lockReason} />
          )}
        </div>
        {toast}
      </div>
    );
  }

  const trainerProps = { access: access.hasAccess, progress, update, onBack: home, onLocked: locked };
  const trainer =
    view.name === 'textbook' ? <TextbookReader {...trainerProps} />
    : view.name === 'mock' ? <MockTest {...trainerProps} />
    : view.name === 'shadowing' ? <ShadowingStudio {...trainerProps} />
    : view.name === 'vault' ? <BandVault {...trainerProps} />
    : view.name === 'open_vault' ? <IeltsOpenVault onBack={home} />
    : view.name === 'idioms' ? <IdiomsLab onBack={home} />
    : view.name === 'reading' ? <ReadingTrainer {...trainerProps} />
    : view.name === 'listening' ? <ListeningTrainer {...trainerProps} />
    : view.name === 'writing' ? <WritingLab {...trainerProps} />
    : view.name === 'speaking' ? <SpeakingSim {...trainerProps} />
    : view.name === 'call' ? <VoiceCall {...trainerProps} />
    : view.name === 'vocab' ? <VocabTrainer {...trainerProps} />
    : view.name === 'book' ? <BookReader {...trainerProps} />
    : view.name === 'cinema' ? <CinemaStudio {...trainerProps} />
    : view.name === 'podcast' ? <PodcastPlayer {...trainerProps} />
    : view.name === 'songs' ? <SongsPlayer {...trainerProps} />
    : view.name === 'calc' ? <BandCalculator {...trainerProps} />
    : view.name === 'admin' && access.isAdmin ? <IeltsAdmin onBack={home} />
    : null;

  if (trainer) {
    return (
      <div className="il">
        <React.Suspense fallback={<div className="il-muted" aria-busy="true">{t(['Загрузка…', 'Жүктелуде…'])}</div>}>{trainer}</React.Suspense>
      </div>
    );
  }

  // ---------------- Home ----------------

  const weeks = plan && diagnostic ? planWeeks(plan.filter((item) => !isDone(item.lessonId)), LESSONS, diagnostic.minutes) : 0;
  const focus = diagnostic ? focusSkill(diagnostic) : null;
  const vocabTotal = VOCAB_DECKS.reduce((sum, deck) => sum + deck.cards.length, 0);
  const vocabLearned = Object.values(progress.vocab).filter((item) => item.box >= 3).length;

  const tools: Array<{
    id: ToolId; category: Exclude<ToolCategory, 'all'>; badge?: string; featured?: boolean;
    icon: React.ReactNode; tone: Tone; title: string; text: Bi; meta: string[];
  }> = [
    {
      id: 'mock', category: 'exam', badge: 'CAMBRIDGE 4-IN-1', featured: true,
      icon: <Target />, tone: 'blue', title: t(['Полные Mock-тесты', 'Толық Mock-тесттер']),
      text: [
        'Как на настоящем экзамене: Listening + Reading (маркер и навигатор 1–40) + Writing + Speaking и TRF-сертификат.',
        'Нағыз емтихандағыдай: Listening + Reading (маркер, 1–40 навигатор) + Writing + Speaking және TRF-сертификат.',
      ],
      meta: [`${MOCK_TESTS.length} тестов · L+R+W+S`, mocksDoneCount ? `${t(['пройдено', 'өтілді'])} ${mocksDoneCount}` : t(['№1 Бесплатно', '№1 Тегін'])],
    },
    {
      id: 'open_vault', category: 'exam', badge: 'NEW · 5 800+ FREE', featured: true,
      icon: <BookOpenText />, tone: 'green', title: t(['Открытая библиотека IELTS + Видеоуроки', 'IELTS ашық кітапханасы + Бейнесабақтар']),
      text: [
        '16 видео-мастер-классов (Writing, Speaking, Reading, Listening, Grammar), 496 карточек Speaking с таймером, 156 уроков грамматики A1–C1, 102 эссе с образцами Band 8–9, 44 текста Reading (592 вопроса) и 4 995 слов с IPA.',
        '16 бейне-мастер-класс (Writing, Speaking, Reading, Listening, Grammar), таймерлі 496 Speaking карточкасы, 156 A1–C1 грамматика сабағы, Band 8–9 үлгісі бар 102 Writing, 44 Reading мәтіні (592 сұрақ) және IPA-мен 4 995 сөз.',
      ],
      meta: ['16 видеоуроков', '496 Speaking · 156 Grammar', '4 995 слов · 100% Free'],
    },
    {
      id: 'shadowing', category: 'voice', badge: 'NEW · SHADOWING', featured: true,
      icon: <Headphones />, tone: 'pink', title: 'Shadowing Studio',
      text: [
        'Повторяй за диктором в реальном времени: подсветка каждого слова, режим потока и A/B сравнение твоего голоса.',
        'Диктор ізімен нақты уақытта қайтала: әр сөз дәлдігі, ағын режимі және өз дауысыңды A/B салыстыру.',
      ],
      meta: [`${SHADOWING_TRACKS.length} ${t(['треков', 'трек'])}`, shadowingPracticed ? `${t(['освоено', 'өтілді'])} ${shadowingPracticed}` : t(['3 бесплатно', '3 тегін'])],
    },
    {
      id: 'vault', category: 'readwrite', badge: 'NEW · BAND 8–9', featured: true,
      icon: <Award />, tone: 'yellow', title: t(['Сейф Band 8–9', 'Band 8–9 сейфі']),
      text: [
        'Апгрейд фраз Band 5 → Band 9, пошаговые схемы Writing Task 1/2, Speaking-клише и 14 ловушек экзамена.',
        'Band 5 → Band 9 тіркес жақсарту, Writing Task 1/2 қаңқасы, Speaking орамдары және 14 емтихан тұзағы.',
      ],
      meta: [`${PARAPHRASE_UPGRADES.length + EXAM_TRAPS.length}+ материалов`, t(['превью бесплатно', 'үлгі тегін'])],
    },
    {
      id: 'call', category: 'voice', badge: 'LIVE AI',
      icon: <PhoneCall />, tone: 'pink', title: t(['AI-звонок', 'AI-қоңырау']),
      text: ['Живой репетитор английского голосом — с нуля до IELTS, объясняет по-русски или по-казахски. Британский наставник Эмма, экзаменатор Грант или жёсткий Рекс 18+.', 'Ағылшын тілінің дауыстық тірі репетиторы — нөлден IELTS-ке дейін, орысша не қазақша түсіндіреді. Британдық тәлімгер Эмма, емтихан алушы Грант немесе қатал Рекс 18+.'],
      meta: [t(['3 собеседника', '3 әңгімелесуші']), 'RU · KZ · EN', '18+'],
    },
    {
      id: 'textbook', category: 'readwrite',
      icon: <BookMarked />, tone: 'green', title: t(['Учебник A1 → C2', 'A1 → C2 оқулығы']),
      text: ['Книга на каждый уровень: текст, слова, грамматика с разбором ошибок, упражнения.', 'Әр деңгейге кітап: мәтін, сөздер, қателер талданған грамматика, жаттығулар.'],
      meta: [t(['A1–B1 готовы', 'A1–B1 дайын']), t(['B2–C2 пишутся', 'B2–C2 жазылуда'])],
    },
    {
      id: 'reading', category: 'readwrite',
      icon: <BookOpenText />, tone: 'orange', title: 'Reading',
      text: ['Тексты с таймером. Каждая ошибка подсвечивается в тексте.', 'Таймері бар мәтіндер. Әр қате мәтінде белгіленеді.'],
      meta: [`${READING_SETS.length} ${t([ruForm(READING_SETS.length, ['текст', 'текста', 'текстов']), 'мәтін'])}`, bestBand(progress.reading, READING_ACADEMIC_BANDS) !== null ? `≈ ${formatBand(bestBand(progress.reading, READING_ACADEMIC_BANDS)!)}` : ''],
    },
    {
      id: 'listening', category: 'exam',
      icon: <Headphones />, tone: 'pink', title: 'Listening',
      text: ['Четыре секции экзамена с ловушками и расшифровкой.', 'Тұзақтары мен мәтіні бар емтиханның төрт секциясы.'],
      meta: [`${LISTENING_SETS.length} ${t([ruForm(LISTENING_SETS.length, ['запись', 'записи', 'записей']), 'жазба'])}`, bestBand(progress.listening, LISTENING_BANDS) !== null ? `≈ ${formatBand(bestBand(progress.listening, LISTENING_BANDS)!)}` : ''],
    },
    {
      id: 'writing', category: 'readwrite',
      icon: <PenLine />, tone: 'yellow', title: 'Writing Lab',
      text: ['Эссе и графики на время. Разбор и оценка AI-экзаменатора.', 'Уақытпен жазылатын эссе мен графиктер. Талдау және AI-емтихан алушының бағасы.'],
      meta: [`${WRITING_TASKS.length} ${t([ruForm(WRITING_TASKS.length, RU_TASK), 'тапсырма'])}`, lastBand(progress.writing) ? `band ${formatBand(lastBand(progress.writing)!)}` : 'AI'],
    },
    {
      id: 'speaking', category: 'voice',
      icon: <MessagesSquare />, tone: 'green', title: 'Speaking Sim',
      text: ['Экзаменатор спрашивает голосом, ты отвечаешь в микрофон.', 'Емтихан алушы дауыспен сұрайды, сен микрофонға жауап бересің.'],
      meta: [`${SPEAKING_TOPICS.length} ${t([ruForm(SPEAKING_TOPICS.length, RU_TOPIC), 'тақырып'])}`, lastBand(progress.speaking) ? `band ${formatBand(lastBand(progress.speaking)!)}` : 'AI'],
    },
    {
      id: 'vocab', category: 'media',
      icon: <Languages />, tone: 'blue', title: t(['Словарь', 'Сөздік']),
      text: ['Карточки A1–C2 с переводом. Повтор тогда, когда слово забывается.', 'Аудармасы бар A1–C2 карточкалары. Сөз ұмытыла бастағанда қайталау.'],
      meta: [`${vocabTotal} ${t([ruForm(vocabTotal, RU_WORD), 'сөз'])}`, vocabLearned ? `${t(['выучено', 'жатталды'])} ${vocabLearned}` : ''],
    },
    {
      id: 'idioms', category: 'media', badge: 'IELTS · SPEAKING', featured: true,
      icon: <Sparkles />, tone: 'pink', title: t([`Идиомы · ${IDIOMS.length}`, `Идиомалар · ${IDIOMS.length}`]),
      text: [
        'Живые идиомы для ҰБТ, IELTS Speaking и реального общения: перевод на RU/KZ, дословный смысл, карточки, озвучка и квиз.',
        'ҰБТ, IELTS Speaking және еркін сөйлеуге арналған тірі идиомалар: RU/KZ аударма, сөзбе-сөз мәні, карточкалар, дыбыстау және квиз.',
      ],
      meta: [`${IDIOMS.length} ${t(['идиом', 'идиома'])}`, '10 тем · Quiz'],
    },
    {
      id: 'book', category: 'media',
      icon: <BookMarked />, tone: 'orange', title: t(['Книга', 'Кітап']),
      text: ['Повесть на английском: одна глава в день, озвучка, словарик и вопросы.', 'Ағылшынша повесть: күніне бір тарау, дыбыстау, сөздік және сұрақтар.'],
      meta: [`${BOOK.chapters.length} ${t([ruForm(BOOK.chapters.length, ['глава', 'главы', 'глав']), 'тарау'])}`, 'B1 → B2'],
    },
    {
      id: 'podcast', category: 'media',
      icon: <Radio />, tone: 'pink', title: 'SQUAD Radio',
      text: ['Подкасты как радио-эфир: два ведущих, британское произношение, живые субтитры и вопросы.', 'Радио эфир сияқты подкастер: екі жүргізуші, британ айтылымы, тірі субтитрлер және сұрақтар.'],
      meta: [`${PODCASTS.length} ${t([ruForm(PODCASTS.length, ['выпуск', 'выпуска', 'выпусков']), 'шығарылым'])}`, t(['Бесплатно', 'Тегін'])],
    },
    {
      id: 'cinema', category: 'media', badge: `IMAX · 16 ПОЛНЫХ HD`, featured: true,
      icon: <Clapperboard />, tone: 'green', title: t(['SQUAD IMAX: Полные Фильмы и Мульты', 'SQUAD IMAX: Толық Фильмдер мен Мультфильмдер']),
      text: [
        '16 полных HD-фильмов и 3D-мультфильмов с живыми субтитрами + подборка фильмов и дорам и загрузчик своих .MP4/.SRT. Клик по слову ставит паузу и открывает Google Переводчик (KZ/RU).',
        '16 толық HD-фильм мен 3D-мультфильм тірі субтитрмен + фильмдер мен дорамалар топтамасы және өз .MP4/.SRT жүктегіші. Сөзді бассаң — пауза + Google Аудармашы (KZ/RU).',
      ],
      meta: ['16 полных HD', `${CINEMA_ITEMS.length} лент · .MP4/.SRT`, 'Google Translate KZ/RU'],
    },
    {
      id: 'songs', category: 'media', badge: `VINYL · ${SONGS.length} ПОЛНЫХ`, featured: true,
      icon: <Music />, tone: 'yellow', title: 'SQUAD Vinyl Songs',
      text: [
        'Полные треки Lana Del Rey, Steve Lacy, Arctic Monkeys, Sia, Michael Jackson, Akon, The Weeknd, The Neighbourhood + оригиналы. Крутящийся винил, 100% синхронные LRC-субтитры и Google Переводчик.',
        'Lana Del Rey, Steve Lacy, Arctic Monkeys, Sia, Michael Jackson, Akon, The Weeknd, The Neighbourhood толық тректері. Айналатын винил, 100% синхронды LRC-мәтін және Google Аудармашы.',
      ],
      meta: [`${SONGS.length} ${t([ruForm(SONGS.length, ['полный трек', 'полных трека', 'полных треков']), 'толық ән'])}`, '100% LRC · Google KZ/RU'],
    },
    {
      id: 'calc', category: 'exam',
      icon: <Calculator />, tone: 'yellow', title: t(['Калькулятор баллов', 'Балл калькуляторы']),
      text: ['Общий балл по четырём секциям и сколько не хватает до цели.', 'Төрт бөлім бойынша жалпы балл және мақсатқа қанша жетпейтіні.'],
      meta: [t(['Бесплатно', 'Тегін'])],
    },
  ];

  const visibleTools = toolCat === 'all' ? tools : tools.filter((tool) => tool.category === toolCat);

  const quests: Array<{ done: boolean; label: Bi; cta: Bi; action: () => void }> = [
    {
      done: doneTotal > 0,
      label: ['Пройди 1 урок стратегии или грамматики', 'Стратегия не грамматикадан 1 сабақ өт'],
      cta: next ? ['Урок', 'Сабақ'] : ['Программа', 'Бағдарлама'],
      action: () => (next ? openLesson(next) : showProgram()),
    },
    {
      done: shadowingPracticed > 0 || vocabLearned > 0,
      label: ['Сделай 1 трек Shadowing или словарь', '1 Shadowing трегін не сөздік жаса'],
      cta: ['Shadowing', 'Shadowing'],
      action: () => go({ name: 'shadowing' }),
    },
    {
      done: mocksDoneCount > 0 || Object.keys(progress.reading).length + Object.keys(progress.listening).length > 0,
      label: ['Реши часть Cambridge Mock №1 (бесплатно)', 'Тегін Cambridge Mock №1 бөлімін шеш'],
      cta: ['Mock тест', 'Mock тест'],
      action: () => go({ name: 'mock' }),
    },
  ];

  const lessonRow = (lesson: Lesson, index: number, reason?: Bi | null) => (
    <LessonRow
      key={lesson.id}
      lesson={lesson}
      index={index}
      reason={reason}
      state={isDone(lesson.id) ? 'done' : canOpen(lesson) ? 'open' : 'locked'}
      isNext={lesson.id === nextId}
      onOpen={() => openLesson(lesson)}
    />
  );

  const showPlan = mode === 'plan' && !!plan;
  const rungsInPlan = plan ? CEFR_LEVELS.filter((level) => plan.some((item) => item.reason !== 'start' && item.cefr === level)) : [];

  const faq: Array<[Bi, Bi]> = [
    [
      ['Я совсем не знаю английский. Мне подойдёт?', 'Мен ағылшынша мүлде білмеймін. Маған келе ме?'],
      [
        'Да. Блок «Английский с нуля» начинается с порядка слов и глагола to be, а все объяснения идут на русском и казахском. Диагностика поставит тебя на ступень A1 и соберёт план.',
        'Иә. «Ағылшын тілі нөлден» блогы сөз тәртібі мен to be етістігінен басталады, ал барлық түсіндірме қазақ және орыс тілдерінде беріледі.',
      ],
    ],
    [
      ['Чем ваши Mock-тесты похожи на реальный Cambridge IELTS?', 'Mock-тесттеріңіз нағыз Cambridge IELTS-ке несімен ұқсайды?'],
      [
        'Каждый из 10 тестов включает все 4 части (Listening, Reading Academic, Writing 1+2, Speaking 1–3), компьютерный жёлтый маркер текста, навигатор 1–40, таймеры по секциям и итоговый Band Score Report.',
        '10 тесттің әрқайсысы барлық 4 бөлімді, мәтін маркерін, 1–40 сұрақ навигаторын, секция таймерлерін және қорытынды Band Score Report сертификатын қамтиды.',
      ],
    ],
    [
      ['Как работает Shadowing Studio?', 'Shadowing Studio қалай жұмыс істейді?'],
      [
        'Ты слушаешь фразу в ритме носителя (от 0.75x до 1.15x), повторяешь в микрофон, а студия подсвечивает совпавшие слова зелёным и позволяет сравнить твой голос с оригиналом в режиме A/B.',
        'Дикторды 0.75x–1.15x жылдамдықта тыңдап, микрофонға қайталайсың — студия дәл айтылған сөздерді жасылмен көрсетіп, A/B салыстыруға мүмкіндік береді.',
      ],
    ],
    [
      ['Как работает AI-экзаменатор?', 'AI-емтихан алушы қалай жұмыс істейді?'],
      [
        `Он читает твоё эссе или транскрипт устного ответа и оценивает по официальным критериям IELTS, показывает ошибки и исправленный вариант. Бесплатно после входа: ${IELTS_FREE_AI_CHECKS} ${ruForm(IELTS_FREE_AI_CHECKS, RU_CHECK)}.`,
        `Эссеңді немесе ауызша жауабыңды IELTS-тің ресми критерийлері бойынша бағалап, қателерді түзетеді. Аккаунтқа кіргеннен кейін ${IELTS_FREE_AI_CHECKS} тексеру тегін.`,
      ],
    ],
    [
      ['Как оплатить и когда откроется доступ?', 'Қалай төлеймін және қолжетімділік қашан ашылады?'],
      [
        'Перевод на Kaspi, затем чек в WhatsApp с e-mail из приложения. Доступ открывается навсегда по разовой оплате, без подписок и скрытых доплат за обновления.',
        'Kaspi-ге аударым, содан кейін қолданбадағы e-mail көрсетілген чекті WhatsApp-қа жібересің. Қолжетімділік бір реттік төлеммен мәңгілікке ашылады.',
      ],
    ],
  ];

  if(entry==='english')return <div className="il sq-panel"><LangToggle/>
    <EnglishPath key={uid??'guest'} user={uid??'guest'} exit={()=>setEntry('choose')} zero={()=>setEntry('zero')}
      book={()=>go({name:'book'})} lesson={id=>openLesson(LESSON_BY_ID.get(id)!)}/>
  </div>
  if (entry === 'zero') return <div className="il"><div className="il-view">
    <LangToggle />
    <ZeroStart key={uid ?? 'guest'} user={uid ?? 'guest'} exit={()=>setEntry('english')}
      next={()=>{setEntry('english');openLesson(LESSON_BY_ID.get('f1')!)}}
      call={()=>go({name:'call'})}/>
  </div></div>;

  return (
    <div className="il">
      <div key={entry+tab} className="il-view sq-panel">
        <div className="il-between" ref={hub} style={{scrollMarginTop:95}}>
          {entry==='exam'?<button className="il-chip" onClick={()=>setEntry('choose')}>← English / IELTS</button>:<strong className="se-logo">SQUAD <em>ACADEMY</em></strong>}<LangToggle />
        </div>
        {entry==="exam"&&<nav className="se-tabs" aria-label="SQUAD English">
          {[t(['Сегодня','Бүгін']),t(['Программа','Бағдарлама']),t(['Практика','Жаттығу'])].map((x,i)=>
            <button key={i} aria-pressed={tab===i} onClick={()=>setTab(i)}>{x}</button>)}
        </nav>}
        {entry==='choose' ? <><section className="se-start">
          <h1>{t(['С чего начнём?', 'Неден бастаймыз?'])}</h1>
          <div className="il-grid-2">
            <button onClick={()=>setEntry('english')}>
              <span className="path-art" aria-hidden="true"><i>Hi!</i><i>Aa</i></span><small>A0 → C2</small><b>English</b>
              <span>{t(['Слова, грамматика и книги по уровням','Деңгей бойынша сөздер, грамматика және кітаптар'])}</span>
              <strong>{t(['Открыть курс','Курсты ашу'])} ↗</strong>
            </button>
            <button onClick={()=>{setEntry('exam')}}>
              <span className="path-art" aria-hidden="true"><i>✓</i><i>7.0</i></span><small>ACADEMIC</small><b>IELTS</b>
              <span>{t(['4 навыка, пробники и разбор ошибок','4 дағды, сынақтар және қатемен жұмыс'])}</span>
              <strong>{t(['К практике','Жаттығуға'])} ↗</strong>
            </button>
          </div>
        </section>
        <PlanGallery active={access.hasAccess} english={()=>setEntry('english')} exam={()=>access.hasAccess?setEntry('exam'):locked()}/>
        </> : tab===0 && <>
        {!diagnostic ? (
          <header className="il-hero">
            <div className="il-hero-copy">
              <span className="il-chip">{t(['Бесплатно · 3 вопроса','Тегін · 3 сұрақ'])}</span>
              <h1 className="il-h1" style={{fontSize:'clamp(28px,4vw,54px)'}}>
                {t(['Что в тексте ', 'Мәтінде '])}<Annot mark="underline" color="var(--b-pink)">{t(['доказано?', 'не дәлелденген?'])}</Annot>
              </h1>
              <p className="il-lead">{t(['Прочитай объявление и проверь три утверждения. После каждого ответа покажем, какие слова решают всё.', 'Хабарландыруды оқып, үш тұжырымды тексер. Әр жауаптан кейін қай сөздерге назар аудару керегін көрсетеміз.'])}</p>
            </div>
            <ExamPreview locale={lang} readingOnly onContinue={() => go({ name: 'diagnostic' })} />
          </header>
        ) : <h1 className="il-h2">{t(['Сегодня в IELTS','Бүгінгі IELTS сабағы'])}</h1>}
        {/* ---------- Today ---------- */}
        {diagnostic && (
          <section className="il-grid-2" aria-label={t(['Сегодня', 'Бүгін'])}>
            <div className="il-paper il-next" data-tone="yellow">
              <div className="il-stack">
                <p className="b-kicker">{t(['Следующий шаг', 'Келесі қадам'])}</p>
                {next ? (
                  <>
                    <h2 className="il-next-title">{t(next.title)}</h2>
                    <p className="il-muted">
                      {t(next.goal)} · {next.minutes} {t(['мин', 'мин'])} · {next.cefr}
                    </p>
                  </>
                ) : (
                  <h2 className="il-next-title">{t(['Все уроки плана пройдены', 'Жоспардағы барлық сабақ өтілді'])}</h2>
                )}
              </div>
              <div className="il-btn-row">
                {next && (
                  <button type="button" className="b-btn" onClick={() => openLesson(next)}>
                    {canOpen(next) ? t(['Начать урок', 'Сабақты бастау']) : t(['Открыть полный курс', 'Толық курсты ашу'])}
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                )}
                {focus && (
                  <button type="button" className="b-btn b-btn--ghost" onClick={() => go({ name: SKILL_TOOL[focus] })}>
                    {t(['Тренажёр:', 'Тренажёр:'])} {focus.charAt(0).toUpperCase() + focus.slice(1)}
                  </button>
                )}
              </div>
              {planNextId && planNextId !== nextId && !access.hasAccess && (
                <p className="il-muted">
                  {t([
                    `По плану следующий урок — «${t(LESSON_BY_ID.get(planNextId)!.title)}», он входит в полный курс.`,
                    `Жоспар бойынша келесі сабақ — «${t(LESSON_BY_ID.get(planNextId)!.title)}», ол толық курсқа кіреді.`,
                  ])}
                </p>
              )}
            </div>

            <div className="il-sheet il-stack--lg">
              <div className="il-between">
                <p className="b-kicker">{t(['Твой план', 'Сенің жоспарың'])}</p>
                <button type="button" className="il-link" onClick={() => go({ name: 'diagnostic' })}>{t(['Пройти диагностику заново', 'Диагностиканы қайта өту'])}</button>
              </div>
              <div className="il-stats">
                <div className="il-stat">
                  <strong>{cefrOfBand(diagnostic.estimate)} → {formatBand(diagnostic.target)}</strong>
                  <span>{t(['ступень и цель', 'саты мен мақсат'])}</span>
                </div>
                <div className="il-stat">
                  <strong>{planDone}/{plan?.length ?? 0}</strong>
                  <span>{t(['уроков плана', 'жоспар сабағы'])}</span>
                </div>
                <div className="il-stat">
                  <strong><Flame size={20} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--b-orange-fg)' }} /> {progress.streak.days}</strong>
                  <span>{t(['дней подряд', 'күн қатарынан'])}</span>
                </div>
              </div>
              <div className="il-stack" style={{ gap: 8 }}>
                <div className="il-bar" data-tone="green"><i style={{ width: `${plan?.length ? (planDone / plan.length) * 100 : 0}%` }} /></div>
                <p className="il-muted">
                  {weeks > 0
                    ? t([
                        `Уроков плана осталось примерно на ${weeks} нед. при ${diagnostic.minutes} минутах в день вместе с тренажёрами.`,
                        `Күніне ${diagnostic.minutes} минут дайындалсаң, жоспар сабақтары тренажёрлармен бірге шамамен ${weeks} аптаға жетеді.`,
                      ])
                    : t(['Уроки плана пройдены: закрепляй результат в тренажёрах.', 'Жоспар сабақтары өтілді: нәтижені тренажёрларда бекіт.'])}
                </p>
              </div>
            </div>
          </section>
        )}

        <div className="il-btn-row">
          {!diagnostic && <button className="b-btn b-btn--ghost" onClick={() => go({name:'diagnostic'})}>
            {t(['Сразу к диагностике · 7 минут','Бірден диагностикаға өту · 7 минут'])}
          </button>}
          {access.hasAccess ? <span className="il-chip il-chip--ok">{t(['Полный курс открыт','Толық курс ашық'])}</span> :
            <button className="b-btn b-btn--pink" onClick={() => locked()}>{t(['Что входит в курс','Курсқа не кіреді'])} · {formatPrice(IELTS_PRICE_KZT)}</button>}
        </div>
        <details className="il-details">
          <summary>{t(['Результаты и задания на сегодня', 'Нәтижелер мен бүгінгі тапсырмалар'])}</summary>
        {diagnostic && <Ladder progress={progress} />}
        {/* ---------- Band Readiness & Daily IELTS Quest ---------- */}
        <section className="il-readiness" aria-label={t(['Готовность к IELTS', 'IELTS дайындығы'])}>
          <div className="il-paper il-stack--lg" data-tone="green">
            <div className="il-between">
              <div className="il-stack" style={{ gap: 4 }}>
                <p className="b-kicker">{t(['Прогноз результата', 'Нәтиже болжамы'])}</p>
                <h2 className="il-h3">
                  {estimatedOverall !== null
                    ? t([`Твой текущий ориентир: Band ${formatBand(estimatedOverall)} → Цель ${formatBand(targetBand)}`, `Қазіргі бағдарың: Band ${formatBand(estimatedOverall)} → Мақсат ${formatBand(targetBand)}`])
                    : t(['Пройди диагностику или Mock №1, чтобы увидеть прогноз Band', 'Band болжамын көру үшін диагностика не Mock №1 өт'])}
                </h2>
              </div>
              <div className="il-trf-overall" style={{ minWidth: 94 }}>
                <span>PREDICTED</span>
                <strong>{estimatedOverall !== null ? formatBand(estimatedOverall) : '—'}</strong>
                <small>{estimatedOverall !== null ? cefrOfBand(estimatedOverall) : t(['СТАРТ', 'СТАРТ'])}</small>
              </div>
            </div>

            <div className="il-skill-grid">
              {([
                ['Listening', skillBands.l],
                ['Reading', skillBands.r],
                ['Writing', skillBands.w],
                ['Speaking', skillBands.s],
              ] as const).map(([label, val]) => (
                <div key={label} className="il-skill-item">
                  <div className="il-between">
                    <strong>{label}</strong>
                    <span>{val !== null ? formatBand(val) : '—'}</span>
                  </div>
                  <div className="il-bar">
                    <i style={{ width: `${val !== null ? Math.min(100, (val / 9) * 100) : 8}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="il-sheet il-stack--lg">
            <div className="il-between">
              <div className="il-stack" style={{ gap: 2 }}>
                <p className="b-kicker">{t(['Ежедневный квест', 'Күнделікті квест'])}</p>
                <h2 className="il-h3">{t(['Три задания на сегодня', 'Бүгінгі үш тапсырма'])}</h2>
              </div>
              <span className="il-chip il-chip--paper">
                <Flame size={14} aria-hidden="true" style={{ color: 'var(--b-orange-fg)' }} /> {progress.streak.days} {t(['дн.', 'күн'])}
              </span>
            </div>

            <div className="il-quest">
              {quests.map((q, idx) => (
                <div key={idx} className="il-quest-item" data-done={q.done ? 'true' : undefined}>
                  <span className="il-row" style={{ gap: 10 }}>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>{t(q.label)}</span>
                  </span>
                  <button type="button" className="b-btn b-btn--sm b-btn--paper" onClick={q.action}>
                    {t(q.cta)} →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        </details>
        </>}
        {entry==='exam'&&tab===2 && <section className="il-stack--lg">
          <section className="il-stack--lg">
            <h1 className="il-h2">IELTS · {t(['Практика','Жаттығу'])}</h1>
            <div className="il-tools">{tools.filter(v=>['reading','listening','writing','speaking'].includes(v.id)).map(v=>
              <button key={v.id} className="il-tool" data-tone={v.tone} onClick={()=>go({name:v.id})}>
                <span className="il-tool-icon">{v.icon}</span><strong>{v.id[0].toUpperCase()+v.id.slice(1)}</strong>
              </button>)}</div>
            <button className="il-academy-entry" onClick={()=>go({name:'mock'})}><span><small>FULL MOCK TEST</small>
              <strong>{t(['Полный экзамен','Толық емтихан'])}</strong>{t(['После сдачи выбери «Только ошибки» для разбора.','Сынақтан кейін «Тек қателер» сүзгісін таңда.'])}</span><ArrowRight/></button>
            <button className="il-chip" onClick={()=>go({name:'academy'})}>Reading Express · 7 {t(['уроков','сабақ'])} →</button>
          </section>
          <div className="il-stack--lg">
          <section className="il-stack">
          <h2 className="il-h3">{t(['Дополнительная практика','Қосымша жаттығулар'])}</h2>
          <div className="il-seg">{TOOL_CATS.map(c=><button key={c.id} aria-pressed={toolCat===c.id} onClick={()=>setToolCat(c.id)}>{t(c.label)}</button>)}</div>
          <div className="il-tools">
            {visibleTools.filter(v=>!['reading','listening','writing','speaking','mock'].includes(v.id)).map((tool) => (
              <button
                key={tool.id}
                type="button"
                className={`il-tool${tool.featured ? ' il-tool--featured' : ''}`}
                data-tone={tool.tone}
                onClick={() => go({ name: tool.id })}
              >
                <div className="il-between" style={{ width: '100%' }}>
                  <span className="il-tool-icon" aria-hidden="true">{tool.icon}</span>
                  {tool.badge && <span className="il-tool-badge">{tool.badge}</span>}
                </div>
                <strong>{tool.title}</strong>
                <p>{t(tool.text)}</p>
                <span className="il-tool-meta">
                  {tool.meta.filter(Boolean).map((item) => <span className="il-chip il-chip--ink" key={item}>{item}</span>)}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="il-stack" aria-labelledby="il-free-title">
          <h2 className="il-h2" id="il-free-title">{t(['Бесплатные материалы', 'Тегін материалдар'])}</h2>
          <p className="il-muted">
            {t([
              'Официальные пробные тесты от организаторов IELTS и бесплатные PDF от Prep Edu. Ссылки ведут на сайты авторов.',
              'IELTS ұйымдастырушыларының ресми сынақ тесттері және Prep Edu-дің тегін PDF-тері. Сілтемелер авторлардың сайттарына апарады.',
            ])}
          </p>
          <div className="il-setlist">
            {FREE_MATERIALS.map((item) => (
              <a key={item.url} className="il-set" data-tone={item.tone} href={item.url} target="_blank" rel="noreferrer">
                <span className="il-chip il-chip--tone">{item.by}</span>
                <strong lang="en">{item.title}</strong>
                <span className="il-muted">{t(item.text)} ↗</span>
              </a>
            ))}
          </div>
        </section>
          </div>
        </section>}
      </div>
      {entry==="exam"&&tab===1 && <div className="il-view">
      <section className="il-stack--lg" style={{padding:16}} aria-labelledby="il-program-title">
        <div className="il-between">
          <div className="il-stack">
            <h2 className="il-h2" id="il-program-title">{t(['Программа', 'Бағдарлама'])}</h2>
            <p className="il-muted">
              {t([`Пройдено уроков: ${doneTotal} из ${LESSONS.length}`, `Өтілген сабақ: ${doneTotal} / ${LESSONS.length}`])}
            </p>
          </div>
          {plan && (
            <div className="il-seg" role="group" aria-label={t(['Вид программы', 'Бағдарлама түрі'])}>
              <button type="button" aria-pressed={mode === 'plan'} onClick={() => setMode('plan')}>{t(['Мой план', 'Менің жоспарым'])}</button>
              <button type="button" aria-pressed={mode === 'all'} onClick={() => setMode('all')}>{t(['Все уроки', 'Барлық сабақ'])}</button>
            </div>
          )}
        </div>

        {!plan && (
          <div className="il-sheet il-between">
            <p className="il-muted" style={{ maxWidth: '52ch' }}>
              {t([
                'Сейчас уроки показаны по разделам. После диагностики здесь появится твой личный порядок: от твоей ступени до цели, слабые навыки — первыми.',
                'Қазір сабақтар бөлімдер бойынша көрсетілген. Диагностикадан кейін мұнда жеке ретің пайда болады: өз сатыңнан мақсатқа дейін, әлсіз дағдылар — бірінші.',
              ])}
            </p>
            <button type="button" className="b-btn b-btn--sm" onClick={() => go({ name: 'diagnostic' })}>{t(['Пройти диагностику', 'Диагностикадан өту'])}</button>
          </div>
        )}

        {showPlan && plan ? (
          <>
            <div className="il-mod" data-tone="yellow">
              <div className="il-mod-head">
                <h3><span>{t(['Старт', 'Старт'])}</span></h3>
                <p className="il-muted">{t(['С этого начинают все', 'Барлығы осыдан бастайды'])}</p>
              </div>
              <div className="il-lessons">
                {plan.filter((item) => item.reason === 'start').map((item, index) => lessonRow(LESSON_BY_ID.get(item.lessonId)!, index))}
              </div>
            </div>
            {rungsInPlan.map((level, rungIndex) => {
              const items = plan.filter((item) => item.reason !== 'start' && item.cefr === level);
              const offset = plan.findIndex((item) => item === items[0]);
              return (
                <div className="il-mod" key={level} data-tone={(['green', 'blue', 'pink', 'orange', 'yellow', 'green'] as Tone[])[rungIndex % 6]}>
                  <div className="il-mod-head">
                    <h3><span>{level} · {t(RUNG_NAMES[level])}</span></h3>
                    <p className="il-muted">IELTS {CEFR_BANDS[level]} · {items.length} {t([ruForm(items.length, RU_LESSON), 'сабақ'])}</p>
                  </div>
                  <div className="il-lessons">
                    {items.map((item, index) => lessonRow(LESSON_BY_ID.get(item.lessonId)!, offset + index, REASONS[item.reason]))}
                  </div>
                </div>
              );
            })}
            <p className="il-muted">
              {t([
                'В план вошли уроки от ступени ниже твоей до ступени цели. Остальные уроки доступны во вкладке «Все уроки».',
                'Жоспарға өз сатыңнан бір саты төменнен мақсат сатысына дейінгі сабақтар кірді. Қалған сабақтар «Барлық сабақ» қойындысында.',
              ])}
            </p>
          </>
        ) : (
          MODULES.map((module) => (
            <div className="il-mod" key={module.id} data-tone={module.tone}>
              <div className="il-mod-head">
                <h3><span>{t(module.title)}</span></h3>
                <p className="il-muted">{t(module.blurb)}</p>
              </div>
              <div className="il-lessons">{lessonsOf(module.id).map((lesson, index) => lessonRow(lesson, index))}</div>
            </div>
          ))
        )}
      </section>

      {/* ---------- Method ---------- */}
      <section className="il-stack--lg" aria-labelledby="il-method-title">
        <h2 className="il-h2" id="il-method-title">{t(['Как устроена подготовка', 'Дайындық қалай құрылған'])}</h2>
        <div className="il-method">
          <div data-tone="yellow">
            <strong>{t(['Диагностика', 'Диагностика'])}</strong>
            <p>{t(['20 вопросов определяют ступень от A1 до C2 и слабые навыки.', '20 сұрақ A1-ден C2-ге дейінгі сатыны және әлсіз дағдыларды анықтайды.'])}</p>
          </div>
          <div data-tone="pink">
            <strong>{t(['Стратегия и Shadowing', 'Стратегия және Shadowing'])}</strong>
            <p>{t(['Короткие уроки на родном языке + синхронная отработка беглой речи.', 'Ана тіліндегі қысқа сабақтар + еркін сөйлеуді синхронды жаттықтыру.'])}</p>
          </div>
          <div data-tone="green">
            <strong>{t(['Cambridge Mock 4-в-1', 'Cambridge Mock 4-і 1-де'])}</strong>
            <p>{t(['10 полных экзаменов: Listening, Reading, Writing и Speaking с ориентировочной оценкой Band.', '10 толық емтихан: Listening, Reading, Writing және Speaking бойынша болжамды балл.'])}</p>
          </div>
          <div data-tone="blue">
            <strong>{t(['Разбор и Сейф Band 9', 'Талдау және Band 9 сейфі'])}</strong>
            <p>{t(['Подсветка доказательств, оценка AI по критериям и апгрейд фраз до C2.', 'Дәлелдерді көрсету, AI критерий бағасы және C2 деңгейіндегі сөз орамдары.'])}</p>
          </div>
        </div>
      </section>

      {!access.hasAccess && <details className="il-details">
        <summary>IELTS PRO · {formatPrice(IELTS_PRICE_KZT)}</summary>
        <IeltsOffer access={access} checking={checking} onCheck={() => refreshAccess(true)} reason={lockReason} />
      </details>}

      {/* ---------- FAQ ---------- */}
      <section className="il-stack--lg" aria-labelledby="il-faq-title">
        <h2 className="il-h2" id="il-faq-title">{t(['Вопросы', 'Сұрақтар'])}</h2>
        <div className="il-stack">
          {faq.map(([question, answer]) => (
            <details className="il-details" key={question[0]}>
              <summary>{t(question)}</summary>
              <div>{t(answer)}</div>
            </details>
          ))}
        </div>
        {access.isAdmin && (
          <div>
            <button type="button" className="b-btn b-btn--sm b-btn--ghost" onClick={() => go({ name: 'admin' })}>
              <ShieldCheck size={16} aria-hidden="true" /> {t(['Выдать доступ ученику', 'Оқушыға қолжетімділік беру'])}
            </button>
          </div>
        )}
        <p className="il-muted">
          {t([
            `В полном курсе дополнительно — уроков: ${paidCount(LESSONS)}, Cambridge Mock-тестов: ${MOCK_TESTS.length - 1}, треков Shadowing: ${paidCount(SHADOWING_TRACKS)}, заданий Reading и Listening: ${paidCount(READING_SETS) + paidCount(LISTENING_SETS)}, Writing: ${paidCount(WRITING_TASKS)}, Speaking: ${paidCount(SPEAKING_TOPICS)}.`,
            `Толық курста қосымша — сабақ: ${paidCount(LESSONS)}, Cambridge Mock-тест: ${MOCK_TESTS.length - 1}, Shadowing тректері: ${paidCount(SHADOWING_TRACKS)}, Reading пен Listening тапсырмасы: ${paidCount(READING_SETS) + paidCount(LISTENING_SETS)}, Writing: ${paidCount(WRITING_TASKS)}, Speaking: ${paidCount(SPEAKING_TOPICS)}.`,
          ])}
        </p>
      </section>

      </div>}
      {toast}
    </div>
  );
}
// ai-studio-resync: 2026-12-14
