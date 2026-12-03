import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Atom,
  BarChart3,
  BookOpen,
  CalendarCheck,
  Compass,
  Copy,
  Crown,
  Dna,
  FlaskConical,
  Globe,
  GraduationCap,
  Landmark,
  Languages,
  Lightbulb,
  NotebookPen,
  Radio,
  School,
  Sparkles,
  Swords,
  Terminal,
  Users,
  Video,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { configuration, studySubject, type StudyLanguage } from '../../data/study/subjectCatalog';
import { curriculumSubject } from '../../curriculum/registry';
import { navigateToSubject } from '../../features/subjectHub/routing';
import { TelegramPromo } from '../promo/TelegramPromo';
import { FounderBirthdayBanner } from '../../features/birthday/FounderBirthdayModal';
import { useAppearance } from '../../design/theme/theme';

const QuizModal = React.lazy(() => import('../QuizModal').then((m) => ({ default: m.QuizModal })));

const SUBJECT_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  history: Landmark,
  world_history: Landmark,
  math_literacy: Compass,
  math: Compass,
  reading_literacy: BookOpen,
  biology: Dna,
  chemistry: FlaskConical,
  physics: Atom,
  geography: Globe,
  english: Globe,
  kazakh_lang: BookOpen,
  kazakh_literature: BookOpen,
};

interface Tool {
  tab: string;
  icon: React.ComponentType<{ className?: string }>;
  kk: [string, string];
  ru: [string, string];
}

// Same destinations as before; badges with invented numbers were removed.
const TOOLS: Tool[] = [
  { tab: 'courses', icon: GraduationCap, kk: ['Курстар', 'Оқу бағыттары мен тегін сабақтар'], ru: ['Курсы', 'Направления и бесплатные уроки'] },
  { tab: 'mock_unt', icon: NotebookPen, kk: ['Пробный ҰБТ', 'ҰБТ форматындағы сынақ'], ru: ['Пробный ЕНТ', 'Тест в формате ЕНТ'] },
  { tab: 'mistakes', icon: AlertCircle, kk: ['Қателер банкі', 'Қатемен жұмыс және қайталау'], ru: ['Банк ошибок', 'Работа над ошибками'] },
  { tab: 'feynman', icon: Lightbulb, kk: ['Фейнман', 'Өз сөзіңмен түсіндір'], ru: ['Фейнман', 'Объясни своими словами'] },
  { tab: 'unt_class', icon: School, kk: ['ҰБТ', 'Мұғаліммен сабақ, кесте, жекпе-жек'], ru: ['ЕНТ', 'Урок с учителем, расписание, дуэль'] },
  { tab: 'flow', icon: Zap, kk: ['FLOW', 'Сұрақтар мен түсіндірмелер лентасы'], ru: ['FLOW', 'Лента вопросов и объяснений'] },
  { tab: 'challenges', icon: Swords, kk: ['Челлендждер', 'Досқа тапсырма жібер'], ru: ['Челленджи', 'Задание другу'] },
  { tab: 'progress', icon: BarChart3, kk: ['Прогресс', 'Жауаптарың бойынша статистика'], ru: ['Прогресс', 'Статистика по ответам'] },
  { tab: 'squad_planner', icon: CalendarCheck, kk: ['Жоспар', 'Оқу кестесі'], ru: ['План', 'Расписание учёбы'] },
];

