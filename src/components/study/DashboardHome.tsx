import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { configuration, studySubject } from '../../data/study/subjectCatalog';
import { QuizModal } from '../QuizModal';

/** Home actions are independent of private study-profile/evidence availability. */
export function DashboardHome({ language }: { language: 'kk' | 'ru' }) {
  const app = useApp();
  const [bossOpen, setBossOpen] = useState(false);
  const t = (kk: string, ru: string) => language === 'ru' ? ru : kk;
  const subjects = [...new Set([
    ...(app.studyProfile?.profileSubjectIds || []),
    ...(configuration(app.studyProfile?.configurationId || 'standard')?.mandatorySubjectIds || []),
    'history', 'math_literacy',
  ])];
  const boss = app.questions.find(q => q.difficulty === 'boss');
  const openSubject = (id: string) => {
    if (id === 'history' || id === 'math_literacy') {
      const tab = id === 'history' ? 'history' : 'math';
      app.setSelectedSubject(tab);
      app.setActiveTab(tab);
    } else app.setActiveTab('courses');
  };
  const actions = [
    ['courses', t('Курстар', 'Курсы'), t('Барлық оқу бағыттары', 'Все учебные направления')],
    ['feynman', 'Feynman', t('Түсіндіріп үйрен', 'Учись через объяснение')],
    ['flow', 'FLOW', t('Оқу лентасы', 'Учебная лента')],
    ['mock_unt', 'Mock UNT', t('ҰБТ форматын жаттықтыр', 'Практикуй формат ЕНТ')],
    ['challenges', t('Челлендждер', 'Челленджи'), t('Достармен тапсырмалар', 'Задания с друзьями')],
    ['mistakes', t('Қателер', 'Ошибки'), t('Өз қателеріңді қайтала', 'Повторяй свои ошибки')],
    ['progress', t('Прогресс', 'Прогресс'), t('Оқу тарихың', 'Твоя учебная история')],
    ['squad_planner', 'SQUAD PLANNER', t('Уақытыңды жоспарла', 'Планируй своё время')],
    ['ali_course', t('Али курсы', 'Курс Али'), t('Қазақстан тарихы', 'История Казахстана')],
    ['djt_course', 'JZT / Алинұр', t('Дүниежүзі тарихы', 'Всемирная история')],
    ['squad_story', 'PROJECT ZERO', t('Физика сюжет арқылы', 'Физика через сюжет')],
    ['battle', t('Достық шайқас', 'Дружеская битва'), t('Бірге жаттығу', 'Практикуйте вместе')],
    ['study', t('Бірге оқу', 'Учиться вместе'), t('Оқу сессиялары', 'Учебные сессии')],
    ['team', t('Сквад', 'Сквад'), t('Командаңа өту', 'Перейти к команде')],
    ['championship', t('Чемпионат', 'Чемпионат'), t('Апталық жарыс', 'Еженедельное соревнование')],
    ['microlessons', t('Микросабақтар', 'Микроуроки'), t('Қысқа сабақтар', 'Короткие уроки')],
    ['content', t('Материалдар', 'Материалы'), t('Оқу ресурстары', 'Учебные ресурсы')],
    ['chat', t('Чат', 'Чат'), t('Сквадпен байланыс', 'Общение со сквадом')],
  ];
  return <section className="study-home" aria-label={t('UBT SQUAD басты беті', 'Главная UBT SQUAD')}>
    <h2>{t('Оқуды жалғастыр', 'Продолжай учиться')}</h2>
    <div className="study-grid study-home-subjects">
      {subjects.map(id => <article className="study-card" key={id} data-subject={id}>
        <span className="study-kicker">{app.studyProfile?.profileSubjectIds.includes(id) ? t('Таңдалған пән', 'Выбранный предмет') : t('Міндетті пән', 'Обязательный предмет')}</span>
        <h3>{studySubject(id)?.name[language] || id}</h3>
        <p className="study-muted">{id === 'history' || id === 'math_literacy' ? t('Тақырыптар мен сұрақтар', 'Темы и вопросы') : t('Қолжетімді курстарды қара немесе өз материалыңмен оқы.', 'Посмотри доступные курсы или учись по своим материалам.')}</p>
        <button onClick={() => openSubject(id)}>{id === 'history' || id === 'math_literacy' ? t('Жаттығу →', 'Практика →') : t('Курстарды көру →', 'Смотреть курсы →')}</button>
      </article>)}
    </div>
    <h2>{t('SQUAD мүмкіндіктері', 'Возможности SQUAD')}</h2>
    <div className="study-grid study-home-actions">
      {actions.map(([tab, label, description]) => <article className="study-card" key={tab}>
        <h3>{label}</h3><p className="study-muted">{description}</p>
        <button data-home-tab={tab} onClick={() => app.setActiveTab(tab)}>{t('Ашу →', 'Открыть →')}</button>
      </article>)}
      <article className="study-card">
        <h3>BOSS OF THE DAY</h3>
        <p className="study-muted">{boss?.topic || t('Күрделі тапсырмалар', 'Сложные задания')}</p>
        <button onClick={() => boss ? setBossOpen(true) : app.setActiveTab('challenges')}>{t('Сынап көру →', 'Попробовать →')}</button>
      </article>
    </div>
    {bossOpen && boss && <QuizModal questions={[boss]} title="BOSS OF THE DAY" onClose={() => setBossOpen(false)}/>}
  </section>;
}
