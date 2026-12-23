import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark, BookOpen,
  Brain,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  Crown,
  Flame,
  FolderKanban,
  LayoutGrid,
  Search,
  Target,
  Users,
} from 'lucide-react';
import { MotionRoot } from '../../../design/motion/Motion';
import { SUBJECTS, subjectMeta, type SubjectMeta } from '../../../data/subjects/registry';
import { OFFICIAL_SPECIFICATIONS } from '../../../curriculum/specifications';
import { OFFICIAL_DIGITAL_BOOKS } from '../data/officialBooksCatalog';
import { loadAllHomework } from '../../courseAcademy/homeworkService';
import { doneBlocks } from '../../subjects/progress';
import { readTopics } from '../../subjects/StudyMode';
import { OPEN_SUBJECT_KEY } from '../../subjectHub/routing';
import {
  loadLearningProfile,
  saveLearningProfile,
  type StudentLearningProfile,
} from '../services/eduFirebaseService';
import { SubjectOnboardingModal } from './SubjectOnboardingModal';
import { AiTeacherStudio } from './AiTeacherStudio';
import { DigitalLibraryHub } from './DigitalLibraryHub';
import { DuolingoMimoPath } from './DuolingoMimoPath';
import {
  StudyGroupsWorkspaceView,
  StudyPlanWorkspaceView,
  TasksWorkspaceView,
} from './TasksPlanGroupsView';
import { useApp } from '../../../context/AppContext';
import { usePro } from '../../unt/gate';
import '../eduFoundation.css';
import { LaunchArt, CoverArt } from './SubjectArt';
import '../subjectDeck.css';