export function DashboardHome({ language = 'kk' }: { language?: StudyLanguage } = {}) {
  const app = useApp();
  const { resolved: activeTheme, setTheme } = useAppearance();
  const [bossOpen, setBossOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  const subjects = [
    ...new Set([
      ...(app.studyProfile?.profileSubjectIds || []),
      ...(configuration(app.studyProfile?.configurationId || 'standard')?.mandatorySubjectIds || []),
      'history',
      'math_literacy',
    ]),
  ];

  const boss = app.questions.find((q) => q.difficulty === 'boss');

  const openPractice = (id: string) => {
    if (id === 'history' || id === 'math_literacy') {
      const tab = id === 'history' ? 'history' : 'math';
      app.setSelectedSubject(tab);
      app.setActiveTab(tab);
    } else {
      app.setActiveTab('courses');
    }
  };

  const members = app.allMembers?.length ?? 0;
  const copyCode = () => {
    navigator.clipboard?.writeText(app.currentGroup.inviteCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="db-home">
      <div className="db-main">
        <FounderBirthdayBanner />

        {/* 10-Second Visual Compass: Clear "Where to Click" Map */}
        <section
          aria-label={t('Жылдам навигатор', 'Быстрый навигатор')}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: 10,
          }}
        >
          {[
            {
              emoji: '📚',
              title: t('16 Пән · Оқулық', '16 Предметов'),
              sub: t('5–11 сынып · 566 §', '5–11 класс · 566 §'),
              accent: '#5ef2c6',
              action: () => app.setActiveTab('courses'),
            },
            {
              emoji: '🔥',
              title: t('СТ Куратор · Али', 'СТ Куратор · Али'),
              sub: t('Али + Мемы + Голос', 'Али + Мемы + Голос'),
              accent: '#ff7c66',
              action: () => app.setActiveTab('st_curator'),
            },
            {
              emoji: '✦',
              title: 'SQUAD OMNI',
              sub: t('ЖИ-Іздеу & Автопилот', 'ИИ-Поиск & Автопилот'),
              accent: '#7cd4ff',
              action: () => app.setActiveTab('omni'),
            },
            {
              emoji: '📄',
              title: t('Гид · PDF карта', 'Гид · PDF карта'),
              sub: t('Қайда басу керек?', 'Куда нажать?'),
              accent: '#ffe074',
              action: () => app.setActiveTab('platform_guide'),
            },
            {
              emoji: activeTheme === 'newyear' ? '🌙' : '❄️',
              title: activeTheme === 'newyear' ? t('Қараңғы тема', 'Тёмная тема') : t('Жаңа жыл 3D', 'Новогодняя 3D'),
              sub: activeTheme === 'newyear' ? t('Стандартқа оралу', 'Вернуть стандарт') : t('Қар мен шұғыла!', 'Снегопад + огни!'),
              accent: '#a5e8ff',
              action: () => setTheme(activeTheme === 'newyear' ? 'dark' : 'newyear'),
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={card.action}
              style={{
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: 18,
                border: `1.5px solid ${card.accent}55`,
                background: `linear-gradient(145deg, ${card.accent}16, rgba(16,16,18,0.86))`,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                cursor: 'pointer',
              }}
            >
              <span style={{ fontSize: 22, lineHeight: 1 }} aria-hidden="true">{card.emoji}</span>
              <span style={{ display: 'grid', gap: 2 }}>
                <strong style={{ fontSize: 13, fontWeight: 900 }}>{card.title}</strong>
                <small style={{ fontSize: 11, color: 'rgba(255,255,255,0.72)' }}>{card.sub}</small>
              </span>
            </button>
          ))}
        </section>

        <TelegramPromo />
        {/* SQUAD OMNI 1.0 Cosmic Launch Banner */}
        <section
          aria-label="SQUAD OMNI 1.0"
          style={{
            background: 'radial-gradient(circle at 85% 20%, rgba(96,165,250,0.22), transparent 50%), #05070e',
            border: '2.5px solid #111111',
            borderRadius: 20,
            boxShadow: '-8px 6px 0 0 #ff6a2b, 6px 6px 0 0 #3b82f6',
            padding: '16px 20px',
            color: '#f8fafc',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div style={{ maxWidth: 460 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 900, letterSpacing: '0.08em', color: '#fde68a', textTransform: 'uppercase' }}>
              <Sparkles size={13} /> {t('ЖАҢА ЖИ МОДЕЛЬ · Astra × Gemini', 'НОВАЯ ИИ-МОДЕЛЬ · Astra × Gemini')}
            </div>
            <h2 style={{ margin: '4px 0', fontSize: 20, fontWeight: 900, color: '#ffffff' }}>
              SQUAD OMNI 1.0 ✦
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: '#cbd5e1', lineHeight: 1.45 }}>
              {t(
                'Есепті фотодан шешеді, тірі график сызады, қатеңді біледі және экранды дауыспен басқарады.',
                'Решает задачи по фото, строит интерактивные графики, помнит твои ошибки и управляет платформой за тебя.',
              )}
            </p>
          </div>
          <button
            type="button"
            className="b-btn"
            style={{ background: 'linear-gradient(90deg, #60a5fa, #fde68a)', color: '#111111' }}
            onClick={() => app.setActiveTab('omni')}
          >
            <Sparkles size={16} aria-hidden="true" />
            <span>{t('OMNI-ді ашу', 'Запустить OMNI ✦')}</span>
          </button>
        </section>

        {/* VIP Launch Strip: 3D AI-Radio & Gacha Legends */}
        <section
          aria-label="AI Radio and Gacha Legends"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 12,
          }}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #0d2a26, #071210)',
              border: '2px solid #111111',
              borderRadius: 18,
              boxShadow: '5px 5px 0 0 #facc15',
              padding: '14px 16px',
              color: '#f8fafc',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 900, color: '#fde047', letterSpacing: '0.07em' }}>
                🎙️ {t('3D ПОДКАСТ · 1 ТЕГІН · PRO КҮНІНЕ 3', '3D ПОДКАСТ · 1 ЭФИР FREE · PRO 3/ДЕНЬ')}
              </div>
              <h3 style={{ margin: '4px 0', fontSize: 17, fontWeight: 900, color: '#ffffff' }}>
                {t('AI-Радио «Эфирге кір!» + Фонк', 'AI-Радио «Врывайся в эфир» + Фонк')}
              </h3>
              <p style={{ margin: 0, fontSize: 12.5, color: '#cbd5e1', lineHeight: 1.4 }}>
                {t(
                  'Дамир мен Айлин 3D-студияда тақырыпты талдайды. Тікелей эфирге кіріп сұрақ қой!',
                  'Дамир и Айлин в 3D-студии + живой звонок в эфир + фонк-караоке формул.',
                )}
              </p>
            </div>
            <button
              type="button"
              className="b-btn"
              style={{ background: '#facc15', color: '#111111', alignSelf: 'flex-start' }}
              onClick={() => app.setActiveTab('squad_radio')}
            >
              <Radio size={15} aria-hidden="true" />
              <span>{t('Эфирді ашу', 'Включить 3D Радио')}</span>
            </button>
          </div>

          <div
            style={{
              background: 'linear-gradient(135deg, #12151e, #090a0e)',
              border: '2px solid #111111',
              borderRadius: 18,
              boxShadow: '5px 5px 0 0 #ffe14d',
              padding: '14px 16px',
              color: '#f8fafc',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 900, color: '#ffe14d', letterSpacing: '0.07em' }}>
                🃏 {t('GACHA БУСТЕР-ПАКТАР · 22 АҢЫЗ', 'GACHA БУСТЕР-ПАКИ · 22 ЛЕГЕНДЫ')}
              </div>
              <h3 style={{ margin: '4px 0', fontSize: 17, fontWeight: 900, color: '#ffffff' }}>
                {t('Аңыздар Пагы (Реалды кескін)', 'Паки Легенд (Реальный облик)')}
              </h3>
              <p style={{ margin: 0, fontSize: 12.5, color: '#e2e8f0', lineHeight: 1.4 }}>
                {t(
                  'Қасым хан, Томирис, Әл-Фараби, Абай, Эйнштейн карталарын ашып, 3v3 ойна!',
                  'Выбей Касым хана, Томирис, Аль-Фараби, Эйнштейна и собери 3v3 отряд!',
                )}
              </p>
            </div>
            <button
              type="button"
              className="b-btn"
              style={{ background: 'linear-gradient(90deg, #ff9f43, #ffe14d)', color: '#111111', alignSelf: 'flex-start' }}
              onClick={() => app.setActiveTab('legends_gacha')}
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>{t('Пак ашу 🃏', 'Открыть паки 🃏')}</span>
            </button>
          </div>
        </section>

        {/* Subjects as lines of the sheet */}
        <section className="db-section" aria-labelledby="db-subjects-title">
          <div className="db-section-head">
            <p className="b-kicker">{t('Сенің дайындығың', 'Твоя подготовка')}</p>
            <h2 id="db-subjects-title" className="db-h2">
              {t('Пәндерің', 'Твои предметы')}
            </h2>
          </div>
          <ol className="db-subjects">
            {subjects.map((id, i) => {
              const Icon = SUBJECT_ICON[id] || BookOpen;
              const hasCurriculum = !!curriculumSubject(id);
              const isSelected = app.studyProfile?.profileSubjectIds?.includes(id);
              return (
                <li key={id} className="db-subject" data-subject={id}>
                  <span className="db-subject-num b-num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <Icon className="db-subject-icon" aria-hidden="true" />
                  <div className="db-subject-copy">
                    <h3>{studySubject(id)?.name[language] || id}</h3>
                    <p>
                      {isSelected ? t('Таңдалған пән', 'Выбранный предмет') : t('Міндетті пән', 'Обязательный предмет')}
                      {' · '}
                      {hasCurriculum ? t('тақырыптар мен дағдылар', 'темы и навыки') : t('курстар мен материалдар', 'курсы и материалы')}
                    </p>
                  </div>
                  <div className="db-subject-actions">
                    {(id === 'history' || id === 'math_literacy') && (
                      <button type="button" className="db-chip-btn" onClick={() => openPractice(id)}>
                        {t('Тест', 'Тест')}
                      </button>
                    )}
                    <button
                      type="button"
                      className="db-go"
                      onClick={() => (hasCurriculum ? navigateToSubject(id, app.setActiveTab) : openPractice(id))}
                    >
                      {hasCurriculum ? t('Тақырыптар', 'Темы') : t('Курстар', 'Курсы')}
                      <ArrowRight aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Boss of the day */}
        <section className="db-boss" aria-labelledby="db-boss-title">
          <div>
            <p className="b-kicker">{t('Күн сынағы', 'Вызов дня')}</p>
            <h2 id="db-boss-title" className="b-display db-boss-title">
              BOSS OF THE DAY
            </h2>
            <p className="db-boss-topic">{boss?.topic || t('Күрделі тапсырмалар', 'Сложные задания')}</p>
          </div>
          <button type="button" className="b-btn" onClick={() => (boss ? setBossOpen(true) : app.setActiveTab('challenges'))}>
            {t('Сынап көру', 'Попробовать')} <ArrowRight size={18} aria-hidden="true" />
          </button>
        </section>

        {/* Tools */}
        <section className="db-section" aria-labelledby="db-tools-title">
          <div className="db-section-head">
            <p className="b-kicker">{t('Құралдар', 'Инструменты')}</p>
            <h2 id="db-tools-title" className="db-h2">
              {t('Дайындыққа керегі', 'Всё для подготовки')}
            </h2>
          </div>
          <ul className="db-tools">
            {TOOLS.map((tool) => {
              const Icon = tool.icon;
              const [label, desc] = language === 'ru' ? tool.ru : tool.kk;
              return (
                <li key={tool.tab}>
                  <button type="button" className="db-tool" data-home-tab={tool.tab} onClick={() => app.setActiveTab(tool.tab)}>
                    <Icon className="db-tool-icon" aria-hidden="true" />
                    <span className="db-tool-label">{label}</span>
                    <span className="db-tool-desc">{desc}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <aside className="db-side" aria-label={t('SQUAD және авторлық курстар', 'SQUAD и авторские курсы')}>
        <section className="db-squad">
          <p className="b-kicker">SQUAD</p>
          <h2 className="db-h3">{app.currentGroup.name}</h2>
          {app.isAuthenticated && (
            <p className="db-squad-meta b-num">
              {members > 0 ? `${members} ${t('мүше', 'участн.')}` : t('Мүшелер жүктелуде', 'Участники загружаются')}
            </p>
          )}
          {app.isAuthenticated && app.currentGroup.inviteCode && (
            <button type="button" className="db-code" onClick={copyCode}>
              <span>{t('Шақыру коды', 'Код приглашения')}</span>
              <strong className="b-num">{app.currentGroup.inviteCode}</strong>
              <Copy aria-hidden="true" />
              <span className="b-visually-hidden" aria-live="polite">
                {copied ? t('Көшірілді', 'Скопировано') : ''}
              </span>
            </button>
          )}
          <div className="db-squad-actions">
            <button type="button" className="b-btn b-btn--sm b-btn--paper" onClick={() => app.setActiveTab('study')}>
              <Video size={16} aria-hidden="true" /> {t('Бірге оқу', 'Учиться вместе')}
            </button>
            <button type="button" className="b-btn b-btn--sm b-btn--ghost" onClick={() => app.setActiveTab('team')}>
              <Users size={16} aria-hidden="true" /> {t('Сквад', 'Сквад')}
            </button>
          </div>
        </section>

        <section className="db-authors" aria-labelledby="db-authors-title">
          <p className="b-kicker" id="db-authors-title">
            {t('Авторлық курстар', 'Авторские курсы')}
          </p>
          <button type="button" className="db-author" onClick={() => app.setActiveTab('ali_course')}>
            <Crown aria-hidden="true" />
            <span>
              <strong>{t('Әли курсы', 'Курс Али')}</strong>
              <small>{t('Қазақстан тарихы', 'История Казахстана')}</small>
            </span>
            <ArrowRight aria-hidden="true" />
          </button>
          <button type="button" className="db-author" onClick={() => app.setActiveTab('djt_course')}>
            <Globe aria-hidden="true" />
            <span>
              <strong>{t('Алинұр · ДЖТ', 'Алинур · ВИ')}</strong>
              <small>{t('Дүниежүзі тарихы', 'Всемирная история')}</small>
            </span>
            <ArrowRight aria-hidden="true" />
          </button>
          <button type="button" className="db-author" onClick={() => app.setActiveTab('sat_prep')}>
            <NotebookPen aria-hidden="true" />
            <span>
              <strong>SAT prep</strong>
              <small>{t('Графиктер, миссиялар, пробник', 'Графики, миссии, пробник')}</small>
            </span>
            <ArrowRight aria-hidden="true" />
          </button>
          <button type="button" className="db-author" onClick={() => app.setActiveTab('ielts_course')}>
            <Languages aria-hidden="true" />
            <span>
              <strong>IELTS · A1 → C2</strong>
              <small>{t('Нөлден band 8+ дейін', 'С нуля до band 8+')}</small>
            </span>
            <ArrowRight aria-hidden="true" />
          </button>
          <button type="button" className="db-author" onClick={() => app.setActiveTab('python_course')}>
            <Terminal aria-hidden="true" />
            <span>
              <strong>Python · 0 → {t('ИИ', 'ИИ и Игры')}</strong>
              <small>{t('Код, ойындар, ИИ · 2 сабақ тегін', 'IDE, игры, ИИ · 2 урока бесплатно')}</small>
            </span>
            <ArrowRight aria-hidden="true" />
          </button>
        </section>
      </aside>

      {bossOpen && boss && (
        <React.Suspense fallback={null}>
          <QuizModal questions={[boss]} title="BOSS OF THE DAY" onClose={() => setBossOpen(false)} />
        </React.Suspense>
      )}
    </div>
  );
}
// source of truth: main (squad-omni-1.0)
