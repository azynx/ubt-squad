import {StudyOnboardingGate} from './components/study/StudyOnboarding';
import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { XPToasts } from './components/XPToasts';
import { AuthModal } from './components/AuthModal';

import { Dashboard } from './components/Dashboard';
import { HistorySection } from './components/HistorySection';
import { MathSection } from './components/MathSection';
import { FriendBattle } from './components/FriendBattle';
import { MistakeBank } from './components/MistakeBank';
import { StudyTogether } from './components/StudyTogether';
import { FriendChallenges } from './components/FriendChallenges';
import { ProgressPage } from './components/ProgressPage';
import { TeamPanel } from './components/TeamPanel';
import { WeeklyChampionship } from './components/WeeklyChampionship';
import { SquadChat } from './components/SquadChat';
import { AdminPanel } from './components/AdminPanel';
import { MicroLessonsSection } from './components/MicroLessonsSection';
import { FeynmanLab } from './components/FeynmanLab';
import { ContentCenter } from './components/ContentCenter';
import { AliCourseMain } from './components/aliCourse/AliCourseMain';
import { AliCuratorWidget } from './components/aliCourse/AliCuratorWidget';
import { MockUntMain } from './components/mockUnt/MockUntMain';
import { AlinurDjtCourseMain } from './components/alinurDjtCourse/AlinurDjtCourseMain';
import { AdminQuestionManager } from './components/questionBank/AdminQuestionManager';
import { SquadFlowMain } from './components/flow/SquadFlowMain';
import { CreatorProfileModal } from './components/flow/CreatorProfileModal';
import { CoursesHub } from './components/courses/CoursesHub';
import { FirestoreQuotaBanner } from './components/common/FirestoreQuotaBanner';
import { shouldShowPublicLanding } from './components/landing/landingRoute';
import { learnSubjectFromPath, useSubjectHubRouting } from './features/subjectHub/routing';
const PublicLanding = React.lazy(() => import('./components/landing/PublicLanding').then(module => ({ default: module.PublicLanding })));
const SquadStoryMain = React.lazy(() => import('./components/story/SquadStoryMain').then(module => ({ default: module.SquadStoryMain })));
const SquadPlannerMain = React.lazy(() => import('./features/planner/SquadPlannerMain').then(module => ({default:module.SquadPlannerMain})));
const KnowledgeMapMain = React.lazy(() => import('./features/knowledgeMap/KnowledgeMapMain').then(module => ({default:module.KnowledgeMapMain})));
const SubjectHubMain = React.lazy(() => import('./features/subjectHub/SubjectHubMain').then(module => ({default:module.SubjectHubMain})));
const ContentFactoryAdmin = React.lazy(() => import('./features/contentFactory/ContentFactoryAdmin').then(module => ({default:module.ContentFactoryAdmin})));
const KnowledgeWorldsMain = React.lazy(() => import('./features/knowledgeWorlds/KnowledgeWorldsMain').then(module => ({default:module.KnowledgeWorldsMain})));

