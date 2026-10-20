import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { configuration, studySubject } from '../../data/study/subjectCatalog';
import { QuizModal } from '../QuizModal';
import {
  Trophy,
  Lightbulb,
  Activity,
  BookOpen,
  CalendarCheck,
  AlertCircle,
  BarChart3,
  Zap,
  Globe,
  Compass,
  Swords,
  Flame,
  Landmark,
  Dna,
  FlaskConical,
  Atom,
  Sparkles
} from 'lucide-react';
import { StudyLanguage } from '../../data/study/subjectCatalog';
import { curriculumSubject } from '../../curriculum/registry';
import { navigateToSubject } from '../../features/subjectHub/routing';

interface SubjectMeta {
  icon: React.ComponentType<{ className?: string }>;
  theme: 'crimson' | 'cyan' | 'emerald' | 'amber' | 'purple' | 'sky';
  tagKk: string;
  tagRu: string;
  readinessKk: string;
  readinessRu: string;
}

const SUBJECT_META: Record<string, SubjectMeta> = {
  history: {
    icon: Landmark,
    theme: 'crimson',
    tagKk: 'Негізгі пән',
    tagRu: 'Базовый предмет',
    readinessKk: 'Тақырыптар мен тесттер',
    readinessRu: 'Темы и тесты'
  },
  math_literacy: {
    icon: Compass,
    theme: 'cyan',
    tagKk: 'Негізгі пән',
    tagRu: 'Базовый предмет',
    readinessKk: 'Логика және формулалар',
    readinessRu: 'Логика и формулы'
  },
  reading_literacy: {
    icon: BookOpen,
    theme: 'emerald',
    tagKk: 'Негізгі пән',
    tagRu: 'Базовый предмет',
    readinessKk: 'Мәтінмен жұмыс',
    readinessRu: 'Работа с текстом'
  },
  biology: {
    icon: Dna,
    theme: 'emerald',
    tagKk: 'Бейіндік пән',
    tagRu: 'Профильный предмет',
    readinessKk: 'Биологиялық заңдар',
    readinessRu: 'Биологические законы'
  },
  chemistry: {
    icon: FlaskConical,
    theme: 'amber',
    tagKk: 'Бейіндік пән',
    tagRu: 'Профильный предмет',
    readinessKk: 'Реакциялар мен есептер',
    readinessRu: 'Реакции и задачи'
  },
  physics: {
    icon: Atom,
    theme: 'purple',
    tagKk: 'Бейіндік пән',
    tagRu: 'Профильный предмет',
    readinessKk: 'Формулалар мен тәжірибе',
    readinessRu: 'Формулы и практика'
  },
  geography: {
    icon: Globe,
    theme: 'sky',
    tagKk: 'Бейіндік пән',
    tagRu: 'Профильный предмет',
    readinessKk: 'Карталар және терминдер',
    readinessRu: 'Карты и термины'
  },
  world_history: {
    icon: Landmark,
    theme: 'crimson',
    tagKk: 'Бейіндік пән',
    tagRu: 'Профильный предмет',
    readinessKk: 'Дүниежүзі хроникасы',
    readinessRu: 'Всемирная хроника'
  },
  english: {
    icon: Globe,
    theme: 'cyan',
    tagKk: 'Бейіндік пән',
    tagRu: 'Профильный предмет',
    readinessKk: 'Грамматика және сөздік',
    readinessRu: 'Грамматика и словарь'
  },
  kazakh_lang: {
    icon: BookOpen,
    theme: 'emerald',
    tagKk: 'Бейіндік пән',
    tagRu: 'Профильный предмет',
    readinessKk: 'Тілдік ережелер',
    readinessRu: 'Языковые правила'
  },
  kazakh_literature: {
    icon: BookOpen,
    theme: 'emerald',
    tagKk: 'Бейіндік пән',
    tagRu: 'Профильный предмет',
    readinessKk: 'Әдеби шығармалар',
    readinessRu: 'Литературные произведения'
  }
};

