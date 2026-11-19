import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  ArrowRight, BookMarked, BookOpenText, Bot, Calculator, Check, Flame, Headphones, Languages, Lock, MessagesSquare, PenLine,
  Music, PhoneCall, Play, Radio, ShieldCheck, Sparkles, Target,
} from 'lucide-react';
import { Annot, Doodle, Marquee } from '../../design/Doodle';
import { auth } from '../../lib/firebase';
import { checkIeltsAccess, type IeltsAccess } from './access';
import { CEFR_BANDS, CEFR_LEVELS, cefrIndex, cefrOfBand, formatBand, LISTENING_BANDS, READING_ACADEMIC_BANDS, scoreToBand } from './band';
import { IELTS_FREE_AI_CHECKS } from './config';
import { LESSON_BY_ID, LESSONS, lessonsOf, MODULES } from './data/course';
import { LISTENING_SETS } from './data/listening';
import { READING_SETS } from './data/reading';
import { SPEAKING_TOPICS } from './data/speaking';
import { VOCAB_DECKS } from './data/vocab';
import { WRITING_TASKS } from './data/writing';
import { BOOK } from './data/book';
import { PODCASTS } from './data/podcasts';
import { SONGS } from './data/songs';
import { RU_CHECK, RU_LESSON, RU_TASK, RU_TOPIC, RU_WORD, ruForm, useIeltsLang } from './i18n';
import { IeltsDiagnostic } from './IeltsDiagnostic';
import { IeltsLessonPlayer } from './IeltsLessonPlayer';
import { PaidItem } from './PaidItem';
import { IeltsOffer } from './IeltsOffer';
import { buildPlan, focusSkill, nextLesson, planWeeks } from './plan';
import { useIeltsProgress } from './progress';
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
const TextbookReader = React.lazy(() => import('./trainers/TextbookReader').then((m) => ({ default: m.TextbookReader })));
const MockTest = React.lazy(() => import('./trainers/MockTest').then((m) => ({ default: m.MockTest })));
const BookReader = React.lazy(() => import('./trainers/BookReader').then((m) => ({ default: m.BookReader })));
const SongsPlayer = React.lazy(() => import('./trainers/SongsPlayer').then((m) => ({ default: m.SongsPlayer })));
const PodcastPlayer = React.lazy(() => import('./trainers/PodcastPlayer').then((m) => ({ default: m.PodcastPlayer })));
const VoiceCall = React.lazy(() => import('./trainers/VoiceCall').then((m) => ({ default: m.VoiceCall })));
const BandCalculator = React.lazy(() => import('./trainers/BandCalculator').then((m) => ({ default: m.BandCalculator })));
const IeltsAdmin = React.lazy(() => import('./IeltsAdmin').then((m) => ({ default: m.IeltsAdmin })));

type ToolId = 'textbook' | 'mock' | 'reading' | 'listening' | 'writing' | 'speaking' | 'call' | 'vocab' | 'book' | 'podcast' | 'songs' | 'calc';
type View = { name: 'home' | 'diagnostic' | 'offer' | 'admin' | ToolId } | { name: 'lesson'; id: string };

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

