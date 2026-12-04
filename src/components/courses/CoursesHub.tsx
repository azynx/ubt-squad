import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  BookOpen,
  Layers,
  Compass,
  Crown,
  Globe2,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShieldAlert,
  Languages,
  NotebookPen,
  Terminal,
  Flame,
  Search
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUBJECTS } from '../../data/subjects/registry';
import { OPEN_SUBJECT_KEY } from '../../features/subjectHub/routing';
import { ST_SUBJECT_KEY } from '../../features/stCurator/StCuratorMain';
import { SUBJECT_COLORS } from '../../features/subjects/SubjectsFolder';
import { checkAliCourseAccess, checkDjtCourseAccess } from '../../utils/courseAccess';
import { checkIeltsAccess } from '../../features/ielts/access';
import { formatPrice, IELTS_PRICE_KZT } from '../../features/ielts/config';
import { usePro } from '../../features/unt/gate';
import { useShellLanguage } from '../shell/navigation';
import { FreeCourse, CourseFilterCategory } from './types';
import { FreeCourseCard } from './FreeCourseCard';
import { FreeCourseFeatured } from './FreeCourseFeatured';
import { FreeCourseGrid } from './FreeCourseGrid';

const KAZAKHSTAN_HISTORY_COVER = '/story/covers/kazakhstan-history-cover.jpg';
const MATH_LITERACY_COVER = '/story/covers/math-literacy-cover.jpg';