const AppContent: React.FC = () => {
  const { activeTab, setActiveTab, isAuthenticated, profileSetupError } = useApp();
  const [isQuestionManagerOpen, setIsQuestionManagerOpen] = React.useState(false);
  const [questionManagerSubject, setQuestionManagerSubject] = React.useState<'history' | 'math_literacy'>('math_literacy');
  const [urlCreatorId, setUrlCreatorId] = React.useState<string | null>(null);
  useSubjectHubRouting(activeTab, setActiveTab);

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
        if (tabParam === 'worlds' || tabParam === 'knowledge-worlds' || tabParam === 'knowledge_worlds' || tabParam === 'galamdar') {
          setActiveTab('worlds');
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
        } else if (tabParam === 'squad-story' || tabParam === 'squad_story' || tabParam === 'story') {
          setActiveTab('squad_story');
        } else if (tabParam === 'mock-unt' || tabParam === 'mock_unt') {
          setActiveTab('mock_unt');
        } else if (tabParam === 'squad_english') {
          setActiveTab('squad_english');
        } else if (tabParam === 'history_chronicle') {
          setActiveTab('history_chronicle');
        } else if (tabParam === 'history' || tabParam === 'math') {
          setActiveTab(tabParam as any);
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
    if (activeTab.startsWith('learn:')) return <React.Suspense fallback={<div className="p-8 text-slate-300" role="status">SQUAD LEARNING…</div>}><SubjectHubMain key={activeTab} subjectId={activeTab.slice(6)}/></React.Suspense>;
    switch (activeTab) {
      case 'knowledge_map':
        return <React.Suspense fallback={<div className="p-8 text-slate-300">SQUAD TWIN…</div>}><KnowledgeMapMain/></React.Suspense>;
      case 'squad_planner':
        return <React.Suspense fallback={<div className="p-8 text-stone-200">SQUAD PLANNER…</div>}><SquadPlannerMain/></React.Suspense>;
      case 'worlds':
      case 'knowledge_worlds':
        return (
          <React.Suspense fallback={<div className="p-8 text-slate-300" role="status">KNOWLEDGE WORLDS жүктелуде…</div>}>
            <KnowledgeWorldsMain />
          </React.Suspense>
        );
      case 'dashboard':
        return <Dashboard />;
      case 'courses':
        return <CoursesHub />;
      case 'flow':
      case 'squad_flow':
        return <SquadFlowMain />;
      case 'mock_unt':
        return <MockUntMain />;
      case 'ali_course':
        return <AliCourseMain />;
      case 'djt_course':
      case 'alinur_djt':
        return <AlinurDjtCourseMain />;
      case 'history_chronicle':
        return <React.Suspense fallback={<div className="p-8 text-slate-300">Мұрағат жүктелуде…</div>}><SquadStoryMain key="history_chronicle" courseId="history_chronicle" /></React.Suspense>;
      case 'squad_english':
        return <React.Suspense fallback={<div className="p-8 text-stone-200">История загружается…</div>}><SquadStoryMain key="squad_english" courseId="squad_english" /></React.Suspense>;
      case 'squad_story':
      case 'story':
        return <React.Suspense fallback={<div className="p-8 text-slate-300">SQUAD STORY жүктелуде…</div>}><SquadStoryMain /></React.Suspense>;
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
      case 'battle':
        return <FriendBattle />;
      case 'mistakes':
        return <MistakeBank />;
      case 'study':
        return <StudyTogether />;
      case 'challenges':
        return <FriendChallenges />;
      case 'progress':
        return <ProgressPage />;
      case 'team':
        return <TeamPanel />;
      case 'championship':
        return <WeeklyChampionship />;
      case 'chat':
        return <SquadChat />;
      case 'admin':
        return <AdminPanel />;
      case 'content_factory':
        return <React.Suspense fallback={<p>Editorial workspace…</p>}><ContentFactoryAdmin/></React.Suspense>;
      default:
        return <Dashboard />;
    }
  };

  const isFlow = activeTab === 'flow' || activeTab === 'squad_flow';

  if (isFlow) {
    return (
      <div className="fixed inset-0 h-[100dvh] w-full bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950 overflow-hidden z-30">
        <XPToasts />
        {!isAuthenticated && <AuthModal />}
        <SquadFlowMain />
        {urlCreatorId && (
          <CreatorProfileModal
            isOpen={!!urlCreatorId}
            onClose={() => {
              setUrlCreatorId(null);
              if (window.location.pathname.startsWith('/u/')) {
                window.history.pushState({}, '', '/');
              }
            }}
            creatorId={urlCreatorId}
            onSelectCreator={(nextId) => setUrlCreatorId(nextId)}
            onSelectPost={() => {
              setUrlCreatorId(null);
              setActiveTab('flow');
            }}
          />
        )}
      </div>
    );
  }

  if (shouldShowPublicLanding({authenticated:isAuthenticated,profileError:profileSetupError,activeTab,pathname:window.location.pathname,search:window.location.search,telegramData:(window as any).Telegram?.WebApp?.initData || ''})) {
    return <React.Suspense fallback={<div className="min-h-screen bg-[#0B1220]" aria-busy="true"/>}><PublicLanding/></React.Suspense>;
  }
  return (
    <div className="min-h-screen bg-[#070A12] kw-cosmos-bg text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Floating XP Toast Notifications */}
      <XPToasts />

      {/* Floating Live AI Curator: Али */}
      <div className="squad-study-widget"><AliCuratorWidget /></div>

      {/* Private Group Authentication / Onboarding */}
      {!isAuthenticated && <AuthModal />}

      {/* Top Quota Notification Banner if limit exceeded */}
      <FirestoreQuotaBanner />

      {/* Top Navbar */}
      <Navbar />

      {/* Body: Sidebar + Main Content */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 pb-24 lg:pb-8">
          {renderActiveTab()}
        </main>
      </div>

      {/* Question Bank Manager Modal */}
      {isQuestionManagerOpen && (
        <AdminQuestionManager
          isOpen={isQuestionManagerOpen}
          onClose={() => setIsQuestionManagerOpen(false)}
          initialSubject={questionManagerSubject}
        />
      )}

      {/* URL Creator Profile Deep-link Modal */}
      {urlCreatorId && (
        <CreatorProfileModal
          isOpen={!!urlCreatorId}
          onClose={() => {
            setUrlCreatorId(null);
            if (window.location.pathname.startsWith('/u/')) {
              window.history.pushState({}, '', '/');
            }
          }}
          creatorId={urlCreatorId}
          onSelectCreator={(nextId) => setUrlCreatorId(nextId)}
          onSelectPost={() => {
            setUrlCreatorId(null);
            setActiveTab('flow');
          }}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
      <StudyOnboardingGate />
    </AppProvider>
  );
}
