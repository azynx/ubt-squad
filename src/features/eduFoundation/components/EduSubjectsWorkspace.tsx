import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  BookOpen,
  Brain,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  Clock,
  Crown,
  Flame,
  FolderKanban,
  GraduationCap,
  LayoutGrid,
  Search,
  SlidersHorizontal,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { m, MotionRoot } from '../../../design/motion/Motion';
import { SUBJECTS, subjectMeta, type SubjectMeta } from '../../../data/subjects/registry';
import { OFFICIAL_SPECIFICATIONS } from '../../../curriculum/specifications';
import { OFFICIAL_DIGITAL_BOOKS, type DigitalBook } from '../data/officialBooksCatalog';
import { doneBlocks } from '../../subjects/progress';
import { readTopics } from '../../subjects/StudyMode';
import { OPEN_SUBJECT_KEY } from '../../subjectHub/routing';
import {
  loadLearningProfile,
  saveLearningProfile,
  type StudentLearningProfile,
} from '../services/eduFirebaseService';
import { SubjectOnboardingModal } from './SubjectOnboardingModal';
import { PdfTextbookReader } from './PdfTextbookReader';
import { AiTeacherStudio } from './AiTeacherStudio';
import { DigitalLibraryHub } from './DigitalLibraryHub';
import { DuolingoMimoPath } from './DuolingoMimoPath';
import { SubjectIllustration } from './SubjectIllustrations';
import {
  StudyGroupsWorkspaceView,
  StudyPlanWorkspaceView,
  TasksWorkspaceView,
} from './TasksPlanGroupsView';
import { useApp } from '../../../context/AppContext';
import { usePro } from '../../unt/gate';
import '../eduFoundation.css';

const StCuratorMain = React.lazy(() =>
  import('../../stCurator/StCuratorMain').then((mod) => ({ default: mod.StCuratorMain })),
);

const CARD_PALETTES = [
  { tint: '#ffe066', pillBg: '#18181b', pillFg: '#ffffff' },
  { tint: '#d8c7ff', pillBg: '#ffe066', pillFg: '#18181b' },
  { tint: '#c7ecff', pillBg: '#d8c7ff', pillFg: '#18181b' },
  { tint: '#c1f4d4', pillBg: '#18181b', pillFg: '#ffffff' },
  { tint: '#ffd8ba', pillBg: '#18181b', pillFg: '#ffffff' },
];

interface EduSubjectsWorkspaceProps {
  language?: 'kk' | 'ru';
  onOpenLegacyAcademy?: () => void;
}

