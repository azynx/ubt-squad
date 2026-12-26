import React, { useState, useEffect, useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Compass, Flame, PenLine, Plus, RefreshCw, Search, ShieldCheck, Sparkles, Volume2, VolumeX, X, Zap } from 'lucide-react';
import {
  FlowKind,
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
import { FlowDiscover } from './FlowDiscover';
import { FLOW_KIND_ORDER, FLOW_KINDS } from './flowKinds';
import './flow.css';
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
  const [selectedKind, setSelectedKind] = useState<FlowKind | null>(null);
  const [view, setView] = useState<'feed' | 'discover'>('feed');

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
    reset = true,
    kind: FlowKind | null = selectedKind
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
      kind,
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
    loadPosts(activeSubTab, selectedTag, true, selectedKind);
  }, [activeSubTab, selectedTag, selectedKind, currentUser?.id, currentGroup?.id]);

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

  // The active lens may sit past the edge of the scrolling row.
  useEffect(() => {
    document.querySelector('.fl-lenses [data-on="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [activeSubTab, selectedKind, view]);

  const goToPost = (postId: string) => {
    setView('feed');
    const index = posts.findIndex((p) => p.id === postId);
    if (index < 0) return;
    // The feed is display:none in Discover, so it has no height until the next frame.
    requestAnimationFrame(() => (containerRef.current?.children[index] as HTMLElement | undefined)?.scrollIntoView());
  };

  const pickLens = (tab: 'for_you' | 'squad' | 'following', kind: FlowKind | null = null) => {
    setActiveSubTab(tab);
    setSelectedKind(kind);
    setSelectedTag(null);
    setView('feed');
  };

  const bossCandidates = findEligibleBossQuestions(posts);
  const bossPostIds = new Set(bossCandidates.map((b) => b.id));

  return (
    <div className="fl-root">
      <header className="fl-top">
        <div className="fl-top-row">
          <button type="button" className="fl-round" onClick={() => setActiveTab('dashboard')} aria-label="Басты бетке қайту">
            <ArrowLeft size={19} />
          </button>
          <strong className="fl-logo">
            <small>SQUAD</small>Flow
          </strong>
          <div className="fl-top-tools">
            <button type="button" className="fl-round" data-on={!isMuted} onClick={() => squadSounds.toggleMute()} aria-label={isMuted ? 'Музыканы қосу' : 'Музыканы өшіру'}>
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            {isAdmin && (
              <button type="button" className="fl-round" onClick={() => setIsAdminModOpen(true)} aria-label="Модерация">
                <ShieldCheck size={18} />
              </button>
            )}
            {isAdmin && (
              <button type="button" className="fl-round" onClick={() => setIsAdminDebugOpen(true)} aria-label="Лента диагностикасы">
                <span aria-hidden="true">🛠️</span>
              </button>
            )}
          </div>
        </div>

        {view === 'feed' && (
          <nav className="fl-lenses" aria-label="Лента">
            <button type="button" data-on={activeSubTab === 'for_you' && !selectedKind} onClick={() => pickLens('for_you')}>
              Саған
            </button>
            <button type="button" data-on={activeSubTab === 'squad' && !selectedKind} onClick={() => pickLens('squad')}>
              SQUAD
            </button>
            <button type="button" data-on={activeSubTab === 'following' && !selectedKind} onClick={() => pickLens('following')}>
              Жазылым
            </button>
            <i aria-hidden="true" />
            {FLOW_KIND_ORDER.map((kind) => (
              <button key={kind} type="button" data-on={selectedKind === kind} data-kind={kind} onClick={() => pickLens('for_you', kind)}>
                {FLOW_KINDS[kind].label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Floating Combo Indicator (Visible but unobtrusive) */}
      {currentCombo > 0 && (
        <div className="fl-chip fixed top-[6.6rem] left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-slate-900/90 border border-amber-500/40 text-amber-300 text-xs font-black flex items-center gap-1.5 shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95">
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
        <div className="fl-chip fixed top-[6.6rem] left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-rose-950/90 border border-rose-500/50 text-rose-300 text-xs font-extrabold flex items-center gap-1.5 shadow-2xl backdrop-blur-md animate-in fade-in duration-200">
          <span>💥 COMBO үзілді</span>
        </div>
      )}

      {/* Milestone Overlay Alert */}
      {activeMilestone && (
        <div className="fl-chip fixed top-[6.6rem] left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 text-xs font-black flex items-center gap-2 shadow-2xl animate-in zoom-in duration-300">
          <Sparkles className="w-4 h-4 fill-slate-950" />
          <span>{activeMilestone.message} (+{activeMilestone.bonusXp} XP)</span>
        </div>
      )}

      {/* Active Tag Filter Indicator */}
      {selectedTag && (
        <div className="fl-chip fixed top-[6.6rem] left-4 z-40 flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs shadow-lg backdrop-blur-md">
          <span className="font-bold truncate">{selectedTag}</span>
          <button
            onClick={() => setSelectedTag(null)}
            className="p-0.5 hover:bg-amber-500/20 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {view === 'discover' && (
        <FlowDiscover
          posts={posts}
          onOpenPost={goToPost}
          onPickKind={(kind) => pickLens('for_you', kind)}
          onPickTopic={(topic) => {
            setSelectedTag(topic);
            setView('feed');
          }}
          onCreate={() => setIsCreateOpen(true)}
          onSearch={() => setIsSearchOpen(true)}
        />
      )}

      {/* MAIN SWIPING FEED: ONE POST = ONE SCREEN (100dvh) */}
      <main ref={containerRef} onScroll={handleScroll} className="fl-feed" hidden={view !== 'feed'}>
        {loading && posts.length === 0 ? (
          <div className="fl-empty">
            <RefreshCw size={28} className="animate-spin" />
            <p>Лента жүктелуде…</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="fl-empty">
            <span className="fl-empty-glyph" aria-hidden="true">
              {selectedKind ? FLOW_KINDS[selectedKind].glyph : '∅'}
            </span>
            <h3>
              {selectedKind
                ? `«${FLOW_KINDS[selectedKind].label}» әзірге бос`
                : activeSubTab === 'following'
                ? 'Жазылымдарыңда жазба жоқ'
                : activeSubTab === 'squad'
                ? currentGroup?.name
                  ? 'Сквадыңда әзірге жазба жоқ'
                  : 'Сен әлі сквадқа қосылмағансың'
                : 'Лента әзірге бос'}
            </h3>
            <p>{selectedTag ? 'Бұл тақырып бойынша жазба табылмады.' : 'Алғашқы жазбаны сен қалдыр: сұрақ, ой немесе жоспар.'}</p>
            {selectedTag ? (
              <button type="button" className="fl-cta" onClick={() => setSelectedTag(null)}>
                Барлығын көрсету
              </button>
            ) : (
              <button type="button" className="fl-cta" onClick={() => setIsCreateOpen(true)}>
                <PenLine size={18} />
                Жазу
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

      {view === 'feed' && posts.length > 1 && (
        <div className="fl-arrows">
          <button type="button" className="fl-round" onClick={scrollPrev} aria-label="Алдыңғы жазба">
            <ArrowUp size={20} />
          </button>
          <button type="button" className="fl-round" onClick={scrollNext} aria-label="Келесі жазба">
            <ArrowDown size={20} />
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

      {/* The floating bar: the active item opens into a labelled pill, the rest stay as icons. */}
      <nav className="fl-nav" aria-label="Flow мәзірі">
        <button type="button" data-on={view === 'feed'} onClick={() => setView('feed')}>
          <Zap size={21} />
          <span>Ағын</span>
        </button>
        <button type="button" data-on={view === 'discover'} onClick={() => setView('discover')}>
          <Compass size={21} />
          <span>Шолу</span>
        </button>
        <button type="button" className="fl-nav-add" onClick={() => setIsCreateOpen(true)} aria-label="Жазба қосу">
          <Plus size={24} strokeWidth={2.6} />
        </button>
        <button type="button" onClick={() => setIsSearchOpen(true)} aria-label="Іздеу">
          <Search size={21} />
        </button>
        <button type="button" onClick={() => currentUser?.id && setActiveCreatorId(currentUser.id)} aria-label="Менің профилім">
          <UserAvatar avatar={currentUser?.avatar} name={currentUser?.name} size="xs" />
        </button>
      </nav>
    </div>
  );
};
