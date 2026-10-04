import React, { useState, useEffect } from 'react';
import {
  X,
  UserPlus,
  UserCheck,
  Heart,
  Send,
  Sparkles,
  Edit3,
  MoreVertical,
  EyeOff,
  Slash,
  Flag,
  Play,
  Layers,
  Repeat,
  Check
} from 'lucide-react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { CreatorProfileData, FlowPost } from '../../types/flow';
import {
  fetchCreatorProfile,
  toggleFollowCreator,
  fetchCreatorPosts,
  hideCreatorForUser
} from '../../services/flowService';
import { SquadVerificationBadge } from '../common/SquadVerificationBadge';
import { UserAvatar } from '../common/UserAvatar';
import { FollowersListModal } from './FollowersListModal';
import { UserProfileModal } from '../profile/UserProfileModal';
import { useApp } from '../../context/AppContext';

interface CreatorProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  creatorId: string;
  onSelectPost?: (postId: string) => void;
  onOpenChallenge?: (creator: { id: string; name: string; avatar: string }) => void;
  onSelectCreator?: (creatorId: string) => void;
}

export const CreatorProfileModal: React.FC<CreatorProfileModalProps> = ({
  isOpen,
  onClose,
  creatorId,
  onSelectPost,
  onOpenChallenge,
  onSelectCreator
}) => {
  const { currentUser, addXpNotification } = useApp();
  const [profile, setProfile] = useState<CreatorProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pulse' | 'series' | 'remix' | 'useful'>('pulse');
  const [posts, setPosts] = useState<FlowPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [hiddenSuccess, setHiddenSuccess] = useState(false);

  // Micro-animations & Feedback
  const [isAnimatingFollow, setIsAnimatingFollow] = useState(false);
  const [avatarPulse, setAvatarPulse] = useState(false);
  const [showPlusOne, setShowPlusOne] = useState(false);
  const [followError, setFollowError] = useState<string | null>(null);

  // Sub-modals
  const [followersModalTab, setFollowersModalTab] = useState<'followers' | 'following' | null>(null);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  const currentAuthUid = auth.currentUser?.uid || currentUser?.id;
  const isSelf = Boolean(
    (currentAuthUid && profile?.userId && currentAuthUid === profile.userId) ||
    (currentAuthUid && creatorId === currentAuthUid) ||
    (currentUser?.username && profile?.username && currentUser.username.replace('@', '').toLowerCase() === profile.username.replace('@', '').toLowerCase())
  );

  // Load profile info
  const loadProfile = () => {
    if (!creatorId) return;
    setLoading(true);
    fetchCreatorProfile(creatorId, currentAuthUid).then((data) => {
      setProfile(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    if (!isOpen || !creatorId) return;
    loadProfile();
  }, [isOpen, creatorId, currentAuthUid]);

  // Realtime Firestore Listener on flowFollows for this creator
  useEffect(() => {
    if (!isOpen || !profile?.userId) return;

    const targetUid = profile.userId;
    const q = query(
      collection(db, 'flowFollows'),
      where('followingId', '==', targetUid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const liveCount = snapshot.size;
        const liveIsFollowing = currentAuthUid
          ? snapshot.docs.some((d) => d.data().followerId === currentAuthUid)
          : false;

        setProfile((prev) => {
          if (!prev) return null;
          if (prev.followersCount === liveCount && prev.isFollowing === liveIsFollowing) {
            return prev;
          }
          return {
            ...prev,
            followersCount: liveCount,
            isFollowing: liveIsFollowing
          };
        });
      },
      (err) => {
        console.warn('Realtime follower count listener warning:', err);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [isOpen, profile?.userId, currentAuthUid]);

  // URL sync for /u/{username}
  useEffect(() => {
    if (isOpen && profile?.username) {
      const cleanUser = profile.username.replace('@', '');
      const newPath = `/u/${cleanUser}`;
      if (window.location.pathname !== newPath) {
        window.history.pushState({ creatorId }, '', newPath);
      }
    }
  }, [isOpen, profile?.username, creatorId]);

  const handleModalClose = () => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/u/')) {
      window.history.pushState({}, '', '/');
    }
    onClose();
  };

  // Load creator posts for current tab
  useEffect(() => {
    if (!isOpen || !creatorId) return;
    if (activeTab === 'series' || activeTab === 'remix') {
      setPosts([]);
      return;
    }

    setPostsLoading(true);
    const serviceTab = activeTab === 'useful' ? 'useful' : 'posts';
    fetchCreatorPosts(creatorId, serviceTab, currentAuthUid).then((list) => {
      setPosts(list);
      setPostsLoading(false);
    });
  }, [isOpen, creatorId, activeTab, currentAuthUid]);

  const handleToggleFollow = async () => {
    const targetCreatorUid = profile?.userId;

    if (!currentAuthUid) {
      if (addXpNotification) {
        addXpNotification(0, 'Авторға жазылу үшін жүйеге кіріңіз');
      }
      return;
    }

    if (!targetCreatorUid || isSelf || currentAuthUid === targetCreatorUid || followLoading) {
      return;
    }

    const previousIsFollowing = !!profile.isFollowing;
    const previousFollowersCount = profile.followersCount || 0;
    const nextIsFollowing = !previousIsFollowing;

    // Reset previous error
    setFollowError(null);

    // 1. IMMEDIATE OPTIMISTIC UI UPDATE
    setFollowLoading(true);
    setIsAnimatingFollow(true);
    setTimeout(() => setIsAnimatingFollow(false), 350);

    if (nextIsFollowing) {
      setShowPlusOne(true);
      setAvatarPulse(true);
      setTimeout(() => setShowPlusOne(false), 1200);
      setTimeout(() => setAvatarPulse(false), 800);
    }

    setProfile((prev) =>
      prev
        ? {
            ...prev,
            isFollowing: nextIsFollowing,
            followersCount: Math.max(0, previousFollowersCount + (nextIsFollowing ? 1 : -1))
          }
        : null
    );

    try {
      // 2. WRITE REAL RELATIONSHIP TO FIRESTORE
      const res = await toggleFollowCreator(currentAuthUid, targetCreatorUid);

      if (addXpNotification) {
        addXpNotification(
          0,
          res.isFollowing
            ? `@${profile.displayName} авторына жазылдыңыз!`
            : `@${profile.displayName} авторына жазылу тоқтатылды`
        );
      }
    } catch (err: any) {
      console.error('FOLLOW_ERROR caught in modal:', err);

      // 3. ROLLBACK ON FAILURE
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              isFollowing: previousIsFollowing,
              followersCount: previousFollowersCount
            }
          : null
      );

      const errorMsg = 'Жазылу сақталмады. Қайта көріңіз.';
      setFollowError(errorMsg);
      setTimeout(() => setFollowError(null), 3500);

      if (addXpNotification) {
        addXpNotification(0, errorMsg);
      }
    } finally {
      setFollowLoading(false);
    }
  };

  const handleHideCreatorAction = () => {
    if (!currentUser?.id || !profile) return;
    hideCreatorForUser(currentUser.id, profile.userId);
    setHiddenSuccess(true);
    setShowOptionsMenu(false);
    if (addXpNotification) {
      addXpNotification(0, `@${profile.displayName} авторлық жазбалары енді лентаңызда көрінбейді`);
    }
  };

  if (!isOpen) return null;

  // Format count (e.g. 12400 -> 12.4K)
  const formatCount = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
        <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden relative">
          {/* Header Action Bar */}
          <div className="absolute top-0 left-0 right-0 z-20 p-3 sm:p-4 flex items-center justify-between pointer-events-none">
            <button
              onClick={handleModalClose}
              className="p-2 rounded-2xl bg-slate-950/60 hover:bg-slate-900 text-slate-300 hover:text-white backdrop-blur-md border border-slate-750 transition-colors pointer-events-auto cursor-pointer"
              title="Жабу"
            >
              <X className="w-5 h-5" />
            </button>

            {!isSelf && (
              <div className="relative pointer-events-auto">
                <button
                  onClick={() => setShowOptionsMenu(!showOptionsMenu)}
                  className="p-2 rounded-2xl bg-slate-950/60 hover:bg-slate-900 text-slate-300 hover:text-white backdrop-blur-md border border-slate-750 transition-colors cursor-pointer"
                  title="Опциялар"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>

                {showOptionsMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setShowOptionsMenu(false)}
                    />
                    <div className="absolute right-0 top-12 z-40 w-52 p-1.5 bg-slate-900/95 border border-slate-750 rounded-2xl shadow-2xl backdrop-blur-xl animate-in zoom-in-95 space-y-1">
                      <button
                        onClick={handleHideCreatorAction}
                        className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <EyeOff className="w-4 h-4 text-amber-400" />
                        <span>Авторды жасыру</span>
                      </button>
                      <button
                        onClick={() => {
                          handleHideCreatorAction();
                        }}
                        className="w-full px-3 py-2 text-left text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <Slash className="w-4 h-4" />
                        <span>Бұғаттау</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Content */}
          {loading ? (
            <div className="p-20 text-center text-slate-400 text-xs flex flex-col items-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
              <span>Профиль жүктелуде...</span>
            </div>
          ) : !profile ? (
            <div className="p-20 text-center text-slate-400 text-xs">
              Автор табылмады немесе жасырылған.
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {/* Cover Banner (Matches Screen 3: "БІЛІМ БІРГЕ КҮШТІРЕК / SQUAD") */}
              <div className="h-32 sm:h-36 w-full bg-gradient-to-r from-amber-600/30 via-slate-900 to-amber-950/40 relative overflow-hidden flex items-end p-4 border-b border-slate-800">
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:16px_16px]" />
                <div className="relative z-10">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400/90 block">
                    БІЛІМ БІРГЕ КҮШТІРЕК
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-white/90 tracking-tight">
                    SQUAD
                  </span>
                </div>
              </div>

              {/* Profile Card Body */}
              <div className="px-5 pb-6 space-y-4 -mt-12 relative z-10">
                {/* Avatar & Verification Crest */}
                <div className="flex items-end justify-between gap-3">
                  <div className="relative group">
                    <div
                      className={`p-1 rounded-full bg-slate-900 transition-all duration-500 ${
                        avatarPulse
                          ? 'ring-4 ring-amber-400 ring-offset-2 ring-offset-slate-950 shadow-[0_0_35px_rgba(245,158,11,0.7)] scale-105'
                          : 'ring-4 ring-amber-500/50 shadow-2xl scale-100'
                      }`}
                    >
                      <UserAvatar
                        avatar={profile.avatar}
                        name={profile.displayName}
                        size="2xl"
                        className="w-20 h-20 sm:w-24 sm:h-24"
                      />
                    </div>
                  </div>

                  {isSelf && (
                    <button
                      onClick={() => setIsEditProfileOpen(true)}
                      className="px-4 py-2 rounded-2xl bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white border border-slate-700 text-xs font-black flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4 text-amber-400" />
                      <span>Профильді өзгерту</span>
                    </button>
                  )}
                </div>

                {/* Identity & Verification */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-black text-white leading-tight">
                      {profile.displayName}
                    </h2>
                    <SquadVerificationBadge
                      isVerified={profile.isVerified}
                      verificationType={profile.verificationType}
                      size="md"
                    />
                  </div>

                  <p className="text-xs font-mono font-bold text-amber-400">
                    {profile.username}
                  </p>

                  {/* Verification Role Highlight */}
                  {profile.isVerified && (
                    <p className="text-[11px] font-extrabold text-amber-300/90 flex items-center gap-1 pt-0.5">
                      <span>⚡</span>
                      <span>
                        {profile.verificationType === 'founder'
                          ? 'ҰБТ SQUAD негізін қалаушы'
                          : profile.verificationType === 'teacher'
                          ? 'Расталған мұғалім'
                          : profile.verificationType === 'admin'
                          ? 'ҰБТ SQUAD әкімшісі'
                          : profile.verificationType === 'creator'
                          ? 'ҰБТ SQUAD расталған авторы'
                          : 'ҰБТ SQUAD ресми аккаунты'}
                      </span>
                    </p>
                  )}

                  {/* Bio */}
                  <p className="text-xs text-slate-300 leading-relaxed pt-1 whitespace-pre-line font-medium">
                    {profile.bio || 'Бірге дайындалып, бірге өсеміз. ⚡'}
                  </p>

                  {/* Subjects Badges */}
                  {profile.subjects && profile.subjects.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {profile.subjects.map((subj, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-300 text-[10px] font-extrabold border border-amber-500/30"
                        >
                          {subj}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Stats Row (4 metrics: Жазылушы | Жазылым | Жарияланым | 🧠 Пайдалы) */}
                <div className="grid grid-cols-4 gap-1.5 py-2 border-y border-slate-800">
                  <button
                    type="button"
                    onClick={() => setFollowersModalTab('followers')}
                    className="text-center group cursor-pointer hover:bg-slate-850/60 p-1.5 rounded-xl transition-colors relative"
                  >
                    <div className="text-sm sm:text-base font-black font-mono text-white group-hover:text-amber-400 transition-colors flex items-center justify-center">
                      <span className="transition-all duration-300">
                        {formatCount(profile.followersCount)}
                      </span>
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-slate-400 font-semibold truncate">Жазылушы</div>
                    {showPlusOne && (
                      <span className="absolute -top-3.5 right-1 px-1.5 py-0.2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-[10px] font-black shadow-lg shadow-amber-500/50 animate-bounce pointer-events-none">
                        +1
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFollowersModalTab('following')}
                    className="text-center group cursor-pointer hover:bg-slate-850/60 p-1.5 rounded-xl transition-colors"
                  >
                    <div className="text-sm sm:text-base font-black font-mono text-white group-hover:text-amber-400 transition-colors">
                      {formatCount(profile.followingCount)}
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-slate-400 font-semibold truncate">Жазылым</div>
                  </button>

                  <div className="text-center p-1.5">
                    <div className="text-sm sm:text-base font-black font-mono text-amber-400">
                      {profile.publishedCount}
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-slate-400 font-semibold truncate">Жарияланым</div>
                  </div>

                  <div className="text-center p-1.5">
                    <div className="text-sm sm:text-base font-black font-mono text-emerald-400 flex items-center justify-center gap-0.5">
                      <span>🧠</span>
                      <span>{formatCount(profile.usefulVotesCount)}</span>
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-slate-400 font-semibold truncate">Пайдалы</div>
                  </div>
                </div>

                {/* Error Banner if Follow Fails */}
                {followError && (
                  <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold text-center animate-in fade-in">
                    {followError}
                  </div>
                )}

                {/* Action Buttons: [ Жазылу ] [ Сұрақ тастау ] (Matching Screen 3) */}
                {!isSelf ? (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      id="creator-follow-button"
                      onClick={handleToggleFollow}
                      disabled={followLoading}
                      className={`flex-1 py-3 px-4 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 transition-all duration-300 shadow-md cursor-pointer select-none group ${
                        isAnimatingFollow ? 'scale-105 ring-2 ring-amber-400' : 'scale-100'
                      } ${
                        profile.isFollowing
                          ? 'bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 shadow-slate-900/40 hover:border-rose-500/40 hover:text-rose-300'
                          : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20 active:scale-95'
                      }`}
                      title={profile.isFollowing ? 'Жазылудан бас тарту' : 'Жазылу'}
                    >
                      {profile.isFollowing ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 stroke-[3] transition-transform group-hover:scale-110" />
                          <span className="group-hover:hidden">Жазылды ✓</span>
                          <span className="hidden group-hover:inline text-rose-300">Жазылудан бас тарту</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4 stroke-[3]" />
                          <span>Жазылу</span>
                        </>
                      )}
                    </button>

                    {onOpenChallenge && (
                      <button
                        onClick={() => {
                          onOpenChallenge({
                            id: profile.userId,
                            name: profile.displayName,
                            avatar: profile.avatar
                          });
                          handleModalClose();
                        }}
                        className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-amber-300 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Сұрақ тастау</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => setIsEditProfileOpen(true)}
                    className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Профильді өзгерту</span>
                  </button>
                )}

                {/* Tabs (PULSE | СЕРИЯЛАР | REMIX | ПАЙДАЛЫ) */}
                <div className="border-t border-slate-800 pt-3">
                  <div className="grid grid-cols-4 gap-1 pb-3 border-b border-slate-800 text-center">
                    {[
                      { id: 'pulse', label: 'PULSE' },
                      { id: 'series', label: 'СЕРИЯЛАР' },
                      { id: 'remix', label: 'REMIX' },
                      { id: 'useful', label: 'ПАЙДАЛЫ' }
                    ].map((tab) => {
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id as any)}
                          className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                            isActive
                              ? 'bg-slate-800 text-amber-400 border border-slate-700 shadow-sm'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Grid of Posts for PULSE and ПАЙДАЛЫ */}
                  <div className="pt-3">
                    {postsLoading ? (
                      <div className="py-12 text-center text-xs text-slate-400">
                        Жүктелуде...
                      </div>
                    ) : activeTab === 'series' ? (
                      <div className="py-12 text-center space-y-2">
                        <Layers className="w-8 h-8 text-slate-600 mx-auto" />
                        <p className="text-xs font-bold text-slate-300">Сериялар әзірге жоқ</p>
                        <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                          Автор жақында тақырыптық топтамалар жариялайды.
                        </p>
                      </div>
                    ) : activeTab === 'remix' ? (
                      <div className="py-12 text-center space-y-2">
                        <Repeat className="w-8 h-8 text-slate-600 mx-auto" />
                        <p className="text-xs font-bold text-slate-300">Ремикстер әзірге жоқ</p>
                        <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                          Басқа сұрақтар негізінде жасалған бейімделген есептер осында жиналады.
                        </p>
                      </div>
                    ) : posts.length === 0 ? (
                      <div className="py-12 text-center text-xs text-slate-400">
                        Бұл бөлімде сұрақтар әзірге жоқ.
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {posts.map((p) => {
                          const viewsApprox = Math.max(
                            p.answerCount * 6,
                            (p.likeCount || 0) * 12,
                            p.answerCount + 15
                          );

                          return (
                            <div
                              key={p.id}
                              onClick={() => {
                                if (onSelectPost) onSelectPost(p.id);
                                handleModalClose();
                              }}
                              className="aspect-[4/5] rounded-2xl bg-gradient-to-br from-slate-800 to-slate-850 hover:border-amber-500/60 border border-slate-750 p-2.5 flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.02] group shadow-md relative overflow-hidden"
                            >
                              <div className="space-y-1">
                                <span className="text-[9px] font-bold text-amber-400 px-1.5 py-0.5 rounded bg-amber-500/15 line-clamp-1">
                                  {p.subjectName}
                                </span>
                                <p className="text-[11px] font-bold text-white line-clamp-3 leading-snug group-hover:text-amber-300 transition-colors">
                                  {p.questionText}
                                </p>
                              </div>

                              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-750/60">
                                <span className="flex items-center gap-1">
                                  <Play className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                                  <span>{viewsApprox}</span>
                                </span>
                                {p.likeCount > 0 && (
                                  <span className="flex items-center gap-0.5 text-rose-400 font-bold">
                                    <Heart className="w-2.5 h-2.5 fill-rose-500 text-rose-500" />
                                    <span>{p.likeCount}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Followers List Modal */}
      {followersModalTab && (
        <FollowersListModal
          isOpen={!!followersModalTab}
          onClose={() => setFollowersModalTab(null)}
          userId={profile?.userId || creatorId}
          userName={profile?.displayName || 'Автор'}
          initialTab={followersModalTab}
          onSelectCreator={(cId) => {
            setFollowersModalTab(null);
            if (onSelectCreator) onSelectCreator(cId);
          }}
        />
      )}

      {/* User Profile Edit Modal */}
      {isEditProfileOpen && (
        <UserProfileModal
          isOpen={isEditProfileOpen}
          onClose={() => {
            setIsEditProfileOpen(false);
            loadProfile();
          }}
          onOpenFollowersList={(tab) => {
            setIsEditProfileOpen(false);
            setFollowersModalTab(tab);
          }}
        />
      )}
    </>
  );
};
