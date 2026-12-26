import { examTabs, type Exam } from './components/courses/examRoutes';
import {StudyOnboardingGate} from './components/study/StudyOnboarding';
import { HeroSetup } from './features/auth/HeroSetup';
import { AutoTranslate } from './features/i18n/AutoTranslate';
import { VerifyEmailGate } from './features/auth/VerifyEmailGate';
import React from 'react';
import { AppProvider, useApp, hasRememberedSession } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { XPToasts } from './components/XPToasts';
import { AuthModal } from './components/AuthModal';

import { FirestoreQuotaBanner } from './components/common/FirestoreQuotaBanner';
import './components/shell/shell.css';
import { RouteFallback } from './components/shell/RouteFallback';
import { shouldShowPublicLanding } from './components/landing/landingRoute';
import { learnSubjectFromPath, useSubjectHubRouting } from './features/subjectHub/routing';
import { SchoolReturnPill } from './features/school/SchoolReturnPill';
import { OmniCopilotPill } from './features/omni/OmniCopilotPill';
import { MemePopup } from './features/memes/MemePopup';
import { FestiveSnowCanvas } from './design/theme/FestiveSnowCanvas';
import { FounderBirthdayHost } from './features/birthday/FounderBirthdayModal';
import { FlyingSanta3D } from './features/newyear/FlyingSanta3D';

// Every tab is its own chunk: guests on the landing page and students opening
// one section no longer download every course bank up front.
const named = <K extends string>(load: () => Promise<Record<K, React.ComponentType<any>>>, key: K) =>
  React.lazy(() => load().then(module => ({ default: module[key] })));
const SquadHub = named(() => import('./components/SquadHub'), 'SquadHub');
const Dashboard = named(() => import('./components/Dashboard'), 'Dashboard');
const HistorySection = named(() => import('./components/HistorySection'), 'HistorySection');
const MathSection = named(() => import('./components/MathSection'), 'MathSection');
const MistakeBank = named(() => import('./components/MistakeBank'), 'MistakeBank');
const StudyTogether = named(() => import('./components/StudyTogether'), 'StudyTogether');
const ProgressPage = named(() => import('./components/ProgressPage'), 'ProgressPage');
const WeeklyChampionship = named(() => import('./components/WeeklyChampionship'), 'WeeklyChampionship');
const AdminPanel = named(() => import('./components/AdminPanel'), 'AdminPanel');
const MicroLessonsSection = named(() => import('./components/MicroLessonsSection'), 'MicroLessonsSection');
const FeynmanLab = named(() => import('./components/FeynmanLab'), 'FeynmanLab');
const ContentCenter = named(() => import('./components/ContentCenter'), 'ContentCenter');
const AliCourseMain = named(() => import('./components/aliCourse/AliCourseMain'), 'AliCourseMain');
const AliCuratorWidget = named(() => import('./components/aliCourse/AliCuratorWidget'), 'AliCuratorWidget');
const AlinurDjtCourseMain = named(() => import('./components/alinurDjtCourse/AlinurDjtCourseMain'), 'AlinurDjtCourseMain');
const AdminQuestionManager = named(() => import('./components/questionBank/AdminQuestionManager'), 'AdminQuestionManager');
const SquadFlowMain = named(() => import('./components/flow/SquadFlowMain'), 'SquadFlowMain');
const CreatorProfileModal = named(() => import('./components/flow/CreatorProfileModal'), 'CreatorProfileModal');
const CoursesHub = named(() => import('./components/courses/CoursesHub'), 'CoursesHub');
const PublicLanding = React.lazy(() => import('./components/landing/PublicLanding').then(module => ({ default: module.PublicLanding })));
const SquadPlannerMain = React.lazy(() => import('./features/planner/SquadPlannerMain').then(module => ({default:module.SquadPlannerMain})));
const VisualLab = React.lazy(() => import('./features/subjects/visual/VisualLab'));
const ClansMain = React.lazy(() => import('./features/clans/ClansMain'));
const SchoolMain = React.lazy(() => import('./features/school/SchoolMain'));
const KnowledgeMapMain = React.lazy(() => import('./features/knowledgeMap/KnowledgeMapMain').then(module => ({default:module.KnowledgeMapMain})));
const ContentFactoryAdmin = React.lazy(() => import('./features/contentFactory/ContentFactoryAdmin').then(module => ({default:module.ContentFactoryAdmin})));
const UntHub = React.lazy(() => import('./features/unt/UntHub').then(module => ({ default: module.UntHub })));
const Subscription = React.lazy(() => import('./features/unt/Subscription').then(module => ({ default: module.Subscription })));
const SubjectsMain = React.lazy(() => import('./features/subjects/SubjectsMain').then(module => ({ default: module.SubjectsMain })));
const TrainerMain = React.lazy(() => import('./features/trainer/TrainerMain').then(module => ({ default: module.TrainerMain })));
const LibraryMain = React.lazy(() => import('./features/library/LibraryMain').then(module => ({default:module.LibraryMain})));
const FeedbackHost = React.lazy(() => import('./features/feedback/FeedbackHost').then(module => ({default:module.FeedbackHost})));
const IeltsCourseMain = React.lazy(() => import('./features/ielts/IeltsCourseMain').then(module => ({default:module.IeltsCourseMain})));
const PythonCourseMain = React.lazy(() => import('./features/python/PythonCourseMain').then(module => ({ default: module.PythonCourseMain })));
const SquadOmniMain = React.lazy(() => import('./features/omni/SquadOmniMain').then(module => ({ default: module.SquadOmniMain })));
const SquadRadioMain = React.lazy(() => import('./features/radio/SquadRadioMain').then(module => ({ default: module.SquadRadioMain })));
const LegendsGachaMain = React.lazy(() => import('./features/legends/LegendsGachaMain').then(module => ({ default: module.LegendsGachaMain })));
const StCuratorMain = React.lazy(() => import('./features/stCurator/StCuratorMain').then(module => ({ default: module.StCuratorMain })));
const PlatformGuideMain = React.lazy(() => import('./features/guide/PlatformGuideMain').then(module => ({ default: module.PlatformGuideMain })));
const AiTeacherStudio = React.lazy(() => import('./features/eduFoundation/components/AiTeacherStudio').then(module => ({ default: module.AiTeacherStudio })));