export const EduSubjectsWorkspace: React.FC<EduSubjectsWorkspaceProps> = ({
  language = 'kk',
  onOpenLegacyAcademy,
}) => {
  const { setActiveTab, currentUser } = useApp();
  const { pro } = usePro();

  // Honor deep-links from CoursesHub (OPEN_SUBJECT_KEY) so all 16 subjects open directly into the unified Duolingo + Mimo Path!
  const [activeSubject, setActiveSubject] = useState<SubjectMeta | null>(() => {
    try {
      const id = sessionStorage.getItem(OPEN_SUBJECT_KEY);
      sessionStorage.removeItem(OPEN_SUBJECT_KEY);
      return id ? subjectMeta(id) ?? null : null;
    } catch {
      return null;
    }
  });

  const [railView, setRailView] = useState<'courses' | 'tasks' | 'plan' | 'groups' | 'st' | 'library' | 'ai'>('courses');
  const [profile, setProfile] = useState<StudentLearningProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const [filter, setFilter] = useState<'all' | 'mandatory' | 'profile'>('all');
  const [query, setQuery] = useState('');
  const [savedSubjectIds, setSavedSubjectIds] = useState<string[]>(['math', 'physics']);
  const [activeReaderBook, setActiveReaderBook] = useState<DigitalBook | null>(null);

  const effectiveLang: 'kk' | 'ru' = profile?.language || language;
  const t = (kk: string, ru: string) => (effectiveLang === 'ru' ? ru : kk);

  useEffect(() => {
    void loadLearningProfile().then((p) => {
      setProfile(p);
      setProfileLoaded(true);
      if ((!p || !p.completedOnboarding) && !activeSubject) {
        setShowOnboarding(true);
      } else if (p) {
        setSavedSubjectIds([...p.profileSubjects]);
      }
    });
  }, []);

  const readSet = useMemo(() => readTopics(), [activeSubject]);

  const handleSaveProfile = async (data: Omit<StudentLearningProfile, 'userId' | 'updatedAt'>) => {
    const saved = await saveLearningProfile(data);
    setProfile(saved);
    setSavedSubjectIds([...saved.profileSubjects]);
    setShowOnboarding(false);
  };

  // Real progress helper across all 16 subjects
  const subjectProgress = (s: SubjectMeta) => {
    const spec = OFFICIAL_SPECIFICATIONS.find((sp) => sp.subjectId === s.id);
    const total = s.textbookLessonCount ?? (spec?.sections.reduce((n, sec) => n + sec.topics.length, 0) || 24);
    const readCount = spec?.sections.flatMap((sec) => sec.topics).filter((tp) => readSet.has(tp.id)).length ?? 0;
    const doneCount = doneBlocks(s.id).size;
    const completed = Math.min(total, readCount + doneCount);
    const pct = total ? Math.min(100, Math.round((completed / total) * 100)) : 0;
    return { completed, total, pct };
  };

  const mySubjects = useMemo(() => {
    const mandatory = SUBJECTS.filter((s) => s.mandatory);
    const pairIds = profile?.profileSubjects || ['math', 'physics'];
    const prof = pairIds
      .map((id) => SUBJECTS.find((s) => s.id === id))
      .filter((s): s is SubjectMeta => Boolean(s));
    return [...prof, ...mandatory];
  }, [profile]);

  const all16Filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUBJECTS.filter((s) => {
      if (filter === 'mandatory' && !s.mandatory) return false;
      if (filter === 'profile' && s.mandatory) return false;
      if (q && !s.kk.toLowerCase().includes(q) && !s.ru.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [filter, query]);

  const nextLessonsPreview = useMemo(() => {
    return mySubjects.slice(0, 5).map((subj, idx) => {
      const spec = OFFICIAL_SPECIFICATIONS.find((sp) => sp.subjectId === subj.id);
      const firstSec = spec?.sections[0];
      const firstTopic = firstSec?.topics[0];
      return {
        subject: subj,
        sectionTitle: firstSec?.officialName || t('Кіріспе бөлім', 'Вводный раздел'),
        topicTitle: firstTopic?.officialName || t('1-тақырып · Негізгі ұғымдар', 'Тема 1 · Базовые понятия'),
        minutes: [20, 18, 25, 22, 15][idx % 5],
      };
    });
  }, [mySubjects, effectiveLang]);

  // Fullscreen PDF Reader
  if (activeReaderBook) {
    return (
      <div className="edu-root">
        <PdfTextbookReader book={activeReaderBook} language={effectiveLang} onClose={() => setActiveReaderBook(null)} />
      </div>
    );
  }

  // Unified Duolingo + Mimo Path for ANY of the 16 subjects!
  if (activeSubject) {
    return (
      <div className="edu-root">
        <DuolingoMimoPath
          subject={activeSubject}
          language={effectiveLang}
          initialGrade={profile?.grade}
          onBack={() => setActiveSubject(null)}
        />
      </div>
    );
  }

  const openSubjectById = (id: string) => {
    const found = subjectMeta(id);
    if (found) {
      setActiveSubject(found);
      setRailView('courses');
    }
  };

  const renderIconRail = () => (
    <nav className="edu-icon-rail" aria-label={t('Пәндер навигациясы', 'Навигация раздела Предметы')}>
      <button
        type="button"
        className={`edu-rail-btn ${railView === 'courses' ? 'edu-rail-btn--active' : ''}`}
        title={t('16 пән академиясы', 'Академия 16 предметов')}
        onClick={() => setRailView('courses')}
      >
        <LayoutGrid size={19} />
        <span>{t('Пәндер', 'Курсы')}</span>
      </button>
      <button
        type="button"
        className={`edu-rail-btn ${railView === 'tasks' ? 'edu-rail-btn--active' : ''}`}
        title={t('Үй тапсырмасы және To-Do тізім', 'Домашние задания и To-Do лист')}
        onClick={() => setRailView('tasks')}
      >
        <CheckSquare size={19} />
        <span>Task</span>
      </button>
      <button
        type="button"
        className={`edu-rail-btn ${railView === 'plan' ? 'edu-rail-btn--active' : ''}`}
        title={t('Жеке оқу жоспары (Апталық)', 'Персональный план учёбы')}
        onClick={() => setRailView('plan')}
      >
        <CalendarDays size={19} />
        <span>{t('Жоспар', 'План')}</span>
      </button>
      <button
        type="button"
        className={`edu-rail-btn ${railView === 'groups' ? 'edu-rail-btn--active' : ''}`}
        title={t('Оқу топтары мен достар', 'Учебные группы и друзья')}
        onClick={() => setRailView('groups')}
      >
        <Users size={19} />
        <span>{t('Топтар', 'Группы')}</span>
      </button>
      <button
        type="button"
        className={`edu-rail-btn ${railView === 'st' ? 'edu-rail-btn--active' : ''}`}
        title={t('Сабақ тапсыру (СТ) · РЕКС', 'Сдача темы (СТ) · РЕКС')}
        onClick={() => setRailView('st')}
      >
        <Flame size={19} />
        <span>СТ</span>
      </button>
      <button
        type="button"
        className={`edu-rail-btn ${railView === 'library' ? 'edu-rail-btn--active' : ''}`}
        title={t('Цифрлық кітапхана (107 PDF)', 'Цифровая библиотека (107 PDF)')}
        onClick={() => setRailView('library')}
      >
        <BookOpen size={19} />
        <span>PDF</span>
      </button>
      <button
        type="button"
        className={`edu-rail-btn ${railView === 'ai' ? 'edu-rail-btn--active' : ''}`}
        title={t('UBT SQUAD AI Ұстаз', 'UBT SQUAD AI Учитель')}
        onClick={() => setRailView('ai')}
      >
        <Sparkles size={19} />
        <span>AI</span>
      </button>
      <button
        type="button"
        className="edu-rail-btn"
        title={t('ҰБТ мақсатын баптау', 'Настроить цель ҰБТ')}
        onClick={() => setShowOnboarding(true)}
      >
        <Target size={19} />
        <span>{t('Мақсат', 'Цель')}</span>
      </button>
      {onOpenLegacyAcademy && (
        <button
          type="button"
          className="edu-rail-btn"
          style={{ marginTop: 'auto' }}
          title={t('Қосымша папкалар (РЕКС, Кітаптар, Мақсаттар)', 'Дополнительные папки (РЕКС, Книги, Цели)')}
          onClick={onOpenLegacyAcademy}
        >
          <FolderKanban size={18} />
          <span>{t('База', 'База')}</span>
        </button>
      )}
    </nav>
  );

  if (railView === 'ai') {
    return (
      <MotionRoot>
        <div className="edu-root">
          <div className="edu-studio-frame">
            {renderIconRail()}
            <div style={{ padding: 12, background: '#0c0e14', minWidth: 0 }}>
              <AiTeacherStudio language={effectiveLang} initialSubject={mySubjects[0]?.id || 'geography'} />
            </div>
          </div>
        </div>
      </MotionRoot>
    );
  }

  if (railView === 'library') {
    return (
      <MotionRoot>
        <div className="edu-root">
          <div className="edu-studio-frame">
            {renderIconRail()}
            <div style={{ padding: 18, minWidth: 0, background: '#ffffff' }}>
              <DigitalLibraryHub language={effectiveLang} />
            </div>
          </div>
        </div>
      </MotionRoot>
    );
  }

  if (railView === 'st') {
    return (
      <MotionRoot>
        <div className="edu-root">
          <div className="edu-studio-frame">
            {renderIconRail()}
            <div style={{ padding: 14, background: '#0c0e14', color: '#f4f6fb', minWidth: 0 }}>
              <React.Suspense
                fallback={
                  <div style={{ padding: 36, textAlign: 'center', color: '#94a3b8', fontWeight: 700 }}>
                    {t('СТ · РЕКС жүктелуде...', 'Загрузка СТ · РЕКС...')}
                  </div>
                }
              >
                <StCuratorMain />
              </React.Suspense>
            </div>
          </div>
        </div>
      </MotionRoot>
    );
  }

  if (railView === 'tasks' || railView === 'plan' || railView === 'groups') {
    return (
      <MotionRoot>
        <div className="edu-root">
          <div className="edu-studio-frame">
            {renderIconRail()}
            <div style={{ minWidth: 0, background: '#ffffff' }}>
              {railView === 'tasks' && (
                <TasksWorkspaceView
                  language={effectiveLang}
                  profile={profile}
                  onOpenSubject={openSubjectById}
                />
              )}
              {railView === 'plan' && (
                <StudyPlanWorkspaceView
                  language={effectiveLang}
                  profile={profile}
                  onOpenSubject={openSubjectById}
                />
              )}
              {railView === 'groups' && <StudyGroupsWorkspaceView language={effectiveLang} />}
            </div>
          </div>
        </div>
      </MotionRoot>
    );
  }

  const studentName = currentUser.name || t('Оқушы', 'Ученик');
  const goalPct = Math.min(95, Math.max(15, Math.round(((currentUser.accuracy || 40) * 0.7) + 12)));
  const ringCircumference = 2 * Math.PI * 44;
  const ringOffset = ringCircumference * (1 - goalPct / 100);
  const weeklyBars = [
    { d: t('Дс', 'Пн'), h: 38, peak: false },
    { d: t('Сс', 'Вт'), h: 64, peak: false },
    { d: t('Ср', 'Ср'), h: 42, peak: false },
    { d: t('Бс', 'Чт'), h: 88, peak: true },
    { d: t('Жм', 'Пт'), h: 54, peak: false },
    { d: t('Сб', 'Сб'), h: 72, peak: false },
    { d: t('Жс', 'Вс'), h: 32, peak: false },
  ];

  return (
    <MotionRoot>
      <div className="edu-root">
        <div className="edu-studio-frame">
          {renderIconRail()}

          <div className="edu-studio-body">
            <div className="edu-studio-center">
              {/* Top Welcome & Search */}
              <header className="edu-studio-head">
                <div style={{ fontSize: 15, fontWeight: 700, color: '#64748b' }}>
                  {t('Қош келдің,', 'Добро пожаловать в')}{' '}
                  <strong style={{ color: '#f96332', fontWeight: 800 }}>UBT SQUAD · 16 Пән</strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div className="edu-search-pill">
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t('16 пәннен іздеу...', 'Поиск по 16 предметам...')}
                    />
                    <button type="button" aria-label={t('Іздеу', 'Найти')}>
                      <Search size={15} />
                    </button>
                  </div>
                  <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={() => setShowOnboarding(true)}>
                    <SlidersHorizontal size={14} /> {profile ? `${profile.targetScore}/140` : t('Мақсат', 'Цель')}
                  </button>
                  {!pro && (
                    <button type="button" className="edu-btn edu-btn--pro edu-btn--sm" onClick={() => setActiveTab('subscription')}>
                      <Crown size={13} /> PRO
                    </button>
                  )}
                </div>
              </header>

              {/* My Priority ҰБТ Courses (Learnify Pastel Cards with Custom SVG Illustrations) */}
              <div className="edu-section-row">
                <h1 className="edu-h1">{t('Менің таңдаған пәндерім', 'Мои основные предметы ҰБТ')}</h1>
                <button
                  type="button"
                  onClick={() => setShowOnboarding(true)}
                  style={{ background: 'none', border: 'none', color: '#f96332', fontSize: 13, fontWeight: 800, cursor: 'pointer' }}
                >
                  {t('Бейіндік пәнді өзгерту →', 'Изменить профиль →')}
                </button>
              </div>

              <div className="edu-learnify-grid">
                {mySubjects.slice(0, 3).map((s, idx) => {
                  const pal = CARD_PALETTES[idx % CARD_PALETTES.length];
                  const pdfCount = OFFICIAL_DIGITAL_BOOKS.filter((b) => b.subjectId === s.id).length;
                  const prog = subjectProgress(s);
                  const isSaved = savedSubjectIds.includes(s.id);
                  return (
                    <m.article
                      key={s.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, delay: idx * 0.06 }}
                      className="edu-course-card"
                      style={{ '--card-tint': pal.tint } as React.CSSProperties}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <span className="edu-course-pill" style={{ '--pill-bg': pal.pillBg, '--pill-fg': pal.pillFg } as React.CSSProperties}>
                            {s.mandatory ? t('Міндетті', 'Обязательный') : t('Бейіндік', 'Профильный')}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <SubjectIllustration subjectId={s.id} size={42} />
                            <button
                              type="button"
                              onClick={() =>
                                setSavedSubjectIds((prev) =>
                                  prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id],
                                )
                              }
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#18181b' }}
                              aria-label="Bookmark"
                            >
                              <Bookmark size={17} fill={isSaved ? '#18181b' : 'none'} />
                            </button>
                          </div>
                        </div>

                        <h2 className="edu-course-title">{t(s.kk, s.ru)}</h2>
                        <div style={{ fontSize: 12, opacity: 0.75, marginTop: 4, fontWeight: 600 }}>
                          {s.gradeSpan || '5–11 сынып'} · {pdfCount} PDF
                        </div>

                        <div style={{ marginTop: 12 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700 }}>
                            <span>{t('Прогресс', 'Прогресс')}</span>
                            <span style={{ whiteSpace: 'nowrap' }}>{prog.completed}/{prog.total}</span>
                          </div>
                          <div className="edu-progress-bar">
                            <div className="edu-progress-fill" style={{ width: `${Math.max(6, prog.pct)}%` }} />
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                        <div className="edu-avatars" aria-hidden="true">
                          <span className="edu-avatar-dot" style={{ background: '#3b82f6' }}>А</span>
                          <span className="edu-avatar-dot" style={{ background: '#ec4899' }}>М</span>
                          <span className="edu-avatar-dot" style={{ background: '#10b981' }}>Д</span>
                          <span className="edu-avatar-dot" style={{ background: '#18181b', fontSize: 9.5 }}>+{45 + idx * 30}</span>
                        </div>
                        <button
                          type="button"
                          className="edu-btn edu-btn--coral edu-btn--sm"
                          onClick={() => setActiveSubject(s)}
                        >
                          {t('Жалғастыру', 'Продолжить')}
                        </button>
                      </div>
                    </m.article>
                  );
                })}
              </div>

              {/* ALL 16 SUBJECTS INTEGRATED CATALOG (SiteInspire Illustrative Cards -> Duolingo+Mimo Path) */}
              <section>
                <div className="edu-section-row" style={{ marginBottom: 14 }}>
                  <h2 className="edu-h2">{t('Барлық 16 ҰБТ пәні (5–11 сынып · Оқу жолы)', 'Все 16 предметов ҰБТ (5–11 кл. · Интерактивный путь)')}</h2>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {([
                      ['all', t('Барлығы (16)', 'Все (16)')],
                      ['mandatory', t('Міндетті (3)', 'Обязательные (3)')],
                      ['profile', t('Бейіндік (13)', 'Профильные (13)')],
                    ] as const).map(([id, lbl]) => (
                      <button key={id} type="button" className="edu-chip" aria-pressed={filter === id} onClick={() => setFilter(id)}>
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="edu-all16-grid">
                  {all16Filtered.map((s, i) => {
                    const prog = subjectProgress(s);
                    const pdfCount = OFFICIAL_DIGITAL_BOOKS.filter((b) => b.subjectId === s.id).length;
                    return (
                      <m.button
                        key={s.id}
                        type="button"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, delay: Math.min(i * 0.025, 0.3) }}
                        className="edu-all16-card"
                        onClick={() => setActiveSubject(s)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                          <SubjectIllustration subjectId={s.id} size={46} />
                          <span className={`edu-badge ${s.mandatory ? 'edu-badge--pro' : 'edu-badge--free'}`}>
                            {s.mandatory ? t('Міндетті', 'Обяз.') : s.gradeSpan || '5–11'}
                          </span>
                        </div>
                        <div>
                          <strong style={{ fontSize: 15, display: 'block', lineHeight: 1.25 }}>{t(s.kk, s.ru)}</strong>
                          <span style={{ fontSize: 12, color: '#64748b' }}>
                            {prog.total} {t('тақырып', 'тем')} · {pdfCount} PDF
                          </span>
                        </div>
                        <div style={{ width: '100%' }}>
                          <div className="edu-progress-bar" style={{ height: 6 }}>
                            <div className="edu-progress-fill" style={{ width: `${prog.pct}%`, background: '#58cc02' }} />
                          </div>
                        </div>
                      </m.button>
                    );
                  })}
                </div>
              </section>

              {/* Learnify Bottom Split: My Next Lessons + Dark Spotlight */}
              <div className="edu-bottom-split">
                <div className="edu-lessons-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <h2 className="edu-h2">{t('Келесі сабақтар', 'Мои следующие уроки')}</h2>
                    <span style={{ fontSize: 12, color: '#64748b', fontWeight: 700 }}>
                      {profile?.dailyMinutes || 60} мин/күн
                    </span>
                  </div>
                  {nextLessonsPreview.map((item, idx) => (
                    <div key={item.subject.id} className="edu-lesson-row" onClick={() => setActiveSubject(item.subject)}>
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ fontSize: 13.5, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {String(idx + 1).padStart(2, '0')}. {item.topicTitle}
                        </strong>
                        <span style={{ fontSize: 11.5, color: '#64748b' }}>{item.sectionTitle}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600 }}>
                        <GraduationCap size={14} color="#635bff" />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {t(item.subject.kk, item.subject.ru)}
                        </span>
                      </div>
                      <span style={{ fontSize: 12.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {item.minutes} min <ChevronRight size={14} />
                      </span>
                    </div>
                  ))}
                </div>

                <div className="edu-dark-spotlight">
                  <div>
                    <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 10 }}>
                      {t('Сенің мақсатыңа сәйкес', 'Подобрано под цель ҰБТ')}
                    </div>
                    <span className="edu-course-pill" style={{ '--pill-bg': '#ffe066', '--pill-fg': '#18181b', borderColor: '#ffe066' } as React.CSSProperties}>
                      AI Teacher · Free & PRO
                    </span>
                    <h3 style={{ margin: '12px 0 8px', fontSize: 18.5, fontWeight: 800, lineHeight: 1.3 }}>
                      {t('Жеке ЖИ-Мұғалім + 107 ресми PDF оқулық', 'Личный ИИ-Учитель + 107 официальных PDF')}
                    </h3>
                    <p style={{ margin: 0, fontSize: 12.5, color: '#9ca3af', lineHeight: 1.5 }}>
                      {t('Мәтінді PDF ішінен белгілеп түсіндіру ал — Сократ пен ҰБТ-Коуч PRO-да.', 'Выделяй текст в PDF для объяснения — Сократ и ҰБТ-Коуч в PRO.')}
                    </p>
                  </div>
                  <button type="button" className="edu-btn edu-btn--coral" style={{ width: '100%' }} onClick={() => setRailView('ai')}>
                    {t('AI Teacher ашу', 'Открыть AI Teacher')}
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT STATISTICS COLUMN (Ref Image 3) */}
            <aside className="edu-studio-stats" aria-label={t('Статистика', 'Статистика')}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="edu-h2" style={{ fontSize: 16 }}>{t('Статистика', 'Статистика')}</h2>
                <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" style={{ padding: '0 8px', minHeight: 30 }} onClick={() => setShowOnboarding(true)}>
                  <Bell size={14} />
                </button>
              </div>

              <div className="edu-stat-ring-wrap">
                <div style={{ position: 'relative', width: 104, height: 104, marginBottom: 12 }}>
                  <svg viewBox="0 0 100 100" width="104" height="104" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="50" cy="50" r="44" fill="none" stroke="#eceef5" strokeWidth="6" />
                    <circle cx="50" cy="50" r="44" fill="none" stroke="#635bff" strokeWidth="6" strokeLinecap="round" strokeDasharray={ringCircumference} strokeDashoffset={ringOffset} />
                  </svg>
                  <div style={{ position: 'absolute', inset: 11, borderRadius: '50%', background: '#ede9fe', display: 'grid', placeItems: 'center', fontSize: 28, fontWeight: 800, color: '#4c1d95' }}>
                    {studentName.slice(0, 1).toUpperCase()}
                  </div>
                  <span style={{ position: 'absolute', right: -2, top: 6, padding: '2px 7px', borderRadius: 999, background: '#635bff', color: '#fff', fontSize: 10.5, fontWeight: 800 }}>
                    {goalPct}%
                  </span>
                </div>
                <strong style={{ fontSize: 16 }}>{t(`Сәлем, ${studentName}!`, `Привет, ${studentName}!`)}</strong>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b', lineHeight: 1.45 }}>
                  {profile
                    ? t(`Мақсат: ${profile.targetScore}/140 · ${profile.dailyMinutes} мин/күн`, `Цель: ${profile.targetScore}/140 · ${profile.dailyMinutes} мин/день`)
                    : t('ҰБТ мақсатыңды баптап, прогресті бақыла', 'Настрой цель ҰБТ и отслеживай прогресс')}
                </p>
              </div>

              <div className="edu-bar-chart">
                {weeklyBars.map((b) => (
                  <div key={b.d} className="edu-bar-col">
                    <div className={`edu-bar-fill ${b.peak ? 'edu-bar-fill--peak' : ''}`} style={{ height: `${b.h}%` }} />
                    <span style={{ fontSize: 10.5, color: '#94a3b8', fontWeight: 700 }}>{b.d}</span>
                  </div>
                ))}
              </div>

              <div style={{ background: '#ffffff', border: '1px solid #eceef5', borderRadius: 16, padding: '14px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <strong style={{ fontSize: 14 }}>{t('Оқу құралдары', 'Инструменты')}</strong>
                  <span style={{ fontSize: 11, color: '#635bff', fontWeight: 700 }}>UBT SQUAD</span>
                </div>

                <div className="edu-mentor-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 34, height: 34, borderRadius: 10, background: '#ede9fe', color: '#635bff', display: 'grid', placeItems: 'center' }}><Brain size={17} /></span>
                    <div><div style={{ fontSize: 13, fontWeight: 700 }}>AI Teacher</div><div style={{ fontSize: 11, color: '#64748b' }}>5 режим · Free/PRO</div></div>
                  </div>
                  <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }} onClick={() => setRailView('ai')}>{t('Ашу', 'Открыть')}</button>
                </div>

                <div className="edu-mentor-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 34, height: 34, borderRadius: 10, background: '#fff7ed', color: '#f96332', display: 'grid', placeItems: 'center' }}><BookOpen size={17} /></span>
                    <div><div style={{ fontSize: 13, fontWeight: 700 }}>{t('PDF Кітапхана', 'PDF Библиотека')}</div><div style={{ fontSize: 11, color: '#64748b' }}>107 {t('оқулық', 'учебников')}</div></div>
                  </div>
                  <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }} onClick={() => setRailView('library')}>{t('Оқу', 'Читать')}</button>
                </div>

                <div className="edu-mentor-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 34, height: 34, borderRadius: 10, background: '#fef9c3', color: '#ca8a04', display: 'grid', placeItems: 'center' }}><CheckSquare size={17} /></span>
                    <div><div style={{ fontSize: 13, fontWeight: 700 }}>{t('Үй тапсырмасы & To-Do', 'Задания & To-Do')}</div><div style={{ fontSize: 11, color: '#64748b' }}>Tasks</div></div>
                  </div>
                  <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }} onClick={() => setRailView('tasks')}>{t('Ашу', 'Открыть')}</button>
                </div>

                <div className="edu-mentor-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 34, height: 34, borderRadius: 10, background: '#e0f2fe', color: '#0284c7', display: 'grid', placeItems: 'center' }}><CalendarDays size={17} /></span>
                    <div><div style={{ fontSize: 13, fontWeight: 700 }}>{t('Оқу жоспары', 'План учёбы')}</div><div style={{ fontSize: 11, color: '#64748b' }}>{t('7 күн кестесі', 'Расписание 7 дн.')}</div></div>
                  </div>
                  <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }} onClick={() => setRailView('plan')}>{t('Ашу', 'Открыть')}</button>
                </div>

                <div className="edu-mentor-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 34, height: 34, borderRadius: 10, background: '#fce7f3', color: '#db2777', display: 'grid', placeItems: 'center' }}><Users size={17} /></span>
                    <div><div style={{ fontSize: 13, fontWeight: 700 }}>{t('Оқу топтары', 'Учебные группы')}</div><div style={{ fontSize: 11, color: '#64748b' }}>{t('Сквад · Достар', 'Сквад · Друзья')}</div></div>
                  </div>
                  <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }} onClick={() => setRailView('groups')}>{t('Кіру', 'Войти')}</button>
                </div>

                <div className="edu-mentor-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 34, height: 34, borderRadius: 10, background: '#fff1f2', color: '#e11d48', display: 'grid', placeItems: 'center' }}><Flame size={17} /></span>
                    <div><div style={{ fontSize: 13, fontWeight: 700 }}>{t('СТ · Сабақ тапсыру', 'СТ · Сдача темы')}</div><div style={{ fontSize: 11, color: '#64748b' }}>РЕКС · Live</div></div>
                  </div>
                  <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }} onClick={() => setRailView('st')}>{t('Бастау', 'Старт')}</button>
                </div>

                <div className="edu-mentor-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 34, height: 34, borderRadius: 10, background: '#ecfdf5', color: '#059669', display: 'grid', placeItems: 'center' }}><Clock size={17} /></span>
                    <div><div style={{ fontSize: 13, fontWeight: 700 }}>{t('Пробный ҰБТ', 'Пробный ҰБТ')}</div><div style={{ fontSize: 11, color: '#64748b' }}>140 балл</div></div>
                  </div>
                  <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }} onClick={() => setActiveTab('unt_class')}>{t('Бастау', 'Старт')}</button>
                </div>
              </div>
            </aside>
          </div>
        </div>

        {profileLoaded && showOnboarding && (
          <SubjectOnboardingModal
            language={effectiveLang}
            initial={profile}
            onComplete={(p) => void handleSaveProfile(p)}
            onSkip={() => setShowOnboarding(false)}
          />
        )}
      </div>
    </MotionRoot>
  );
};