const StCuratorMain = React.lazy(() =>
  import('../../stCurator/StCuratorMain').then((mod) => ({ default: mod.StCuratorMain })),
);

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

  const [filter, setFilter] = useState<'mine' | 'all' | 'mandatory' | 'profile' | 'saved'>('mine');
  const [query, setQuery] = useState('');
  const savedKey = 'ubt.subjectPins.' + currentUser.id;
  const [savedSubjectIds, setSavedSubjectIds] = useState<string[]>(() => {
    try {
      const ids = JSON.parse(localStorage.getItem(savedKey) || '[]');
      return Array.isArray(ids) ? ids : [];
    } catch { return []; }
  });
  function togglePin(id: string) {
    const next = savedSubjectIds.includes(id) ? savedSubjectIds.filter(x => x !== id) : [...savedSubjectIds, id];
    setSavedSubjectIds(next);
    try { localStorage.setItem(savedKey, JSON.stringify(next)); } catch { /* session only */ }
  }

  const effectiveLang: 'kk' | 'ru' = profile?.language || language;
  const t = (kk: string, ru: string) => (effectiveLang === 'ru' ? ru : kk);

  useEffect(() => {
    void loadLearningProfile().then((p) => {
      setProfile(p);
      setProfileLoaded(true);
      if ((!p || !p.completedOnboarding) && !activeSubject) {
        setShowOnboarding(true);

      }
    });
  }, []);

  const readSet = useMemo(() => readTopics(), [activeSubject]);
  const homework = useMemo(() => loadAllHomework(), [activeSubject]);

  const handleSaveProfile = async (data: Omit<StudentLearningProfile, 'userId' | 'updatedAt'>) => {
    const saved = await saveLearningProfile(data);
    setProfile(saved);
    setFilter('mine');
    setQuery('');
    setShowOnboarding(false);
  };

  // Real progress helper across all 16 subjects
  const subjectProgress = (s: SubjectMeta) => {
    const spec = OFFICIAL_SPECIFICATIONS.find((sp) => sp.subjectId === s.id);
    const total = s.textbookLessonCount ?? (spec?.sections.reduce((n, sec) => n + sec.topics.length, 0) || 24);
    // The same paragraph can be read, tested and submitted. Count it only once.
    const lessons = new Set([...readSet].filter(id => id.startsWith(s.id + '-g')));
    for (const [id, hw] of Object.entries(homework)) {
      if (id.startsWith(s.id + '-g') && hw.submitted) lessons.add(id);
    }
    for (const block of doneBlocks(s.id)) {
      const paragraph = block.replace(/^(hw_|para_quiz_|ubt-)/, '').replace(/-(kk|ru)-b1$/, '');
      if (paragraph.startsWith(s.id + '-g')) lessons.add(paragraph);
    }
    for (const sec of spec?.sections ?? []) {
      for (const topic of sec.topics) if (readSet.has(topic.id)) lessons.add(topic.id);
    }
    const completed = Math.min(total, lessons.size);
    const pct = total ? Math.min(100, (completed / total) * 100) : 0;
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
      document.getElementById('sq-main')?.scrollTo(0, 0);
      window.scrollTo(0, 0);
      setActiveSubject(found);
      setRailView('courses');
    }
  };

  const sections = [
    ['courses', LayoutGrid, t('Пәндер', 'Предметы')],
    ['tasks', CheckSquare, t('Тапсырмалар', 'Задания')],
    ['plan', CalendarDays, t('Жоспар', 'План')],
    ['library', BookOpen, t('Кітапхана', 'Библиотека')],
    ['groups', Users, t('Топтар', 'Группы')],
    ['st', Flame, 'СТ'],
    ['ai', Brain, 'AI'],
  ] as const;
  const renderIconRail = () => (
    <>
      <nav className="deck-nav" aria-label={t('Оқу бөлімдері', 'Разделы подготовки')}>
        {sections.map(([id, Icon, label]) =>
          <button key={id} aria-current={railView === id ? 'page' : undefined} onClick={() => setRailView(id)}>
            <Icon size={17}/>{label}
          </button>
        )}
        {onOpenLegacyAcademy && <button onClick={onOpenLegacyAcademy}><FolderKanban size={17}/>База</button>}
        {!pro && <button className="deck-pro" onClick={() => setActiveTab('subscription')}><Crown size={17}/>PRO</button>}
      </nav>
        {profileLoaded && showOnboarding && (
          <SubjectOnboardingModal
            language={effectiveLang}
            initial={profile}
            onComplete={(p) => void handleSaveProfile(p)}
            onSkip={() => setShowOnboarding(false)}
          />
        )}
    </>
  );

  if (railView === 'ai') {
    return (
      <MotionRoot>
        <div className="edu-root">
          <div className="edu-studio-frame ed-focus">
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
          <div className="edu-studio-frame ed-focus">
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
          <div className="edu-studio-frame ed-focus">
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
          <div className="edu-studio-frame ed-focus">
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

  const filters = [
    ['mine', t('Менің пәндерім', 'Мои предметы')],
    ['all', t('Барлығы', 'Все') + ' · ' + SUBJECTS.length],
    ['profile', t('Бейіндік', 'Профильные')],
    ['mandatory', t('Міндетті', 'Обязательные')],
    ['saved', t('Сақталған', 'Закладки')],
  ] as const;
  const q = query.trim().toLowerCase();
  const visible = (filter === 'mine' ? mySubjects : SUBJECTS).filter(s => {
    if (filter === 'mandatory' && !s.mandatory) return false;
    if (filter === 'profile' && s.mandatory) return false;
    if (filter === 'saved' && !savedSubjectIds.includes(s.id)) return false;
    return !q || [s.kk, s.ru].some(name => name.toLowerCase().includes(q));
  });
  const progress = mySubjects.map(subjectProgress);
  const done = progress.reduce((n,p) => n + p.completed, 0);
  const total = progress.reduce((n,p) => n + p.total, 0);

  return (
    <MotionRoot>
      <div className="edu-root">
        <div className="edu-studio-frame ed-focus">
          {renderIconRail()}
          <div className="deck-body">
            <div className="deck-hero">
              <LaunchArt/>
              <div className="deck-copy">
                <small>SQUAD ACADEMY</small>
                <h1>{t('ҰБТ-ға ', 'Подготовка ')}<em>{t('дайындық', 'к ЕНТ')}</em></h1>
                <p>{t('Менің пәндерім', 'Мои предметы')} · {done} / {total} {t('сабақ', 'уроков')}</p>
                <div>
                  <button onClick={() => setActiveTab('unt_class')}>{t('Сынақ ҰБТ', 'Пробный ЕНТ')}<ChevronRight size={18}/></button>
                  <button onClick={() => setShowOnboarding(true)}><Target size={17}/>{profile ? profile.targetScore + ' / 140' : t('Мақсат пен пәндер','Цель и предметы')}</button>
                </div>
              </div>
            </div>
            <div className="deck-toolbar">
              <div className="deck-filters">
                {filters.map(([id,label]) => <button key={id} aria-pressed={filter === id} onClick={() => {setFilter(id); setQuery('');}}>
                  {id === 'saved' && <Bookmark size={15}/>}{label}
                </button>)}
              </div>
              <label><Search size={18}/><input type="search" value={query} placeholder={t('Пәнді іздеу','Найти предмет')} aria-label={t('Пәнді іздеу','Найти предмет')}
                onChange={e => {setQuery(e.target.value); if (e.target.value) setFilter('all');}}/></label>
            </div>
            <div className="deck-grid" key={filter} data-mine={filter === 'mine'}>
              {visible.map((s,i) => {
                const { completed, total, pct } = subjectProgress(s);
                const pinned = savedSubjectIds.includes(s.id);
                const name = t(s.kk,s.ru);
                const pdf = OFFICIAL_DIGITAL_BOOKS.filter(b => b.subjectId === s.id).length;
                return <article key={s.id} className="deck-card" data-id={s.id} data-featured={!s.mandatory} style={{animationDelay: Math.min(i,5)*48+'ms'}}>
                  <button className="deck-open" onClick={() => openSubjectById(s.id)}>
                    <CoverArt id={s.id}/>
                    <span className="deck-tag">{s.mandatory ? t('Міндетті','Обязательный') : t('Бейіндік','Профильный')}</span>
                    <strong>{name}</strong>
                    <span className="deck-meta">{s.gradeSpan?.replace('сынып',t('сынып','классы'))}{pdf > 0 && ' · '+pdf+' PDF'}</span>
                    <span className="deck-foot">
                      <span>{completed} / {total}<span className="deck-track"><i style={{width:pct+'%'}}/></span></span>
                      <b>{completed === total ? t('Қайталау','Повторить') : completed ? t('Жалғастыру','Продолжить') : t('Бастау','Начать')} <ChevronRight size={16}/></b>
                    </span>
                  </button>
                  <button className="deck-pin" aria-label={t('Сақтау','Закладка')+' · '+name} aria-pressed={pinned} onClick={() => togglePin(s.id)}><Bookmark size={19} fill={pinned?'currentColor':'none'}/></button>
                </article>;
              })}
            </div>
            {!visible.length && <div className="deck-empty" role="status">
              {filter === 'saved' ? t('Пәнді сақтау үшін бетбелгіні басыңыз.', 'Нажмите на закладку на карточке предмета.') : t('Пән табылмады','Предмет не найден')}
              <button onClick={()=>{setFilter('all');setQuery('');}}>{t('Барлық пәндер','Все предметы')}</button>
            </div>}
          </div>
        </div>
      </div>
    </MotionRoot>
  );
};