const SatMain = React.lazy(() => import('./features/sat/SatMain'));

// A student who signed in on this device before skips the guest landing: the
// cabinet frame shows at once while Firebase restores the session, and the
// home chunk starts downloading in parallel instead of after auth.
const rememberedSession = typeof window !== 'undefined' && hasRememberedSession();
if (rememberedSession) void import('./components/Dashboard').catch(() => {});

/** Neutral cabinet frame shown while a remembered session is being restored. */
const SessionRestoreShell: React.FC = () => (
  <div className="sq-app" aria-busy="true">
    <aside className="sq-rail" aria-hidden="true" />
    <div className="sq-stage">
      <main id="sq-main" tabIndex={-1} className="sq-main">
        <RouteFallback />
      </main>
    </div>
  </div>
);

const REMOVED_STORY_TABS = ['squad_english', 'history_chronicle', 'squad_story', 'story'];

const AppContent: React.FC = () => {
  const { activeTab, setActiveTab, isAuthenticated, profileSetupError, authLoading } = useApp();
  const selectedExam = React.useRef<Exam | null>(null);
  React.useEffect(() => {
    if (isAuthenticated && selectedExam.current) {
      setActiveTab(examTabs[selectedExam.current]);
      selectedExam.current = null;
    }
  }, [isAuthenticated, setActiveTab]);
  const examPage = ['subscription', 'ai_teacher', 'ai-teacher', 'subjects', 'courses', 'idioms', 'unt_class', ...Object.values(examTabs)].includes(activeTab);
  const squadPage = ['team', 'chat', 'battle', 'challenges'].includes(activeTab);
  const restoringSession = authLoading && rememberedSession;

  // Hint for the static first paint in index.html: signed-in visitors get a
  // neutral splash instead of the guest hero. Not an auth signal, UI only.
  React.useEffect(() => {
    if (authLoading) return;
    try {
      if (isAuthenticated) localStorage.setItem('ubt_auth_hint', '1');
      else localStorage.removeItem('ubt_auth_hint');
    } catch {}
  }, [authLoading, isAuthenticated]);
  const [isQuestionManagerOpen, setIsQuestionManagerOpen] = React.useState(false);
  const [questionManagerSubject, setQuestionManagerSubject] = React.useState<'history' | 'math_literacy'>('math_literacy');
  const [urlCreatorId, setUrlCreatorId] = React.useState<string | null>(null);
  useSubjectHubRouting(activeTab, setActiveTab);
  // A tab saved before the story courses (English, Chronicle, Physics) were removed opens Courses.
  React.useEffect(() => {
    if (REMOVED_STORY_TABS.includes(activeTab)) setActiveTab('courses');
  }, [activeTab, setActiveTab]);

  React.useEffect(() => {
    (window as any).__openAdminQuestionManager = (
      subject: 'history' | 'math_literacy' = 'math_literacy'
    ) => {
      setQuestionManagerSubject(subject);
      setIsQuestionManagerOpen(true);
    };
    return () => {
      delete (window as any).__openAdminQuestionManager;
    };
  }, []);

  React.useEffect(() => {
    // 1. Expand Telegram WebApp if opened inside Telegram Mini App
    const tg = (window as any).Telegram?.WebApp;
    if (tg) {
      try {
        tg.ready();
        tg.expand();

        // Apply Telegram theme colors if provided
        if (tg.themeParams?.bg_color) {
          document.body.style.backgroundColor = tg.themeParams.bg_color;
        }
      } catch (err) {
        console.warn('[TelegramWebApp] Init warning:', err);
      }
    }

    // 2. Deep-link tab & creator routing (e.g. ?tab=flow or /u/ali or ?u=ali)
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const tabParam = searchParams.get('tab');
      if (tabParam && learnSubjectFromPath(window.location.pathname) === null) {
        if (tabParam === 'subjects' || tabParam === 'pander') {
          setActiveTab('subjects');
        } else if (tabParam === 'trainer' || tabParam === 'trenazher') {
          setActiveTab('trainer');
        } else if (tabParam === 'unt' || tabParam === 'unt_class') {
          setActiveTab('unt_class');
        } else if (tabParam === 'ai_teacher' || tabParam === 'ai-teacher' || tabParam === 'teacher') {
          setActiveTab('ai_teacher');
        } else if (tabParam === 'library' || tabParam === 'kitaphana') {
          setActiveTab('library');
        } else if (tabParam === 'worlds' || tabParam === 'knowledge-worlds' || tabParam === 'knowledge_worlds' || tabParam === 'galamdar') {
          setActiveTab('subjects'); // «Ғаламдар» was removed; old links land on Пәндер
        } else if (tabParam === 'squad-planner' || tabParam === 'squad_planner' || tabParam === 'planner') {
          setActiveTab('squad_planner');
        } else if (tabParam === 'flow' || tabParam === 'squad-flow' || tabParam === 'squad_flow') {
          setActiveTab('flow');
        } else if (tabParam === 'courses' || tabParam === 'kurs' || tabParam === 'kurslar') {
          setActiveTab('courses');
        } else if (tabParam === 'ali-course' || tabParam === 'ali_course') {
          setActiveTab('ali_course');
        } else if (tabParam === 'djt-course' || tabParam === 'djt_course' || tabParam === 'alinur_djt') {
          setActiveTab('djt_course');
        } else if (tabParam === 'ielts' || tabParam === 'ielts-course' || tabParam === 'ielts_course') {
          setActiveTab('ielts_course');
        } else if (tabParam === 'sat' || tabParam === 'sat-prep' || tabParam === 'sat_prep') {
          setActiveTab('sat_prep');
        } else if (tabParam === 'idioms' || tabParam === 'idiom') {
          setActiveTab('idioms');
        } else if (tabParam === 'python' || tabParam === 'python-course' || tabParam === 'python_course') {
          setActiveTab('python_course');
        } else if (tabParam === 'omni' || tabParam === 'squad-omni' || tabParam === 'squad_omni' || tabParam === 'astra') {
          setActiveTab('omni');
        } else if (tabParam === 'radio' || tabParam === 'squad-radio' || tabParam === 'squad_radio' || tabParam === 'podcast') {
          setActiveTab('squad_radio');
        } else if (tabParam === 'gacha' || tabParam === 'legends' || tabParam === 'legends_gacha' || tabParam === 'cards') {
          setActiveTab('legends_gacha');
        } else if (tabParam === 'st_curator' || tabParam === 'st' || tabParam === 'curator') {
          setActiveTab('st_curator');
        } else if (tabParam === 'platform_guide' || tabParam === 'guide' || tabParam === 'pdf_guide') {
          setActiveTab('platform_guide');
        } else if (tabParam === 'squad-story' || tabParam === 'squad_story' || tabParam === 'story') {
          setActiveTab('courses'); // the physics story course was removed
        } else if (tabParam === 'mock-unt' || tabParam === 'mock_unt') {
          setActiveTab('unt_class');
        } else if (tabParam === 'subscription' || tabParam === 'zhazylym') {
          setActiveTab('subscription');
        } else if (REMOVED_STORY_TABS.includes(tabParam)) {
          setActiveTab('courses'); // English and Chronicle story courses were removed
        } else if (['history', 'math', 'team', 'chat', 'battle', 'challenges'].includes(tabParam)) {
          setActiveTab(tabParam);
        }
      }

      // Check creator profile route: /u/{username} or ?u={username}
      const path = window.location.pathname;
      const uMatch = path.match(/^\/u\/([a-zA-Z0-9_]+)/);
      const userParam = searchParams.get('u') || searchParams.get('creator');
      const creatorTarget = uMatch ? uMatch[1] : userParam;
      if (creatorTarget) {
        setUrlCreatorId(creatorTarget);
      }
    }
  }, [setActiveTab]);

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'visual_lab':
        return import.meta.env.DEV ? <VisualLab /> : <Dashboard />;
      case 'knowledge_map':
        return <KnowledgeMapMain/>;
      case 'squad_planner':
        return <SquadPlannerMain/>;
      case 'unt_class':
      case 'mock_unt':
        return <UntHub />;
      case 'subscription':
        return <Subscription />;
      case 'ai_teacher':
      case 'ai-teacher':
        return <AiTeacherStudio />;
      case 'library':
        return <LibraryMain />;
      case 'subjects':
        return <SubjectsMain />;
      case 'trainer':
        return <TrainerMain />;
      case 'dashboard':
        return <Dashboard />;
      case 'courses':
        return <CoursesHub />;
      case 'flow':
      case 'squad_flow':
        return <SquadFlowMain />;
      case 'ali_course':
        return <AliCourseMain />;
      case 'djt_course':
      case 'alinur_djt':
        return <AlinurDjtCourseMain />;
      case 'ielts_course':
        return <IeltsCourseMain />;
      case 'sat_prep':
        return <SatMain />;
      case 'python_course':
      case 'python':
        return <PythonCourseMain />;
      case 'omni':
      case 'squad_omni':
        return <SquadOmniMain />;
      case 'squad_radio':
      case 'radio':
        return <SquadRadioMain />;
      case 'legends_gacha':
      case 'gacha':
      case 'legends':
        return <LegendsGachaMain />;
      case 'st_curator':
      case 'st':
        return <StCuratorMain />;
      case 'platform_guide':
      case 'guide':
        return <PlatformGuideMain />;
      case 'idioms':
        return <IeltsCourseMain key="idioms" startWithIdioms />;
      case 'history_chronicle':
      case 'squad_english':
      case 'squad_story':
      case 'story':
        return <CoursesHub />; // removed courses; the effect above also resets the tab
      case 'history':
        return <HistorySection />;
      case 'math':
        return <MathSection />;
      case 'microlessons':
        return <MicroLessonsSection />;
      case 'feynman':
        return <FeynmanLab />;
      case 'content':
        return <ContentCenter />;
      case 'mistakes':
        return <MistakeBank />;
      case 'study':
        return <StudyTogether />;
      case 'progress':
        return <ProgressPage />;
      case 'championship':
        return <WeeklyChampionship />;
      case 'team':
      case 'battle':
      case 'challenges':
      case 'chat':
        return <SquadHub active={activeTab} />;
      case 'clans':
        return <ClansMain />;
      case 'school':
        return <SchoolMain />;
      case 'admin':
        return <AdminPanel />;
      case 'content_factory':
        return <ContentFactoryAdmin/>;
      default:
        return <Dashboard />;
    }
  };


  const isFlow = activeTab === 'flow' || activeTab === 'squad_flow';
  // Dev-only visual QA / live preview: persist across in-app route changes for this tab session.
  const shellPreview = import.meta.env.DEV && (() => {
    try {
      if (new URLSearchParams(window.location.search).has('shell-preview')) {
        sessionStorage.setItem('ubt_dev_shell_preview', '1');
        return true;
      }
      return sessionStorage.getItem('ubt_dev_shell_preview') === '1';
    } catch {
      return false;
    }
  })();
  React.useEffect(() => {
    if (!import.meta.env.DEV) return;
    const previewTab = new URLSearchParams(window.location.search).get('shell-preview');
    if (previewTab && previewTab !== '1') setActiveTab(previewTab);
  }, [setActiveTab]);
  const creatorModal = urlCreatorId && (
    <CreatorProfileModal
      isOpen={!!urlCreatorId}
      onClose={() => {
        setUrlCreatorId(null);
        if (window.location.pathname.startsWith('/u/')) {
          window.history.pushState({}, '', '/');
        }
      }}
      creatorId={urlCreatorId}
      onSelectCreator={(nextId: string) => setUrlCreatorId(nextId)}
      onSelectPost={() => {
        setUrlCreatorId(null);
        setActiveTab('flow');
      }}
    />
  );

  if (isFlow) {
    return (
      <div className="sq-flow-frame">
        <XPToasts />
        {!isAuthenticated && !restoringSession && !shellPreview && <AuthModal />}
        <React.Suspense fallback={<RouteFallback />}>
          <SquadFlowMain />
          {creatorModal}
        </React.Suspense>
      </div>
    );
  }

  if (restoringSession && !shellPreview) {
    return <SessionRestoreShell />;
  }
  if (!shellPreview && shouldShowPublicLanding({authenticated:isAuthenticated,profileError:profileSetupError,activeTab,pathname:window.location.pathname,search:window.location.search,telegramData:(window as any).Telegram?.WebApp?.initData || ''})) {
    return <React.Suspense fallback={<div className="min-h-screen" aria-busy="true"/>}><PublicLanding onExamChange={exam => { selectedExam.current = exam; }}/></React.Suspense>;
  }
  return (
    <div className="sq-app">
      <a className="b-skip" href="#sq-main">Негізгі мазмұнға өту</a>
      <XPToasts />

      {/* Private Group Authentication / Onboarding */}
      {!isAuthenticated && !shellPreview && <AuthModal />}

      <Sidebar />

      <div className="sq-stage">
        <FirestoreQuotaBanner />
        <Navbar />
        <main id="sq-main" tabIndex={-1} className="sq-main">
          <React.Suspense fallback={<RouteFallback />}>
            {renderActiveTab()}
          </React.Suspense>
        </main>
      </div>

      <React.Suspense fallback={null}>
        {/* Floating curator widget (Ali); hidden where it would cover a composer, call controls or exam answers */}
        {!examPage && !squadPage && activeTab !== 'study' && activeTab !== 'school' && activeTab !== 'python_course' && activeTab !== 'python' && activeTab !== 'omni' && activeTab !== 'squad_omni' && activeTab !== 'squad_radio' && activeTab !== 'legends_gacha' && activeTab !== 'st_curator' && activeTab !== 'ai_teacher' && activeTab !== 'library' && activeTab !== 'subjects' && (
          <div className="squad-study-widget"><AliCuratorWidget /></div>
        )}

        {isQuestionManagerOpen && (
          <AdminQuestionManager
            isOpen={isQuestionManagerOpen}
            onClose={() => setIsQuestionManagerOpen(false)}
            initialSubject={questionManagerSubject}
          />
        )}

        {creatorModal}
      </React.Suspense>
      {!examPage && !squadPage && <><FestiveSnowCanvas /><FlyingSanta3D /></>}
      <FounderBirthdayHost />
      <SchoolReturnPill />
      <OmniCopilotPill />
      <MemePopup />
    </div>
  );
};
export default function App() {
  return (
    <AppProvider>
      <AppContent />
      <StudyOnboardingGate />
      <HeroSetup />
      <VerifyEmailGate />
      <AutoTranslate />
      <React.Suspense fallback={null}><FeedbackHost /></React.Suspense>
    </AppProvider>
  );
}
// source of truth: main (squad-omni-1.0)
