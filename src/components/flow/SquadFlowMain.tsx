import React, { useState, useEffect, useRef } from 'react';
import {
  Zap,
  Plus,
  Bookmark,
  Users,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  Search,
  Flame,
  ArrowUp,
  ArrowDown,
  X,
  Volume2,
  VolumeX,
  ArrowLeft,
  Music,
  Home
} from 'lucide-react';
import {
  FlowPost,
  ComboMilestone,
  COMBO_MILESTONES,
  FlowSessionStats
} from '../../types/flow';
import {
  fetchFlowPosts,
  getUserFlowStats,
  persistUserFlowAnswer,
  findEligibleBossQuestions,
  getBossAccuracyPercent,
  FlowDebugExclusion
} from '../../services/flowService';
import { flushSeenPostsToFirebase } from '../../services/flowAlgorithmService';
import { squadSounds } from '../../services/musicService';
import { FlowCard } from './FlowCard';
import { SpecialFlowCard } from './SpecialFlowCard';
import { FlowCommentsModal } from './FlowCommentsModal';
import { FlowReportModal } from './FlowReportModal';
import { CreateFlowPostModal } from './CreateFlowPostModal';
import { FlowAdminModerationModal } from './FlowAdminModerationModal';
import { CreatorProfileModal } from './CreatorProfileModal';
import { ShareFlowPostModal } from './ShareFlowPostModal';
import { SendChallengeModal } from './SendChallengeModal';
import { FlowSearchModal } from './FlowSearchModal';
import { UserAvatar } from '../common/UserAvatar';
import { UserProfileModal } from '../profile/UserProfileModal';
import { useApp } from '../../context/AppContext';