interface ActionMeta {
  icon: React.ComponentType<{ className?: string }>;
  badgeKk: string;
  badgeRu: string;
  theme: 'gold' | 'cyan' | 'purple' | 'emerald' | 'crimson' | 'blue' | 'rose' | 'orange';
}

const ACTION_META: Record<string, ActionMeta> = {
  courses: {
    icon: BookOpen,
    badgeKk: 'Курстар',
    badgeRu: 'Курсы',
    theme: 'blue'
  },
  feynman: {
    icon: Lightbulb,
    badgeKk: 'AI түсіндіру',
    badgeRu: 'AI метод',
    theme: 'gold'
  },
  flow: {
    icon: Activity,
    badgeKk: 'Оқу лентасы',
    badgeRu: 'Лента',
    theme: 'purple'
  },
  mock_unt: {
    icon: Trophy,
    badgeKk: '140 балл',
    badgeRu: '140 баллов',
    theme: 'blue'
  },
  challenges: {
    icon: Zap,
    badgeKk: 'Жарыс',
    badgeRu: 'Челленджи',
    theme: 'gold'
  },
  mistakes: {
    icon: AlertCircle,
    badgeKk: 'Талдау',
    badgeRu: 'Анализ',
    theme: 'rose'
  },
  progress: {
    icon: BarChart3,
    badgeKk: 'Нәтиже',
    badgeRu: 'Результат',
    theme: 'cyan'
  },
  squad_planner: {
    icon: CalendarCheck,
    badgeKk: 'Жоспар',
    badgeRu: 'План',
    theme: 'emerald'
  },
  ali_course: {
    icon: Landmark,
    badgeKk: 'Тарих курсы',
    badgeRu: 'Курс Истории',
    theme: 'crimson'
  },
  djt_course: {
    icon: Globe,
    badgeKk: 'ДЖТ курсы',
    badgeRu: 'Курс ВИТ',
    theme: 'orange'
  }
};