export function IeltsCourseMain() {
  const { t } = useIeltsLang();
  const [uid, setUid] = useState<string | null>(auth.currentUser?.uid ?? null);
  const [access, setAccess] = useState<IeltsAccess>({ hasAccess: false, isAdmin: false, signedIn: false });
  const [checking, setChecking] = useState(false);
  const [view, setView] = useState<View>({ name: 'home' });
  const [mode, setMode] = useState<'plan' | 'all'>('plan');
  const [toast, showToast] = useToast();
  const programRef = useRef<HTMLElement>(null);

  useEffect(() => onAuthStateChanged(auth, (user) => setUid(user?.uid ?? null)), []);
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
    // Access depends on who is signed in, not on the interface language.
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
  const locked = useCallback(() => go({ name: 'offer' }), [go]);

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

  const openLesson = (lesson: Lesson) => (canOpen(lesson) ? go({ name: 'lesson', id: lesson.id }) : locked());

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

  // ---------------- Sub-views ----------------

  if (view.name === 'lesson') {
    const lesson = LESSON_BY_ID.get(view.id);
    if (lesson) {
      const position = order.findIndex((item) => item.id === lesson.id);
      const after = position >= 0 ? order[position + 1] : undefined;
      return (
        <div className="il">
          <PaidItem key={lesson.id} pack="lessons" item={lesson} onBack={home} onLocked={locked}>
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
            <IeltsOffer access={access} checking={checking} onCheck={() => refreshAccess(true)} />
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
    : view.name === 'reading' ? <ReadingTrainer {...trainerProps} />
      : view.name === 'listening' ? <ListeningTrainer {...trainerProps} />
        : view.name === 'writing' ? <WritingLab {...trainerProps} />
          : view.name === 'speaking' ? <SpeakingSim {...trainerProps} />
          : view.name === 'call' ? <VoiceCall {...trainerProps} />
            : view.name === 'vocab' ? <VocabTrainer {...trainerProps} />
              : view.name === 'book' ? <BookReader {...trainerProps} />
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

  const diagnostic = progress.diagnostic;
  const weeks = plan && diagnostic ? planWeeks(plan.filter((item) => !isDone(item.lessonId)), LESSONS, diagnostic.minutes) : 0;
  const focus = diagnostic ? focusSkill(diagnostic) : null;
  const vocabTotal = VOCAB_DECKS.reduce((sum, deck) => sum + deck.cards.length, 0);
  const vocabLearned = Object.values(progress.vocab).filter((item) => item.box >= 3).length;

  const tools: Array<{ id: ToolId; icon: React.ReactNode; tone: Tone; title: string; text: Bi; meta: string[] }> = [
    {
      id: 'textbook', icon: <BookMarked />, tone: 'green', title: t(['Учебник A1 → C2', 'A1 → C2 оқулығы']),
      text: ['Книга на каждый уровень: текст, слова, грамматика с разбором ошибок, упражнения.', 'Әр деңгейге кітап: мәтін, сөздер, қателер талданған грамматика, жаттығулар.'],
      meta: [t(['A1–B1 готовы', 'A1–B1 дайын']), t(['B2–C2 пишутся', 'B2–C2 жазылуда'])],
    },
    {
      id: 'mock', icon: <Target />, tone: 'blue', title: t(['Пробный тест', 'Сынақ тест']),
      text: ['Полный Listening и Reading как на экзамене: 40 вопросов, таймер, band.', 'Емтихандағыдай толық Listening пен Reading: 40 сұрақ, таймер, band.'],
      meta: ['40 + 40', t(['Бесплатно', 'Тегін'])],
    },
    {
      id: 'reading', icon: <BookOpenText />, tone: 'orange', title: 'Reading',
      text: ['Тексты с таймером. Каждая ошибка подсвечивается в тексте.', 'Таймері бар мәтіндер. Әр қате мәтінде белгіленеді.'],
      meta: [`${READING_SETS.length} ${t([ruForm(READING_SETS.length, ['текст', 'текста', 'текстов']), 'мәтін'])}`, bestBand(progress.reading, READING_ACADEMIC_BANDS) !== null ? `≈ ${formatBand(bestBand(progress.reading, READING_ACADEMIC_BANDS)!)}` : ''],
    },
    {
      id: 'listening', icon: <Headphones />, tone: 'pink', title: 'Listening',
      text: ['Четыре секции экзамена с ловушками и расшифровкой.', 'Тұзақтары мен мәтіні бар емтиханның төрт секциясы.'],
      meta: [`${LISTENING_SETS.length} ${t([ruForm(LISTENING_SETS.length, ['запись', 'записи', 'записей']), 'жазба'])}`, bestBand(progress.listening, LISTENING_BANDS) !== null ? `≈ ${formatBand(bestBand(progress.listening, LISTENING_BANDS)!)}` : ''],
    },
    {
      id: 'writing', icon: <PenLine />, tone: 'yellow', title: 'Writing',
      text: ['Эссе и графики на время. Разбор и оценка AI-экзаменатора.', 'Уақытпен жазылатын эссе мен графиктер. Талдау және AI-емтихан алушының бағасы.'],
      meta: [`${WRITING_TASKS.length} ${t([ruForm(WRITING_TASKS.length, RU_TASK), 'тапсырма'])}`, lastBand(progress.writing) ? `band ${formatBand(lastBand(progress.writing)!)}` : 'AI'],
    },
    {
      id: 'speaking', icon: <MessagesSquare />, tone: 'green', title: 'Speaking',
      text: ['Экзаменатор спрашивает голосом, ты отвечаешь в микрофон.', 'Емтихан алушы дауыспен сұрайды, сен микрофонға жауап бересің.'],
      meta: [`${SPEAKING_TOPICS.length} ${t([ruForm(SPEAKING_TOPICS.length, RU_TOPIC), 'тақырып'])}`, lastBand(progress.speaking) ? `band ${formatBand(lastBand(progress.speaking)!)}` : 'AI'],
    },
    {
      id: 'call', icon: <PhoneCall />, tone: 'pink', title: t(['AI-звонок', 'AI-қоңырау']),
      text: ['Живой репетитор английского голосом — с нуля до IELTS, объясняет по-русски или по-казахски. Мия, экзаменатор Грант или жёсткий Рекс 18+.', 'Ағылшын тілінің дауыстық тірі репетиторы — нөлден IELTS-ке дейін, орысша не қазақша түсіндіреді. Мия, емтихан алушы Грант немесе қатал Рекс 18+.'],
      meta: [t(['3 собеседника', '3 әңгімелесуші']), 'RU · KZ · EN', '18+'],
    },
    {
      id: 'vocab', icon: <Languages />, tone: 'blue', title: t(['Словарь', 'Сөздік']),
      text: ['Карточки A1–C2 с переводом. Повтор тогда, когда слово забывается.', 'Аудармасы бар A1–C2 карточкалары. Сөз ұмытыла бастағанда қайталау.'],
      meta: [`${vocabTotal} ${t([ruForm(vocabTotal, RU_WORD), 'сөз'])}`, vocabLearned ? `${t(['выучено', 'жатталды'])} ${vocabLearned}` : ''],
    },
    {
      id: 'book', icon: <BookMarked />, tone: 'orange', title: t(['Книга', 'Кітап']),
      text: ['Повесть на английском: одна глава в день, озвучка, словарик и вопросы.', 'Ағылшынша повесть: күніне бір тарау, дыбыстау, сөздік және сұрақтар.'],
      meta: [`${BOOK.chapters.length} ${t([ruForm(BOOK.chapters.length, ['глава', 'главы', 'глав']), 'тарау'])}`, 'B1 → B2'],
    },
    {
      id: 'podcast', icon: <Radio />, tone: 'pink', title: 'SQUAD Radio',
      text: ['Подкасты как радио-эфир: два ведущих, британское произношение, живые субтитры и вопросы.', 'Радио эфир сияқты подкастер: екі жүргізуші, британ айтылымы, тірі субтитрлер және сұрақтар.'],
      meta: [`${PODCASTS.length} ${t([ruForm(PODCASTS.length, ['выпуск', 'выпуска', 'выпусков']), 'шығарылым'])}`, t(['Бесплатно', 'Тегін'])],
    },
    {
      id: 'songs', icon: <Music />, tone: 'yellow', title: 'SQUAD Songs',
      text: ['Английский через песни: караоке, игра «впиши слово на слух» и «спой сам» в микрофон.', 'Ән арқылы ағылшын: караоке, «тыңдап сөзді жаз» ойыны және микрофонға «өзің айт».'],
      meta: [`${SONGS.length} ${t([ruForm(SONGS.length, ['песня', 'песни', 'песен']), 'ән'])}`, t(['Бесплатно', 'Тегін'])],
    },
    {
      id: 'calc', icon: <Calculator />, tone: 'yellow', title: t(['Калькулятор баллов', 'Балл калькуляторы']),
      text: ['Общий балл по четырём секциям и сколько не хватает до цели.', 'Төрт бөлім бойынша жалпы балл және мақсатқа қанша жетпейтіні.'],
      meta: [t(['Бесплатно', 'Тегін'])],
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
        'Да. Блок «Английский с нуля» начинается с порядка слов и глагола to be, а все объяснения идут на русском и казахском. Диагностика поставит тебя на ступень A1 и соберёт план. Путь с нуля до высокого балла занимает много месяцев регулярных занятий — курс даёт маршрут, но проходить его нужно тебе.',
        'Иә. «Ағылшын тілі нөлден» блогы сөз тәртібі мен to be етістігінен басталады, ал барлық түсіндірме қазақ және орыс тілдерінде беріледі. Диагностика сені A1 сатысына қойып, жоспар құрады. Нөлден жоғары балға дейінгі жол көп айлық тұрақты дайындықты қажет етеді — курс бағытты береді, бірақ оны өтетін өзіңсің.',
      ],
    ],
    [
      ['Как работает AI-экзаменатор?', 'AI-емтихан алушы қалай жұмыс істейді?'],
      [
        `Он читает твоё эссе или текст устного ответа и оценивает по официальным критериям IELTS, показывает ошибки и исправленный вариант. Это ориентир для подготовки, а не официальный балл. Бесплатно после входа в аккаунт: ${IELTS_FREE_AI_CHECKS} ${ruForm(IELTS_FREE_AI_CHECKS, RU_CHECK)}.`,
        `Ол эссеңді немесе ауызша жауабыңның мәтінін оқып, IELTS-тің ресми критерийлері бойынша бағалайды, қателерді және түзетілген нұсқаны көрсетеді. Бұл — ресми балл емес, дайындыққа арналған бағдар. Аккаунтқа кіргеннен кейін ${IELTS_FREE_AI_CHECKS} тексеру тегін.`,
      ],
    ],
    [
      ['Задания взяты из настоящего экзамена?', 'Тапсырмалар нағыз емтиханнан алынған ба?'],
      [
        'Нет: экзаменационные материалы защищены авторским правом. Все тексты, записи и вопросы написаны для этого курса в точном формате IELTS. Для полных пробных тестов используй официальные сборники Cambridge IELTS и материалы на ielts.org.',
        'Жоқ: емтихан материалдары авторлық құқықпен қорғалған. Барлық мәтін, жазба және сұрақ осы курс үшін IELTS-тің дәл форматында жазылған. Толық сынақ тесттері үшін Cambridge IELTS ресми жинақтары мен ielts.org материалдарын пайдалан.',
      ],
    ],
    [
      ['Как оплатить и когда откроется доступ?', 'Қалай төлеймін және қолжетімділік қашан ашылады?'],
      [
        'Перевод на Kaspi, затем чек в WhatsApp с e-mail из приложения. Доступ открывает куратор вручную, поэтому это происходит не мгновенно. Оплата разовая, без подписки.',
        'Kaspi-ге аударым, содан кейін қолданбадағы e-mail көрсетілген чекті WhatsApp-қа жібересің. Қолжетімділікті куратор қолмен ашады, сондықтан бұл бірден болмайды. Төлем бір реттік, жазылымсыз.',
      ],
    ],
    [
      ['Сохраняется ли прогресс?', 'Прогресс сақтала ма?'],
      [
        'Да: на устройстве сразу, а после входа в аккаунт — и в облаке, так что можно продолжить с другого телефона или компьютера.',
        'Иә: құрылғыда бірден, ал аккаунтқа кіргеннен кейін бұлтта да сақталады, сондықтан басқа телефоннан немесе компьютерден жалғастыруға болады.',
      ],
    ],
  ];

  return (
    <div className="il">
      <div className="il-view">
        {/* ---------- Hero ---------- */}
        <header className="il-hero">
          <div className="il-hero-copy">
            <div className="il-between" style={{ width: '100%' }}>
              <span className="il-chip il-chip--tone" data-tone="yellow">
                <Sparkles aria-hidden="true" /> IELTS · A1 → C2
              </span>
              <LangToggle />
            </div>
            <h1 className="il-h1">
              {t(['IELTS: от первого слова до ', 'IELTS: алғашқы сөзден '])}
              <span className="b-hl b-hl--pink b-hl--sweep">band 8+</span>
              {t(['', ' дейін'])}
            </h1>
            <p className="il-lead">
              {t([
                'Диагностика ставит тебя на нужную ступень. Уроки объясняют стратегию на русском и казахском. Тренажёры дают практику на время, а AI-экзаменатор проверяет письмо и речь по критериям IELTS.',
                'Диагностика сені қажет сатыға қояды. Сабақтар стратегияны қазақ және орыс тілдерінде түсіндіреді. Тренажёрлар уақытпен жаттықтырады, ал AI-емтихан алушы жазуың мен сөйлеуіңді IELTS критерийлері бойынша тексереді.',
              ])}
            </p>
            <div className="il-btn-row" style={{ position: 'relative' }}>
              {diagnostic && next ? (
                <button type="button" className="b-btn" onClick={() => openLesson(next)}>
                  <Play size={18} aria-hidden="true" /> {t(['Продолжить обучение', 'Оқуды жалғастыру'])}
                </button>
              ) : (
                <button type="button" className="b-btn" onClick={() => go({ name: 'diagnostic' })}>
                  <Target size={18} aria-hidden="true" /> {t(['Узнать свой уровень · 7 минут', 'Деңгейімді білу · 7 минут'])}
                </button>
              )}
              <button type="button" className="b-btn b-btn--ghost" onClick={() => programRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                {t(['Программа курса', 'Курс бағдарламасы'])}
              </button>
              {!diagnostic && (
                <span className="b-note" style={{ position: 'absolute', left: 8, top: '100%', marginTop: 14, color: 'var(--b-yellow-fg)' }} aria-hidden="true">
                  <Doodle shape="arrow-curl" size={54} style={{ transform: 'scaleY(-1) rotate(20deg)' }} />
                  {t(['бесплатно', 'тегін'])}
                </span>
              )}
            </div>
            <div className="il-chips" style={{ marginTop: diagnostic ? 0 : 44 }}>
              <span className="il-chip">{LESSONS.length} {t([ruForm(LESSONS.length, RU_LESSON), 'сабақ'])}</span>
              <span className="il-chip">6 {t(['тренажёров', 'тренажёр'])}</span>
              <span className="il-chip"><Bot aria-hidden="true" /> {t(['AI-экзаменатор', 'AI-емтихан алушы'])}</span>
              <span className="il-chip">ҚАЗ · РУС</span>
              {access.hasAccess && <span className="il-chip il-chip--ok"><ShieldCheck aria-hidden="true" /> {t(['Полный курс открыт', 'Толық курс ашық'])}</span>}
            </div>
          </div>
          <Ladder progress={progress} />
        </header>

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

        {/* ---------- Trainers ---------- */}
        <section className="il-stack--lg" aria-labelledby="il-tools-title">
          <div className="il-stack">
            <h2 className="il-h2" id="il-tools-title">
              {t(['Тренажёры: ', 'Тренажёрлар: '])}
              <Annot mark="underline" color="var(--b-pink)">{t(['практика на время', 'уақытпен практика'])}</Annot>
            </h2>
            <p className="il-muted">{t(['Первое задание каждого тренажёра открыто бесплатно.', 'Әр тренажёрдің алғашқы тапсырмасы тегін ашық.'])}</p>
          </div>
          <div className="il-tools">
            {tools.map((tool) => (
              <button key={tool.id} type="button" className="il-tool" data-tone={tool.tone} onClick={() => go({ name: tool.id })}>
                <span className="il-tool-icon" aria-hidden="true">{tool.icon}</span>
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

      <Marquee
        tone="pink"
        label={t(['Метод курса', 'Курс әдісі'])}
        items={[t(['ДИАГНОСТИКА', 'ДИАГНОСТИКА']), t(['СТРАТЕГИЯ', 'СТРАТЕГИЯ']), t(['ТРЕНАЖЁР', 'ТРЕНАЖЁР']), t(['РАЗБОР ОШИБОК', 'ҚАТЕЛЕРДІ ТАЛДАУ']), t(['ПОВТОР', 'ҚАЙТАЛАУ'])]}
      />

      {/* ---------- Program ---------- */}
      <section className="il-stack--lg" ref={programRef} aria-labelledby="il-program-title" style={{ scrollMarginTop: 90 }}>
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
            <strong>{t(['Стратегия', 'Стратегия'])}</strong>
            <p>{t(['Короткий урок: как решать этот тип заданий и где ловушки.', 'Қысқа сабақ: осы тапсырма түрін қалай шешу керек және тұзақтар қайда.'])}</p>
          </div>
          <div data-tone="green">
            <strong>{t(['Тренажёр на время', 'Уақытпен тренажёр'])}</strong>
            <p>{t(['Задание в формате экзамена с таймером сразу после урока.', 'Сабақтан кейін бірден таймері бар емтихан форматындағы тапсырма.'])}</p>
          </div>
          <div data-tone="blue">
            <strong>{t(['Разбор ошибок', 'Қателерді талдау'])}</strong>
            <p>{t(['Объяснение каждого ответа и оценка письма и речи по критериям.', 'Әр жауаптың түсіндірмесі және жазу мен сөйлеуді критерий бойынша бағалау.'])}</p>
          </div>
        </div>
      </section>

      {/* ---------- Offer ---------- */}
      {!access.hasAccess && <IeltsOffer access={access} checking={checking} onCheck={() => refreshAccess(true)} />}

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
            `В полном курсе дополнительно — уроков: ${paidCount(LESSONS)}, заданий Reading и Listening: ${paidCount(READING_SETS) + paidCount(LISTENING_SETS)}, заданий Writing: ${paidCount(WRITING_TASKS)}, тем Speaking: ${paidCount(SPEAKING_TOPICS)}.`,
            `Толық курста қосымша — сабақ: ${paidCount(LESSONS)}, Reading мен Listening тапсырмасы: ${paidCount(READING_SETS) + paidCount(LISTENING_SETS)}, Writing тапсырмасы: ${paidCount(WRITING_TASKS)}, Speaking тақырыбы: ${paidCount(SPEAKING_TOPICS)}.`,
          ])}
        </p>
      </section>

      {toast}
    </div>
  );
}