export const SquadFlowMain: React.FC = () => {
  const { currentUser, currentGroup, setActiveTab, addXpNotification, triggerCelebration } = useApp();
  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';

  // Minimal requested tabs: Саған | SQUAD | Жазылымдар
  const [activeSubTab, setActiveSubTab] = useState<'for_you' | 'squad' | 'following'>('for_you');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const [posts, setPosts] = useState<FlowPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [pageOffset, setPageOffset] = useState(0);

  // SQUAD SOUNDS mute state
  const [isMuted, setIsMuted] = useState(squadSounds.isMuted());

  // Combo & Game Layer state
  const [currentCombo, setCurrentCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(currentUser?.bestCombo || 0);
  const [brokenMessage, setBrokenMessage] = useState(false);
  const [activeMilestone, setActiveMilestone] = useState<ComboMilestone | null>(null);

  const [sessionStats, setSessionStats] = useState<FlowSessionStats>({
    sessionStartedAt: Date.now(),
    questionsAnswered: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    currentCombo: 0,
    highestComboInSession: 0
  });

  const [specialCardStep, setSpecialCardStep] = useState<'progress' | 'fun_joke' | null>(null);
  const [shownJokeMilestone, setShownJokeMilestone] = useState(false);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAdminModOpen, setIsAdminModOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isAdminDebugOpen, setIsAdminDebugOpen] = useState(false);
  const [debugExclusions, setDebugExclusions] = useState<FlowDebugExclusion[]>([]);

  const [activeCommentPost, setActiveCommentPost] = useState<FlowPost | null>(null);
  const [activeReportPost, setActiveReportPost] = useState<FlowPost | null>(null);
  const [activeSharePost, setActiveSharePost] = useState<FlowPost | null>(null);

  const [activeCreatorId, setActiveCreatorId] = useState<string | null>(null);
  const [challengePost, setChallengePost] = useState<FlowPost | null>(null);
  const [challengeRecipient, setChallengeRecipient] = useState<{
    id: string;
    name: string;
    avatar: string;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Check if current user needs profile onboarding
  useEffect(() => {
    if (currentUser?.id && !currentUser.isGuest) {
      const onboardKey = `squad_flow_profile_onboarded_${currentUser.id}`;
      const hasOnboarded = localStorage.getItem(onboardKey) === 'true';
      const isAutoUsername = !currentUser.username || currentUser.username.startsWith('user_');
      const isDefaultBio = !currentUser.bio || currentUser.bio === 'Оқуға дайын' || currentUser.bio === 'ҰБТ-ға бірге дайындалайық ⚡';

      if (!hasOnboarded && isAutoUsername && isDefaultBio) {
        setIsOnboardingOpen(true);
      }
    }
  }, [currentUser?.id, currentUser?.username, currentUser?.bio, currentUser?.isGuest]);

  // Subscribe to sound changes & clean stop on unmount
  useEffect(() => {
    const unsub = squadSounds.subscribe(() => {
      setIsMuted(squadSounds.isMuted());
    });
    return () => {
      unsub();
      squadSounds.stop();
    };
  }, []);

  // Flush accumulated seen posts to Firebase on unmount
  useEffect(() => {
    return () => {
      if (currentUser?.id) {
        flushSeenPostsToFirebase(currentUser.id);
      }
    };
  }, [currentUser?.id]);

  // Load permanent best combo
  useEffect(() => {
    if (currentUser?.id) {
      getUserFlowStats(currentUser.id).then((stats) => {
        if (stats.bestCombo > 0) {
          setBestCombo(stats.bestCombo);
        }
      });
    }
  }, [currentUser?.id]);

  // Load feed posts
  const loadPosts = async (
    tab: 'for_you' | 'squad' | 'following',
    tag: string | null = null,
    reset = true
  ) => {
    if (reset) {
      setLoading(true);
      setPageOffset(0);
    }

    const offsetToUse = reset ? 0 : pageOffset;
    const result = await fetchFlowPosts({
      tab,
      currentUserId: currentUser?.id,
      currentSquadId: currentGroup?.id,
      weakestSubject: currentUser?.weakestSubject,
      strongestSubject: currentUser?.strongestSubject,
      selectedTag: tag || undefined,
      offset: offsetToUse,
      limitCount: 15,
      isAdmin: Boolean(isAdmin)
    });

    if (result.debugExclusions) {
      setDebugExclusions(result.debugExclusions);
    }

    if (reset) {
      setPosts(result.posts);
      if (containerRef.current) {
        containerRef.current.scrollTo({ top: 0, behavior: 'instant' });
      }
      if (result.posts[0]) {
        squadSounds.playTrackForPost(result.posts[0].musicTrackId);
      }
    } else {
      setPosts((prev) => [...prev, ...result.posts]);
    }

    setHasMore(result.hasMore);
    setPageOffset(offsetToUse + 15);
    setLoading(false);
  };

  useEffect(() => {
    loadPosts(activeSubTab, selectedTag, true);
  }, [activeSubTab, selectedTag, currentUser?.id, currentGroup?.id]);

  // Deep-link post handling (?post=post_id)
  useEffect(() => {
    if (typeof window !== 'undefined' && posts.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const targetPostId = params.get('post');
      if (targetPostId) {
        const foundIdx = posts.findIndex((p) => p.id === targetPostId);
        if (foundIdx >= 0 && containerRef.current) {
          const children = containerRef.current.children;
          if (children[foundIdx]) {
            (children[foundIdx] as HTMLElement).scrollIntoView({ behavior: 'smooth' });
          }
        }
      }
    }
  }, [posts]);

  // Handle scroll snap index calculation & audio track update
  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, clientHeight, scrollHeight } = containerRef.current;
    if (clientHeight === 0) return;
    const idx = Math.round(scrollTop / clientHeight);

    if (idx !== currentIndex && posts[idx]) {
      setCurrentIndex(idx);
      squadSounds.playTrackForPost(posts[idx].musicTrackId);
    }

    // Load next batch if near bottom
    if (scrollHeight - (scrollTop + clientHeight) < 400 && hasMore && !loading) {
      loadPosts(activeSubTab, selectedTag, false);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'j') {
        scrollNext();
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        scrollPrev();
      } else if (e.key === 'm') {
        squadSounds.toggleMute();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, posts]);

  const scrollNext = () => {
    if (!containerRef.current) return;
    const { clientHeight } = containerRef.current;
    containerRef.current.scrollBy({ top: clientHeight, behavior: 'smooth' });
  };

  const scrollPrev = () => {
    if (!containerRef.current) return;
    const { clientHeight } = containerRef.current;
    containerRef.current.scrollBy({ top: -clientHeight, behavior: 'smooth' });
  };

  const handlePostCreated = (newPost: FlowPost) => {
    setPosts((prev) => [newPost, ...prev]);
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    squadSounds.playTrackForPost(newPost.musicTrackId);
  };

  const handleAnswerCompleted = async (params: {
    postId: string;
    isFirstAnswer: boolean;
    isCorrect: boolean;
    isBoss?: boolean;
  }) => {
    const { isFirstAnswer, isCorrect, isBoss } = params;
    if (!isFirstAnswer) return;

    const nextAnswered = sessionStats.questionsAnswered + 1;
    const nextCorrect = sessionStats.correctAnswers + (isCorrect ? 1 : 0);
    const nextWrong = sessionStats.wrongAnswers + (isCorrect ? 0 : 1);

    if (isCorrect) {
      const nextCombo = currentCombo + 1;
      const nextHighest = Math.max(sessionStats.highestComboInSession, nextCombo);
      const nextBest = Math.max(bestCombo, nextCombo);

      setCurrentCombo(nextCombo);
      if (nextBest > bestCombo) setBestCombo(nextBest);

      setSessionStats({
        ...sessionStats,
        questionsAnswered: nextAnswered,
        correctAnswers: nextCorrect,
        wrongAnswers: nextWrong,
        currentCombo: nextCombo,
        highestComboInSession: nextHighest
      });

      if (COMBO_MILESTONES[nextCombo]) {
        const milestone = COMBO_MILESTONES[nextCombo];
        setActiveMilestone(milestone);
        if (addXpNotification) {
          addXpNotification(milestone.bonusXp, `${milestone.message} (+${milestone.bonusXp} XP)`);
        }
        if (triggerCelebration) triggerCelebration();
        setTimeout(() => setActiveMilestone(null), 3500);
      }

      if (currentUser?.id) {
        persistUserFlowAnswer({
          userId: currentUser.id,
          isFirstAnswer: true,
          isCorrect: true,
          currentCombo: nextCombo,
          isBoss
        });
      }
    } else {
      setCurrentCombo(0);
      setBrokenMessage(true);
      setTimeout(() => setBrokenMessage(false), 2000);

      setSessionStats({
        ...sessionStats,
        questionsAnswered: nextAnswered,
        correctAnswers: nextCorrect,
        wrongAnswers: nextWrong,
        currentCombo: 0
      });

      if (currentUser?.id) {
        persistUserFlowAnswer({
          userId: currentUser.id,
          isFirstAnswer: true,
          isCorrect: false,
          currentCombo: 0,
          isBoss
        });
      }
    }

    if (nextAnswered >= 50 && !shownJokeMilestone) {
      setShownJokeMilestone(true);
      setSpecialCardStep('fun_joke');
    } else if (nextAnswered % 20 === 0 && nextAnswered > 0) {
      setSpecialCardStep('progress');
    }
  };

  const bossCandidates = findEligibleBossQuestions(posts);
  const bossPostIds = new Set(bossCandidates.map((b) => b.id));

  return (
    <div className="fixed inset-0 h-[100dvh] w-full bg-slate-950 text-slate-100 flex flex-col font-sans select-none overflow-hidden z-30">
      {/* 3. MINIMAL TOP UI: SQUAD FLOW | Саған | SQUAD | Жазылымдар | Search | Create | Sounds */}
      <header className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-6 py-2.5 bg-gradient-to-b from-slate-950/95 via-slate-950/70 to-transparent backdrop-blur-md flex items-center justify-between pointer-events-auto">
        {/* Left: Exit to Dashboard + SQUAD FLOW Brand */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1.5 transition-all text-xs font-bold cursor-pointer shadow-lg"
            title="Басты бетке қайту"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Шығу</span>
          </button>

          <div className="flex items-center gap-1.5">
            <span className="font-black text-sm tracking-wider text-white">SQUAD FLOW</span>
          </div>
        </div>

        {/* Center: 3 Minimal Tabs (Саған | SQUAD | Жазылымдар) */}
        <div className="flex items-center gap-1 bg-slate-900/80 border border-slate-800/80 rounded-2xl p-1 backdrop-blur-md shadow-xl">
          {[
            { id: 'for_you', label: 'Саған' },
            { id: 'squad', label: 'SQUAD' },
            { id: 'following', label: 'Жазылымдар' }
          ].map((tab) => {
            const isTabActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveSubTab(tab.id as any);
                  setSelectedTag(null);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isTabActive
                    ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right: Sound Mute + Search + Create Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* SQUAD SOUNDS Toggle */}
          <button
            onClick={() => squadSounds.toggleMute()}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              isMuted
                ? 'bg-slate-900/80 border-slate-850 text-slate-400 hover:text-white'
                : 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-md shadow-amber-500/10'
            }`}
            title={isMuted ? 'Музыканы қосу' : 'Музыканы өшіру'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Search / Discover */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-850 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Іздеу"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Admin Moderation Button */}
          {isAdmin && (
            <button
              onClick={() => setIsAdminModOpen(true)}
              className="p-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25 transition-colors cursor-pointer"
              title="Модерация"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
          )}

          {/* Admin Debug Diagnostic Button */}
          {isAdmin && (
            <button
              onClick={() => setIsAdminDebugOpen(true)}
              className="px-2 py-1.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 hover:bg-purple-500/25 transition-colors cursor-pointer flex items-center gap-1 text-xs font-bold"
              title="Лента диагностикасы (Тек әкімшіге)"
            >
              <span>🛠️</span>
              {debugExclusions.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-purple-500 text-slate-950 text-[10px] font-black">
                  {debugExclusions.length}
                </span>
              )}
            </button>
          )}

          {/* Create Post */}
          <button
            onClick={() => setIsCreateOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 flex items-center gap-1 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span className="hidden sm:inline">Жариялау</span>
          </button>

          {/* Current User Profile Avatar */}
          {currentUser?.id && (
            <button
              onClick={() => setActiveCreatorId(currentUser.id)}
              className="p-0.5 rounded-full ring-2 ring-amber-500/40 hover:ring-amber-300 hover:scale-105 transition-all cursor-pointer shadow-lg shrink-0"
              title="Менің SQUAD профилім"
            >
              <UserAvatar
                avatar={currentUser.avatar}
                name={currentUser.name}
                size="xs"
              />
            </button>
          )}
        </div>
      </header>

      {/* Floating Combo Indicator (Visible but unobtrusive) */}
      {currentCombo > 0 && (
        <div className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-slate-900/90 border border-amber-500/40 text-amber-300 text-xs font-black flex items-center gap-1.5 shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95">
          <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400 animate-pulse" />
          <span>🔥 x{currentCombo} COMBO</span>
          {bestCombo > 0 && (
            <span className="text-[10px] text-slate-400 font-mono pl-1 border-l border-slate-700">
              Рекорд: x{bestCombo}
            </span>
          )}
        </div>
      )}

      {brokenMessage && (
        <div className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-rose-950/90 border border-rose-500/50 text-rose-300 text-xs font-extrabold flex items-center gap-1.5 shadow-2xl backdrop-blur-md animate-in fade-in duration-200">
          <span>💥 COMBO үзілді</span>
        </div>
      )}

      {/* Milestone Overlay Alert */}
      {activeMilestone && (
        <div className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 text-xs font-black flex items-center gap-2 shadow-2xl animate-in zoom-in duration-300">
          <Sparkles className="w-4 h-4 fill-slate-950" />
          <span>{activeMilestone.message} (+{activeMilestone.bonusXp} XP)</span>
        </div>
      )}

      {/* Active Tag Filter Indicator */}
      {selectedTag && (
        <div className="fixed top-14 sm:top-16 left-4 z-40 flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs shadow-lg backdrop-blur-md">
          <span className="font-mono font-bold truncate">Тег: {selectedTag}</span>
          <button
            onClick={() => setSelectedTag(null)}
            className="p-0.5 hover:bg-amber-500/20 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* MAIN SWIPING FEED: ONE POST = ONE SCREEN (100dvh) */}
      <main
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 w-full max-w-md mx-auto h-[100dvh] overflow-y-scroll snap-y snap-mandatory scroll-smooth custom-scrollbar relative"
        style={{ scrollSnapType: 'y mandatory' }}
      >
        {loading && posts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
            <p className="text-xs text-slate-400">FLOW лентасы жүктелуде...</p>
          </div>
        ) : posts.length === 0 ? (
          /* Empty State */
          <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-slate-850 border border-slate-750 flex items-center justify-center text-3xl">
              {activeSubTab === 'following' ? '👥' : activeSubTab === 'squad' ? '🛡️' : '⚡'}
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {activeSubTab === 'following'
                  ? 'Жазылымдарыңызда сұрақтар әзірге жоқ'
                  : activeSubTab === 'squad'
                  ? currentGroup?.name
                    ? 'SQUAD лентасында әзірге жазба жоқ'
                    : 'Сіз әлі сквадқа қосылмағансыз'
                  : 'FLOW әзірге бос'}
              </h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1">
                {activeSubTab === 'following'
                  ? 'Сүйікті авторларыңызға жазылып, олардың есептерін осы жерден бақылаңыз.'
                  : 'Алғашқы есепті немесе тестті өзіңіз жариялап көріңіз!'}
              </p>
            </div>

            {selectedTag ? (
              <button
                onClick={() => setSelectedTag(null)}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg cursor-pointer"
              >
                Барлық сұрақтарды көрсету
              </button>
            ) : (
              <button
                onClick={() => setIsCreateOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Жариялау</span>
              </button>
            )}
          </div>
        ) : (
          posts.map((post, idx) => {
            const isBossEligible = bossPostIds.has(post.id);
            return (
              <FlowCard
                key={post.id}
                post={post}
                isActive={idx === currentIndex}
                isBoss={isBossEligible}
                bossAccuracy={getBossAccuracyPercent(post)}
                onOpenComments={(p) => setActiveCommentPost(p)}
                onOpenReport={(p) => setActiveReportPost(p)}
                onOpenShare={(p) => setActiveSharePost(p)}
                onOpenCreator={(creatorId) => setActiveCreatorId(creatorId)}
                onSelectTag={(tag) => setSelectedTag(tag)}
                onAnswerCompleted={handleAnswerCompleted}
                onPostHidden={(postId) => {
                  setPosts((prev) => prev.filter((p) => p.id !== postId));
                }}
              />
            );
          })
        )}
      </main>

      {/* Floating Desktop Navigation Arrows */}
      {posts.length > 1 && (
        <div className="hidden lg:flex flex-col gap-2 fixed right-6 bottom-8 z-40">
          <button
            onClick={scrollPrev}
            title="Алдыңғы сұрақ (Up arrow)"
            className="w-10 h-10 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850 flex items-center justify-center shadow-2xl transition-all cursor-pointer backdrop-blur-md"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <button
            onClick={scrollNext}
            title="Келесі сұрақ (Down arrow)"
            className="w-10 h-10 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850 flex items-center justify-center shadow-2xl transition-all cursor-pointer backdrop-blur-md"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Special Flow Card Interstitial */}
      {specialCardStep && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <SpecialFlowCard
            type={specialCardStep}
            sessionStats={sessionStats}
            onContinue={() => setSpecialCardStep(null)}
          />
        </div>
      )}

      {/* MODALS */}
      {/* 1. Create Post */}
      {isCreateOpen && (
        <CreateFlowPostModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onPostCreated={handlePostCreated}
        />
      )}

      {/* 2. Search & Social Discovery */}
      {isSearchOpen && (
        <FlowSearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          onSelectPost={(postId) => {
            const foundIdx = posts.findIndex((p) => p.id === postId);
            if (foundIdx >= 0 && containerRef.current) {
              const children = containerRef.current.children;
              if (children[foundIdx]) {
                (children[foundIdx] as HTMLElement).scrollIntoView({ behavior: 'smooth' });
              }
            }
          }}
          onSelectCreator={(creatorId) => setActiveCreatorId(creatorId)}
          onSelectTag={(tag) => setSelectedTag(tag)}
          onSelectFilterTab={() => {
            setActiveSubTab('for_you');
          }}
        />
      )}

      {/* 3. Creator Profile Modal */}
      {activeCreatorId && (
        <CreatorProfileModal
          isOpen={!!activeCreatorId}
          onClose={() => setActiveCreatorId(null)}
          creatorId={activeCreatorId}
          onSelectCreator={(nextCreatorId) => {
            setActiveCreatorId(nextCreatorId);
          }}
          onSelectPost={(postId) => {
            setActiveCreatorId(null);
            const foundIdx = posts.findIndex((p) => p.id === postId);
            if (foundIdx >= 0 && containerRef.current) {
              const children = containerRef.current.children;
              if (children[foundIdx]) {
                (children[foundIdx] as HTMLElement).scrollIntoView({ behavior: 'smooth' });
              }
            }
          }}
          onOpenChallenge={(creator) => {
            if (posts[currentIndex]) {
              setChallengePost(posts[currentIndex]);
              setChallengeRecipient(creator);
            }
          }}
        />
      )}

      {/* 4. Share Flow Post Modal */}
      {activeSharePost && (
        <ShareFlowPostModal
          isOpen={!!activeSharePost}
          onClose={() => setActiveSharePost(null)}
          post={activeSharePost}
          onOpenSendToFriend={(post) => {
            setActiveSharePost(null);
            setChallengePost(post);
            setChallengeRecipient(null);
          }}
        />
      )}

      {/* 5. Direct Question Challenge */}
      {challengePost && (
        <SendChallengeModal
          isOpen={!!challengePost}
          onClose={() => {
            setChallengePost(null);
            setChallengeRecipient(null);
          }}
          post={challengePost}
          initialRecipient={challengeRecipient}
        />
      )}

      {/* 6. Comments Modal (Bottom Sheet + Ask Community Support) */}
      {activeCommentPost && (
        <FlowCommentsModal
          isOpen={!!activeCommentPost}
          onClose={() => setActiveCommentPost(null)}
          postId={activeCommentPost.id}
          postAuthorId={activeCommentPost.authorId}
          postType={activeCommentPost.type}
          acceptedAnswerCommentId={activeCommentPost.acceptedAnswerCommentId}
          questionSnippet={activeCommentPost.questionText}
          onCommentCountChange={(count) => {
            setPosts((prev) =>
              prev.map((p) => (p.id === activeCommentPost.id ? { ...p, commentCount: count } : p))
            );
          }}
          onAcceptedAnswerChange={(commentId) => {
            setPosts((prev) =>
              prev.map((p) =>
                p.id === activeCommentPost.id ? { ...p, acceptedAnswerCommentId: commentId } : p
              )
            );
          }}
        />
      )}

      {/* 7. Report Modal */}
      {activeReportPost && (
        <FlowReportModal
          isOpen={!!activeReportPost}
          onClose={() => setActiveReportPost(null)}
          postId={activeReportPost.id}
          authorId={activeReportPost.authorId}
          questionSnippet={activeReportPost.questionText}
        />
      )}

      {/* 8. Admin Moderation Modal */}
      {isAdminModOpen && (
        <FlowAdminModerationModal
          isOpen={isAdminModOpen}
          onClose={() => setIsAdminModOpen(false)}
        />
      )}

      {/* 9. Profile Onboarding Modal for New Users */}
      {isOnboardingOpen && (
        <UserProfileModal
          isOpen={isOnboardingOpen}
          isOnboarding={true}
          onClose={() => {
            setIsOnboardingOpen(false);
            if (currentUser?.id) {
              localStorage.setItem(`squad_flow_profile_onboarded_${currentUser.id}`, 'true');
            }
          }}
        />
      )}

      {/* 10. Admin Debug Diagnostic Modal (Visible to Admin/Development only) */}
      {isAdmin && isAdminDebugOpen && (
        <div
          onClick={() => setIsAdminDebugOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-slate-900 border border-purple-500/40 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 font-bold">
                  🛠️
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-white">Лента диагностикасы (Admin Debug)</h2>
                  <p className="text-xs text-slate-400">
                    Лентада көрсетілмеген жазбалар және себептері ({debugExclusions.length})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAdminDebugOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 custom-scrollbar pr-1">
              {debugExclusions.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  Барлық жарияланған жазбалар лентада сәтті көрсетіліп тұр!
                </div>
              ) : (
                debugExclusions.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-850/80 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-xs text-white">
                            {item.authorName}
                          </span>
                          {item.authorUsername && (
                            <span className="text-[11px] font-mono text-amber-400 font-bold">
                              @{item.authorUsername.replace('@', '')}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">
                          {item.questionSnippet || '(мәтінсіз)'}
                        </p>
                      </div>

                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-lg border uppercase tracking-wide shrink-0 ${
                          item.reason === 'hidden by visibility'
                            ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                            : item.reason === 'not published'
                            ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                            : item.reason === 'permission denied'
                            ? 'bg-red-500/20 border-red-500/40 text-red-300'
                            : 'bg-slate-700/50 border-slate-600 text-slate-300'
                        }`}
                      >
                        {item.reason}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/80 pt-2">
                      <span>Көріну: <strong className="text-slate-200">{item.visibility}</strong></span>
                      <span>Статус: <strong className="text-slate-200">{item.status}</strong></span>
                      <span className="text-slate-400 italic">{item.details}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Streamlined Bottom Navigation: Басты бет | FLOW | + | SQUAD | Профиль */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800/80 px-2 py-1 flex items-center justify-around shadow-2xl safe-area-bottom pointer-events-auto">
        {/* 1. Басты бет */}
        <button
          onClick={() => setActiveTab('dashboard')}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Басты бет</span>
        </button>

        {/* 2. FLOW */}
        <button
          onClick={() => {
            setActiveSubTab('for_you');
            setSelectedTag(null);
            if (containerRef.current) containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1 text-amber-400 font-bold cursor-pointer"
        >
          <div className="relative">
            <Zap className="w-5 h-5 text-amber-400 fill-amber-400/20" />
            <span className="absolute -top-1 -right-1 px-1 py-0.2 text-[7px] font-black bg-amber-500 text-slate-950 rounded-full leading-none">
              ЖАҢА
            </span>
          </div>
          <span className="text-[10px] font-bold">FLOW</span>
        </button>

        {/* 3. + (Create Flow Post) */}
        <button
          onClick={() => setIsCreateOpen(true)}
          className="w-11 h-11 -my-1 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer font-black shrink-0"
          title="Сұрақ жариялау"
        >
          <Plus className="w-6 h-6 stroke-[3]" />
        </button>

        {/* 4. SQUAD */}
        <button
          onClick={() => {
            setActiveSubTab('squad');
            setSelectedTag(null);
            if (containerRef.current) containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 transition-colors cursor-pointer ${
            activeSubTab === 'squad' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px] font-semibold">SQUAD</span>
        </button>

        {/* 5. Профиль */}
        <button
          onClick={() => {
            if (currentUser?.id) {
              setActiveCreatorId(currentUser.id);
            }
          }}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
          title="Менің профилім"
        >
          <div className="w-5 h-5 rounded-full overflow-hidden border border-amber-400/60 flex items-center justify-center">
            <UserAvatar
              avatar={currentUser?.avatar}
              name={currentUser?.name}
              size="xs"
              className="w-full h-full border-none shadow-none"
            />
          </div>
          <span className="text-[10px] font-semibold">Профиль</span>
        </button>
      </nav>
    </div>
  );
};