export function DashboardHome({ language = 'kk' }: { language?: StudyLanguage } = {}) {
  const app = useApp();
  const [bossOpen, setBossOpen] = useState(false);

  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  const subjects = [
    ...new Set([
      ...(app.studyProfile?.profileSubjectIds || []),
      ...(configuration(app.studyProfile?.configurationId || 'standard')?.mandatorySubjectIds || []),
      'history',
      'math_literacy'
    ])
  ];

  const boss = app.questions.find((q) => q.difficulty === 'boss');

  const openSubject = (id: string) => {
    if (id === 'history' || id === 'math_literacy') {
      const tab = id === 'history' ? 'history' : 'math';
      app.setSelectedSubject(tab);
      app.setActiveTab(tab);
    } else {
      app.setActiveTab('courses');
    }
  };

  const actions: Array<[string, string, string]> = [
    ['courses', t('Курстар', 'Курсы'), t('Барлық оқу бағыттары мен тегін сабақтар', 'Все направления и бесплатные уроки')],
    ['feynman', 'Feynman', t('Түсіндіріп үйрен және AI арқылы тексер', 'Учись через объяснение и проверяй с AI')],
    ['flow', 'FLOW', t('Интерактивті оқу лентасы', 'Интерактивная лента подготовки')],
    ['mock_unt', 'Mock UNT', t('ҰБТ симуляторы және 140 баллға дайындық', 'Симулятор ЕНТ и цель на 140 баллов')],
    ['challenges', t('Челлендждер', 'Челленджи'), t('Күнделікті оқу жарысы мен тапсырмалар', 'Ежедневные задания и челленджи')],
    ['mistakes', t('Қателер', 'Ошибки'), t('Қатемен жұмыс және қайталау', 'Работа над ошибками и повторение')],
    ['progress', t('Прогресс', 'Прогресс'), t('Оқу тарихы мен даму статистикасы', 'История обучения и статистика')],
    ['squad_planner', 'SQUAD PLANNER', t('Оқу кестесі мен апталық жоспар', 'Расписание и недельный план')],
    ['ali_course', t('Али курсы', 'Курс Али'), t('Қазақстан тарихының авторлық бағыты', 'Авторский курс по Истории Казахстана')],
    ['djt_course', 'JZT / Алинұр', t('Дүниежүзі тарихының авторлық дайындығы', 'Подготовка по Всемирной истории')]
  ];

  return (
    <section className="study-home" aria-label={t('UBT SQUAD басты беті', 'Главная UBT SQUAD')}>
      {/* 0. KNOWLEDGE WORLDS FEATURED SPOTLIGHT */}
      <div className="kw-glass-card p-6 sm:p-7 relative overflow-hidden mb-6 border border-indigo-500/30">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-widest text-indigo-400">
                UBT SQUAD · KNOWLEDGE WORLDS
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                ЖАҢА ЭКОЖҮЙЕ
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {t('Ғаламдар жүйесі: Шынайы дағдылар әлемі', 'Система Миров: Вселенная реальных навыков')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {t(
                'Информатика, Математика, Қазақстан тарихы және Физика ғаламдары. Түсіну → Қолдану → Дәлелдеу → Есте сақтау циклдік оқу форматы.',
                'Миры Информатики, Математики, Истории Казахстана и Физики. Циклический формат: Понимание → Применение → Доказательство → Память.'
              )}
            </p>
          </div>

          <div className="shrink-0">
            <button
              onClick={() => app.setActiveTab('worlds')}
              className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-indigo-600/30 flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-indigo-200" />
              <span>{t('Ғаламдарға өту →', 'В Миры Знаний →')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 1. CONTINUE LEARNING SECTION (SUBJECTS) */}
      <div className="study-section-header">
        <div className="study-section-title-wrap">
          <div className="study-section-tag">
            <span className="study-tag-dot" />
            <span>{t('СЕНІҢ ДАЙЫНДЫҒЫҢ', 'ТВОЯ ПОДГОТОВКА')}</span>
          </div>
          <h2>{t('Оқуды жалғастыр', 'Продолжай учиться')}</h2>
          <p className="study-section-sub">
            {t(
              'Негізгі және таңдалған пәндер бойынша жаттығулар мен сұрақтар',
              'Упражнения и вопросы по базовым и профильным предметам'
            )}
          </p>
        </div>
      </div>

      <div className="study-grid study-home-subjects">
        {subjects.map((id) => {
          const meta = SUBJECT_META[id] || {
            icon: BookOpen,
            theme: 'cyan' as const,
            tagKk: 'Пән',
            tagRu: 'Предмет',
            readinessKk: 'Пән картасы',
            readinessRu: 'Карта предмета'
          };
          const IconComponent = meta.icon;
          const isSelected = app.studyProfile?.profileSubjectIds.includes(id);
          const kickerLabel = isSelected
            ? t('Таңдалған пән', 'Выбранный предмет')
            : t('Міндетті пән', 'Обязательный предмет');
          const subjectName = studySubject(id)?.name[language] || id;

          return (
            <article
              className={`study-card study-subject-card theme-${meta.theme}`}
              key={id}
              data-subject={id}
            >
              <div className="study-subject-card-top">
                <div className="study-subject-icon-box">
                  <IconComponent className="w-5 h-5" />
                </div>
                <span className="study-kicker">{kickerLabel}</span>
              </div>

              <div className="study-subject-card-body">
                <h3>{subjectName}</h3>
                <p className="study-muted">
                  {curriculumSubject(id) ? t('Тақырыпты таңда, дағдыны жаттықтыр.', 'Выбери тему, отработай навык.') : t('Қолжетімді курстар мен материалдар.', 'Доступные курсы и материалы.')}
                </p>
              </div>

              <div className="study-subject-card-footer">
                <div className="study-subject-status">
                  <span className="study-status-dot" />
                  <span className="study-status-text">
                    {curriculumSubject(id) ? t('Тақырыптар мен дағдылар', 'Темы и навыки') : t(meta.readinessKk, meta.readinessRu)}
                  </span>
                </div>

                <button
                  className="study-subject-cta"
                  onClick={() => curriculumSubject(id) ? navigateToSubject(id, app.setActiveTab) : openSubject(id)}
                >
                  <span>
                    {curriculumSubject(id) ? t('Оқуды жалғастыру →', 'Продолжить обучение →') : t('Курстарды көру →', 'Смотреть курсы →')}
                  </span>
                </button>
              </div>
              {(id === 'history' || id === 'math_literacy') && <button className="study-subject-cta" style={{alignSelf:'flex-start',marginTop:12,fontSize:12}} onClick={()=>openSubject(id)}>{t('Тест жаттығулары →','Практика тестов →')}</button>}
            </article>
          );
        })}
      </div>

      {/* 2. BOSS OF THE DAY SPOTLIGHT */}
      <div className="study-boss-spotlight">
        <article className="study-card study-boss-card">
          <div className="study-boss-inner">
            <div className="study-boss-left">
              <div className="study-boss-badge-row">
                <span className="study-boss-tag">
                  <Swords className="w-4 h-4 text-amber-400" />
                  <span>{t('КҮН СЫНАҒЫ', 'ВЫЗОВ ДНЯ')}</span>
                </span>
                <span className="study-boss-xp-badge">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>+100 XP</span>
                </span>
              </div>

              <h3>BOSS OF THE DAY</h3>

              <p className="study-muted">
                {boss?.topic || t('Күрделі тапсырмалар', 'Сложные задания')}
              </p>
            </div>

            <div className="study-boss-right">
              <button
                className="study-boss-cta"
                onClick={() => (boss ? setBossOpen(true) : app.setActiveTab('challenges'))}
              >
                <span>{t('Сынап көру →', 'Попробовать →')}</span>
              </button>
            </div>
          </div>
        </article>
      </div>

      {/* 3. SQUAD FEATURES SECTION (MINIMALIST & COLORFUL) */}
      <div className="study-section-header study-section-header-features">
        <div className="study-section-title-wrap">
          <div className="study-section-tag">
            <span className="study-tag-dot" />
            <span>{t('ҚҰРАЛДАР ЖӘНЕ ДАЙЫНДЫҚ', 'ИНСТРУМЕНТЫ И ПОДГОТОВКА')}</span>
          </div>
          <h2>{t('SQUAD мүмкіндіктері', 'Возможности SQUAD')}</h2>
          <p className="study-section-sub">
            {t(
              'ҰБТ-ға жүйелі дайындалуға арналған смарт құралдар',
              'Смарт инструменты для системной подготовки к ЕНТ'
            )}
          </p>
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div className="study-grid study-home-actions">
        {actions.map(([tab, label, description]) => {
          const meta = ACTION_META[tab] || {
            icon: Sparkles,
            badgeKk: 'Құрал',
            badgeRu: 'Инструмент',
            theme: 'cyan' as const
          };
          const IconComponent = meta.icon;

          return (
            <article
              className={`study-card study-feature-card theme-${meta.theme}`}
              key={tab}
            >
              <div className="study-feature-top">
                <div className="study-feature-icon-box">
                  <IconComponent className="w-5 h-5" />
                </div>
                <span className="study-feature-badge">
                  {t(meta.badgeKk, meta.badgeRu)}
                </span>
              </div>

              <div className="study-feature-body">
                <h3>{label}</h3>
                <p className="study-muted">{description}</p>
              </div>

              <div className="study-feature-footer">
                <button
                  data-home-tab={tab}
                  className="study-feature-cta"
                  onClick={() => app.setActiveTab(tab)}
                >
                  <span>{t('Ашу →', 'Открыть →')}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Boss Quiz Modal */}
      {bossOpen && boss && (
        <QuizModal
          questions={[boss]}
          title="BOSS OF THE DAY"
          onClose={() => setBossOpen(false)}
        />
      )}
    </section>
  );
}