export const CoursesHub: React.FC = () => {
  const { currentUser, setActiveTab } = useApp();
  const { pro: hasPro } = usePro();

  const [hasAliAccess, setHasAliAccess] = useState(false);
  const [hasDjtAccess, setHasDjtAccess] = useState(false);
  const [hasIeltsAccess, setHasIeltsAccess] = useState(false);
  const [language] = useShellLanguage();
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [activeFilter, setActiveFilter] = useState<CourseFilterCategory>('all');
  const [subjectFilter, setSubjectFilter] = useState<'all' | 'mandatory' | 'profile'>('all');
  const [subjectSearch, setSubjectSearch] = useState('');
  const [loadingAccess, setLoadingAccess] = useState(true);

  const visibleSubjects = SUBJECTS.filter((s) => {
    if (subjectFilter === 'mandatory' && !s.mandatory) return false;
    if (subjectFilter === 'profile' && s.mandatory) return false;
    const q = subjectSearch.trim().toLowerCase();
    if (q && !s.kk.toLowerCase().includes(q) && !s.ru.toLowerCase().includes(q)) return false;
    return true;
  });

  const openSubjectTextbook = (id: string) => {
    try { sessionStorage.setItem(OPEN_SUBJECT_KEY, id); } catch {}
    setActiveTab('subjects');
  };

  const openSubjectSt = (id: string) => {
    try { sessionStorage.setItem(ST_SUBJECT_KEY, id); } catch {}
    setActiveTab('st_curator');
  };

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      checkAliCourseAccess(currentUser).catch(() => ({ hasAccess: false })),
      checkDjtCourseAccess(currentUser).catch(() => ({ hasAccess: false })),
    ])
      .then(([aliRes, djtRes]) => {
        if (isMounted) {
          setHasAliAccess(aliRes?.hasAccess || false);
          setHasDjtAccess(djtRes?.hasAccess || false);
          setLoadingAccess(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setLoadingAccess(false);
        }
      });

    checkIeltsAccess()
      .then((res) => isMounted && setHasIeltsAccess(res.hasAccess))
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  // 1. Unified Free Courses Definitions
  const freeCourses: FreeCourse[] = [
    {
      id: 'history_trainer',
      title: 'Қазақстан тарихы',
      subtitle: 'Дәуірлер бойынша 1000+ тест',
      theme: 'crimson',
      coverImage: KAZAKHSTAN_HISTORY_COVER,
      coverAlt: 'Қазақстан тарихы тренажері',
      badges: [
        { label: 'ТЕГІН', variant: 'free' },
        { label: 'ТРЕНАЖЕР', variant: 'type' },
        { label: 'ҰБТ 2026', variant: 'level' },
        { label: 'Профильдік пән', variant: 'highlight' }
      ],
      description:
        'Ежелгі дәуірден жаңа заманға дейінгі толық сұрақтар қоры. Қателермен жұмыс, дәуірлік талдау және деңгейлік жаттығулар.',
      lessonCount: '4 дәуір · 1200+ сұрақ',
      estimatedTime: 'Күнделікті 15 мин',
      difficulty: 'Барлық деңгей',
      progress: {
        completed: 0,
        total: 1200,
        percent: 0,
        hasStarted: false,
        label: 'Жаттығу дайын'
      },
      ctaText: 'Жаттығуды бастау',
      ctaContinueText: 'Жалғастыру',
      secondaryInfo: '100% тегін жаттығу · Қателер банкі',
      category: 'trainer',
      onAction: () => setActiveTab('history')
    },
    {
      id: 'math_trainer',
      title: 'Математикалық сауаттылық',
      subtitle: 'Логика, графиктер & есептер',
      theme: 'violet',
      coverImage: MATH_LITERACY_COVER,
      coverAlt: 'Математикалық сауаттылық тренажері',
      badges: [
        { label: 'ТЕГІН', variant: 'free' },
        { label: 'ТРЕНАЖЕР', variant: 'type' },
        { label: 'Логика', variant: 'level' },
        { label: 'Міндетті пән', variant: 'highlight' }
      ],
      description:
        'Сандық заңдылықтар, комбинаторика, геометрия және мәтіндік есептер. Әр есептің толық түсіндірмесі мен жылдам шешу алгоритмдері.',
      lessonCount: '4 бөлім · 600+ есеп',
      estimatedTime: 'Күнделікті 15 мин',
      difficulty: 'Міндетті пән',
      progress: {
        completed: 0,
        total: 600,
        percent: 0,
        hasStarted: false,
        label: 'Жаттығу дайын'
      },
      ctaText: 'Есептерді шығару',
      ctaContinueText: 'Жалғастыру',
      secondaryInfo: 'Формулалар мен логикалық алгоритмдер',
      category: 'trainer',
      onAction: () => setActiveTab('math')
    },
    {
      id: 'mock_unt_simulator',
      title: 'Пробный ҰБТ тренажері',
      subtitle: '120 сұрақ нақты сынақ',
      theme: 'emerald',
      coverImage: '/history-media/foundation-hero-768.webp',
      coverAlt: 'Пробный ҰБТ симуляторы',
      badges: [
        { label: 'ТЕГІН', variant: 'free' },
        { label: 'СИМУЛЯТОР', variant: 'type' },
        { label: '120 сұрақ', variant: 'level' },
        { label: 'Толық емтихан', variant: 'highlight' }
      ],
      description:
        'Ресми ҰБТ форматындағы толық сынақ. Шынайы уақытпен 240 минуттық таймер, 140 баллдық шкала және қателер бойынша терең талдау.',
      lessonCount: '5 пән · 120 сұрақ',
      estimatedTime: '240 мин сынақ',
      difficulty: 'Емтихан деңгейі',
      progress: {
        completed: 0,
        total: 120,
        percent: 0,
        hasStarted: false,
        label: 'Симулятор дайын'
      },
      ctaText: 'Тест тапсыру',
      ctaContinueText: 'Жалғастыру',
      secondaryInfo: 'Ресми балл есебі · Толық талдау',
      category: 'simulator',
      onAction: () => setActiveTab('mock_unt')
    },
    {
      id: 'feynman_lab',
      title: 'Фейнман зертханасы',
      subtitle: 'Түсіндіру арқылы меңгеру',
      theme: 'purple',
      coverImage: MATH_LITERACY_COVER,
      coverAlt: 'Фейнман зертханасы',
      badges: [
        { label: 'ТЕГІН', variant: 'free' },
        { label: 'ИНТЕРАКТИВ', variant: 'type' },
        { label: 'AI Лаб', variant: 'level' },
        { label: 'Белсенді есте сақтау', variant: 'highlight' }
      ],
      description:
        'Кез келген күрделі ұғымды немесе тарихи заңды өз сөзіңмен түсіндір. Кемшіліктер мен түсініксіз жерлерді лезде анықта.',
      lessonCount: 'Барлық тақырып',
      estimatedTime: '5–10 мин',
      difficulty: 'Әдістеме',
      progress: {
        completed: 0,
        total: 10,
        percent: 0,
        hasStarted: false,
        label: 'Сессия бастау'
      },
      ctaText: 'Зертханаға кіру',
      ctaContinueText: 'Жалғастыру',
      secondaryInfo: 'Түсіндіру арқылы 3 есе тез жаттау',
      category: 'simulator',
      onAction: () => setActiveTab('feynman')
    }
  ];

  // Featured Course
  const featuredCourse = freeCourses.find((c) => c.isFeatured) || freeCourses[0];

  // Filtered courses for the main grid
  const filteredCourses = freeCourses.filter((course) => {
    if (activeFilter === 'all') return true;
    return course.category === activeFilter;
  });

  return (
    <div className="w-full min-w-0 max-w-full overflow-x-hidden space-y-8 sm:space-y-10 pb-20 animate-in fade-in duration-300">
      {/* 1. PAGE HEADER */}
      <header className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SQUAD Оқу кеңістігі</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
            Курстар мен тренажерлар
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed font-medium">
            ҰБТ 2026-ға арналған кинематографиялық интерактивті оқиғалар, Duolingo форматындағы жаттығулар және толық тегін тренажерлар базасы.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-semibold text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              7 Тегін курс & құрал
            </span>
            <span className="text-slate-600">·</span>
            <span>Бірыңғай жүйе</span>
            <span className="text-slate-600">·</span>
            <span>Прогресс сақталады</span>
          </div>

          <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-amber-200">
              <strong>{tr('Жаңа:', 'Новое:')}</strong> {tr('Барлық 16 мектеп пәні (5–11 сынып), 3D СТ Куратор және кәсіби PDF-Гид!', 'Все 16 предметов (5–11 класс · 566 §), 3D СТ Куратор и PDF-инструкция!')}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab('st_curator')}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>{tr('📞 Сабақ тапсыру · РЕКС', '📞 Сдать СТ · РЕКС')}</span>
              </button>
              <button
                onClick={() => setActiveTab('platform_guide')}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{tr('📄 Гид · Қайда басу (PDF)', '📄 Гид · Куда нажать (PDF)')}</span>
              </button>
              <button
                onClick={() => setActiveTab('library')}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{tr('Кітапхана', 'Библиотека')}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 1.5 ALL 16 SCHOOL & UNT SUBJECTS SHOWCASE (5-11 GRADE TEXTBOOKS + 1-CLICK ST CURATOR) */}
      <section className="space-y-4" aria-label={tr('Барлық 16 пән', 'Все 16 предметов ЕНТ')}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-400">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{tr('5–11 СЫНЫП · 566 ПАРАГРАФ · 6 883 ФАКТ', '5–11 КЛАСС · 566 ПАРАГРАФОВ · 6 883 ФАКТА')}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
              {tr('Барлық 16 мектеп және ҰБТ пәндері', 'Все 16 школьных и ЕНТ предметов')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {([
              ['all', tr('Барлығы (16)', 'Все (16)')],
              ['mandatory', tr('Міндетті (3)', 'Обязательные (3)')],
              ['profile', tr('Бейіндік (13)', 'Профильные (13)')],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubjectFilter(id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  subjectFilter === id
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800/80 text-slate-300 border border-slate-700 hover:border-amber-400/50'
                }`}
              >
                {label}
              </button>
            ))}
            <label className="relative flex items-center w-full sm:w-52 min-w-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={subjectSearch}
                onChange={(e) => setSubjectSearch(e.target.value)}
                placeholder={tr('Пән іздеу…', 'Поиск предмета…')}
                className="w-full min-w-0 pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {visibleSubjects.map((s) => {
            const color = SUBJECT_COLORS[s.color] || '#f3c969';
            return (
              <div
                key={s.id}
                className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-400/50 p-4 flex flex-col justify-between gap-3 transition-all"
                style={{ boxShadow: `inset 0 3px 0 0 ${color}` }}
              >
                <div className="flex items-start gap-3">
                  <span
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
                    style={{ background: `${color}22`, border: `1px solid ${color}55` }}
                    aria-hidden="true"
                  >
                    {s.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <strong className="text-sm font-extrabold text-white leading-tight">
                        {language === 'ru' ? s.ru : s.kk}
                      </strong>
                      {s.mandatory && (
                        <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                          {tr('Міндетті', 'Обяз.')}
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-slate-400 mt-1">
                      {s.gradeSpan || '5–11'} · {s.textbookLessonCount ? `${s.textbookLessonCount} §` : tr('Толық курс', 'Полный курс')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => openSubjectTextbook(s.id)}
                    className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-[11.5px] flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{tr('Оқулық', 'Учебник')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openSubjectSt(s.id)}
                    className="px-2.5 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-slate-950 border border-amber-400/35 font-extrabold text-[11.5px] flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>{tr('СТ Тапсыру', 'Сдать СТ')}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. FEATURED COURSE SECTION */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-black text-white uppercase tracking-wider">
              Таңдаулы басты курс
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            Жаңа маусым қолжетімді
          </span>
        </div>

        <FreeCourseFeatured course={featuredCourse} />
      </section>

      {/* 3. FREE COURSES CATALOG SECTION */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-400" />
              <h2 className="text-base sm:text-lg font-black text-white">
                Барлық тегін курстар
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Бірыңғай премиум форматтағы оқу бағдарламалары
            </p>
          </div>

          {/* Functional interactive category filters */}
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Барлығы ({freeCourses.length})
            </button>
            <button
              onClick={() => setActiveFilter('trainer')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === 'trainer'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Пәндік жаттығу (2)
            </button>
            <button
              onClick={() => setActiveFilter('simulator')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === 'simulator'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Симулятор & Лаб (2)
            </button>
          </div>
        </div>

        {/* Unified Free Courses Grid */}
        <FreeCourseGrid
          courses={filteredCourses}
          emptyMessage="Бұл санатта курстар табылмады."
        />
      </section>

      {/* 4. SQUAD AUTHOR / PRO COURSES (ALI & DJT) */}
      <section className="space-y-4 pt-4 border-t border-slate-800/80">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400" />
              <h3 className="text-base sm:text-lg font-black text-white">
                SQUAD Авторлық арнайы курстары
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Тереңдетілген видео-дәрістер, Duolingo стиліндегі конспекттер және жеке кураторлық
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {/* Python Studio: 0 -> GameDev & AI (first 2 lessons free, full course in Pro) */}
          <div className="group relative md:col-span-2 rounded-3xl bg-slate-900 border border-cyan-500/45 hover:border-cyan-400 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all shadow-xl">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-500 text-slate-950 flex items-center justify-center font-black">
                  <Terminal className="w-7 h-7 stroke-[2.5]" />
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-black uppercase tracking-wider">
                  {tr('Ірі жаңарту · Python Studio', 'Крупное обновление · Python Studio')}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black">
                  {hasPro ? (
                    <><CheckCircle2 className="w-3.5 h-3.5" /> {tr('Pro ашық · 8 әлем, 20 сабақ', 'Открыто в Pro · 8 миров, 20 уроков')}</>
                  ) : (
                    tr('1–2 сабақ тегін · Толық курс Pro-да', 'Уроки 1–2 бесплатно · Полный курс в Pro')
                  )}
                </span>
              </div>
              <h4 className="text-xl sm:text-2xl font-black text-white group-hover:text-cyan-300 transition-colors">
                {tr('Python бағдарламалау: 0 → Ойындар & ИИ', 'Программирование на Python: 0 → Игры и ИИ')}
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                {tr(
                  'Платформа ішіндегі тікелей код редакторы (IDE), жады отладчигі, авто-тесттер, ҰБТ Информатика алгоритмдері, Canvas + Snake/Pong ойындарын жасау және Machine Learning / NLP ИИ зертханасы.',
                  'Живая Python IDE прямо на платформе: подсветка кода, пошаговый отладчик, авто-тесты, алгоритмы ЕНТ, создание игр (Canvas / Snake / Pong) и ИИ-лаборатория ML/NLP.',
                )}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('python_course')}
              className="shrink-0 py-3.5 px-6 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer bg-gradient-to-r from-cyan-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950"
            >
              <span>{hasPro ? tr('Python Studio-ға кіру', 'Открыть Python Studio') : tr('Тегін бастау (1–2 сабақ)', 'Начать бесплатно (1–2 урок)')}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>

          {/* SAT: the notebook with the Visual Lab */}
          <div className="group relative md:col-span-2 rounded-3xl bg-slate-900 border border-amber-500/40 hover:border-amber-400 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all shadow-xl">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <div className="w-13 h-13 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black">
                  <NotebookPen className="w-7 h-7 stroke-[2.5]" />
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-black uppercase tracking-wider">
                  {tr('Жаңа курс', 'Новый курс')}
                </span>
              </div>
              <h4 className="text-xl sm:text-2xl font-black text-white group-hover:text-amber-300 transition-colors">SAT prep</h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                {tr(
                  'SAT-қа ағылшынша дайындық: бейімді пробник, шексіз жаттығу, қозғалатын графиктер, 3D фигуралар, миссиялар және қауымдастық.',
                  'Подготовка к SAT на английском: адаптивный пробник, бесконечная практика, подвижные графики, 3D-фигуры, миссии и комьюнити.'
                )}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('sat_prep')}
              className="shrink-0 py-3.5 px-6 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer bg-amber-400 hover:bg-amber-300 text-slate-950"
            >
              <span>{tr('SAT дайындығын ашу', 'Открыть подготовку к SAT')}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>

          {/* IELTS: A1 → C2 (free diagnostic and first lessons, paid full course) */}
          <div className="group relative md:col-span-2 rounded-3xl bg-slate-900 border border-pink-500/40 hover:border-pink-400 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all shadow-xl">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <div className="w-13 h-13 rounded-2xl bg-pink-400 text-slate-950 flex items-center justify-center font-black">
                  <Languages className="w-7 h-7 stroke-[2.5]" />
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-xl bg-pink-500/20 border border-pink-500/40 text-pink-300 text-xs font-black uppercase tracking-wider">
                  {tr('Жаңа курс', 'Новый курс')}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black">
                  {hasIeltsAccess ? (
                    <><CheckCircle2 className="w-3.5 h-3.5" /> {tr('Толық курс ашық', 'Полный курс открыт')}</>
                  ) : (
                    tr('Диагностика мен алғашқы сабақтар тегін', 'Диагностика и первые уроки бесплатно')
                  )}
                </span>
              </div>
              <h4 className="text-xl sm:text-2xl font-black text-white group-hover:text-pink-300 transition-colors">
                IELTS · A1 → C2
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                {tr(
                  'Нөлден band 8+ дейінгі саты: деңгей диагностикасы мен жеке жоспар, қазақ және орыс тілдеріндегі 32 сабақ, Reading, Listening, Writing, Speaking тренажёрлары және AI-емтихан алушы.',
                  'Лестница с нуля до band 8+: диагностика уровня и личный план, 32 урока на казахском и русском, тренажёры Reading, Listening, Writing, Speaking и AI-экзаменатор.'
                )}
              </p>
              <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-300 font-medium">
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">🎯 {tr('Деңгей диагностикасы', 'Диагностика уровня')}</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">🤖 {tr('AI-емтихан алушы', 'AI-экзаменатор')}</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">🎧 {tr('6 тренажёр', '6 тренажёров')}</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">ҚАЗ · РУС</span>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('ielts_course')}
              className="shrink-0 py-3.5 px-6 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer bg-emerald-500 hover:bg-emerald-400 text-slate-950"
            >
              <span>
                {hasIeltsAccess
                  ? tr('Курсқа кіру', 'Войти в курс')
                  : tr(`Тегін бастау · толық курс ${formatPrice(IELTS_PRICE_KZT)}`, `Начать бесплатно · полный курс ${formatPrice(IELTS_PRICE_KZT)}`)}
              </span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>

          {/* Course 1: ⭐ Әлидің авторлық курсы */}
          <div className="group relative rounded-3xl bg-slate-900 border border-amber-500/30 hover:border-amber-400 p-6 flex flex-col justify-between transition-all shadow-xl hover:shadow-amber-500/10">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
                  <Crown className="w-7 h-7 stroke-[2.5]" />
                </div>
                <div>
                  {hasAliAccess ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Қолжетімді</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-black">
                      <Lock className="w-3.5 h-3.5" />
                      <span>500 ₸</span>
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                    👑 Авторлық курс
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="text-[11px] text-slate-400">Қазақстан тарихы</span>
                </div>
                <h4 className="text-xl font-black text-white group-hover:text-amber-300 transition-colors">
                  Әлидің авторлық курсы
                </h4>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed font-medium">
                  6 және 10 сынып бағдарламасы толық қамтылған. Duolingo стиліндегі интерактивті сабақтар, видео-дәрістер, Фейнман зертханасы, қателер банкі және авторлық тесттер.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] text-slate-300 font-medium">
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">
                  📚 6 & 10 сыныптар
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">
                  🎬 Видео-дәрістер
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">
                  🧠 Фейнман әдісі
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">
                  ⚡ Пробный ҰБТ
                </span>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800 mt-6">
              <button
                onClick={() => setActiveTab('ali_course')}
                className={`w-full py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer ${
                  hasAliAccess
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                    : 'bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 shadow-amber-500/20'
                }`}
              >
                <span>{hasAliAccess ? 'Курсқа кіру' : 'Курсты ашу — 500 ₸'}</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>

          {/* Course 2: 📘 JZT / Алинұр курсы */}
          <div className="group relative rounded-3xl bg-slate-900 border border-sky-500/30 hover:border-sky-400 p-6 flex flex-col justify-between transition-all shadow-xl hover:shadow-sky-500/10">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white flex items-center justify-center font-black shadow-lg shadow-sky-500/20 group-hover:scale-105 transition-transform">
                  <Globe2 className="w-7 h-7 stroke-[2.5]" />
                </div>
                <div>
                  {hasDjtAccess ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Қолжетімді</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-500/20 border border-sky-500/40 text-sky-300 text-xs font-black">
                      <Lock className="w-3.5 h-3.5" />
                      <span>599 ₸</span>
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider">
                    🌍 Жүйелі курс
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="text-[11px] text-slate-400">Дүниежүзі тарихы</span>
                </div>
                <h4 className="text-xl font-black text-white group-hover:text-sky-300 transition-colors">
                  JZT / Алинұр ДЖТ курсы
                </h4>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed font-medium">
                  Дүниежүзі тарихы (4 кезең): Ежелгі заман, Орта ғасырлар, Жаңа заман және Қазіргі заман. Duolingo интерактивті форматы, видео-сабақтар, flashcards карточкалары және сынақтар.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] text-slate-300 font-medium">
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">
                  🏛️ 4 Тарихи кезең
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">
                  🃏 Flashcards
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">
                  🎥 Видеолар
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-800">
                  ❤️ 5 өмір (Duolingo)
                </span>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800 mt-6">
              <button
                onClick={() => setActiveTab('djt_course')}
                className={`w-full py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer ${
                  hasDjtAccess
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                    : 'bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-400 hover:to-blue-400 text-slate-950 shadow-sky-500/20'
                }`}
              >
                <span>{hasDjtAccess ? 'Курсқа кіру' : 'Курсты ашу — 599 ₸'}</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
