import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Bookmark,
  Share2,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Sparkles,
  HelpCircle,
  Eye,
  EyeOff,
  UserPlus,
  UserCheck,
  Zap,
  Users,
  Send,
  Volume2,
  VolumeX,
  Flame,
  Brain,
  Smile,
  AlertCircle,
  ThumbsDown,
  Info,
  Flag,
  X
} from 'lucide-react';
import { FlowPost, FlowResponse, FlowMusicTrack } from '../../types/flow';
import {
  checkUserAnswered,
  submitFlowAnswer,
  checkPostSaved,
  toggleSaveFlowPost,
  toggleLikeFlowPost,
  toggleHardFlowPost,
  checkIsFollowing,
  toggleFollowCreator,
  recordFlowPostSeen,
  recordFlowPostSkip,
  hideCreatorForUser,
  addLessPreferredTopic,
  getPostScoreBreakdown
} from '../../services/flowService';
import { squadSounds } from '../../services/musicService';
import { useApp } from '../../context/AppContext';
import { SquadVerificationBadge } from '../common/SquadVerificationBadge';
import { UserAvatar } from '../common/UserAvatar';

interface FlowCardProps {
  post: FlowPost;
  isActive: boolean;
  isBoss?: boolean;
  bossAccuracy?: number;
  onOpenComments: (post: FlowPost) => void;
  onOpenReport: (post: FlowPost) => void;
  onOpenShare: (post: FlowPost) => void;
  onOpenCreator: (creatorId: string) => void;
  onSelectTag?: (tag: string) => void;
  onPostUpdated?: (updated: FlowPost) => void;
  onPostHidden?: (postId: string) => void;
  onAnswerCompleted?: (params: {
    postId: string;
    isFirstAnswer: boolean;
    isCorrect: boolean;
    isBoss?: boolean;
  }) => void;
}

export const FlowCard: React.FC<FlowCardProps> = ({
  post,
  isActive,
  isBoss,
  bossAccuracy,
  onOpenComments,
  onOpenReport,
  onOpenShare,
  onOpenCreator,
  onSelectTag,
  onPostUpdated,
  onPostHidden,
  onAnswerCompleted
}) => {
  const { currentUser, addXpNotification, triggerCelebration } = useApp();

  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | string | null>(null);
  const [userResponse, setUserResponse] = useState<FlowResponse | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isHard, setIsHard] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likeCount || 0);
  const [hardCount, setHardCount] = useState(post.hardCount || 0);
  const [savesCount, setSavesCount] = useState(post.saveCount || 0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);

  // Recommendation reason from deterministic V4 engine
  const breakdown = getPostScoreBreakdown(post.id);
  const recReason = breakdown?.recommendationReason;

  // View duration and skip tracking
  const cardActiveTimeRef = useRef<number>(Date.now());

  // Track post view & skip learning signals
  useEffect(() => {
    if (!isActive || !currentUser?.id) return;

    cardActiveTimeRef.current = Date.now();
    let hasRecordedSeen = false;

    // A post should count as "seen" only after it has been meaningfully visible (>= 1 second)
    const seenTimer = setTimeout(() => {
      recordFlowPostSeen(currentUser.id, post.id);
      hasRecordedSeen = true;
    }, 1000);

    return () => {
      clearTimeout(seenTimer);
      // Skip signal: meaningfully visible for >= 1s and left without answering
      if (hasRecordedSeen && !userResponse && !selectedOption) {
        recordFlowPostSkip(currentUser.id, post.id);
      }
    };
  }, [isActive, post.id, currentUser?.id, userResponse, selectedOption]);

  // Problem / Solution state
  const [showSolution, setShowSolution] = useState(false);

  // Music state
  const [isMuted, setIsMuted] = useState(squadSounds.isMuted());
  const track = squadSounds.getTrackById(post.musicTrackId);

  const [stats, setStats] = useState({
    answerCount: post.answerCount || 0,
    correctCount: post.correctCount || 0,
    optionCounts: post.optionCounts || { A: 0, B: 0, C: 0, D: 0 }
  });

  const isSelf = currentUser?.id === post.authorId;

  // Sync mute state from squadSounds
  useEffect(() => {
    return squadSounds.subscribe(() => {
      setIsMuted(squadSounds.isMuted());
    });
  }, []);

  // Check initial answer, saved, and follow state
  useEffect(() => {
    let isMounted = true;

    checkUserAnswered(post.id, currentUser?.id).then((resp) => {
      if (isMounted && resp) {
        setUserResponse(resp);
        setSelectedOption(resp.selectedAnswer);
      }
    });

    checkPostSaved(post.id, currentUser?.id).then((saved) => {
      if (isMounted) setIsSaved(saved);
    });

    if (currentUser?.id && post.authorId && !isSelf) {
      checkIsFollowing(currentUser.id, post.authorId).then((following) => {
        if (isMounted) setIsFollowing(following);
      });
    }

    return () => {
      isMounted = false;
    };
  }, [post.id, currentUser?.id, post.authorId, isSelf]);

  // Handle Option Select (for test, true_false, find_mistake)
  const handleSelectOption = async (optionId: 'A' | 'B' | 'C' | 'D' | string) => {
    if (userResponse) return; // already answered

    const isCorrect = optionId === post.correctAnswer;
    setSelectedOption(optionId);

    const responseTimeMs = Math.max(Date.now() - cardActiveTimeRef.current, 500);

    const { isFirstAnswer, response } = await submitFlowAnswer({
      postId: post.id,
      selectedAnswer: optionId as any,
      isCorrect,
      userId: currentUser.id,
      userName: currentUser.name,
      responseTimeMs,
      subjectId: post.subjectId,
      topicId: post.topicId,
      topicName: post.topicName,
      isQuestionBank: post.sourceType === 'question_bank'
    });

    setUserResponse(response);

    // Update real stats
    setStats((prev) => {
      const newAnswers = prev.answerCount + 1;
      const newCorrect = isCorrect ? prev.correctCount + 1 : prev.correctCount;
      const optKey = optionId as 'A' | 'B' | 'C' | 'D';
      const newOptionCounts = {
        ...prev.optionCounts,
        [optKey]: (prev.optionCounts[optKey] || 0) + 1
      };
      return {
        answerCount: newAnswers,
        correctCount: newCorrect,
        optionCounts: newOptionCounts
      };
    });

    // Reward XP on first correct response (anti-farming protection)
    if (isFirstAnswer && isCorrect) {
      if (triggerCelebration) triggerCelebration();
      if (addXpNotification) {
        if (isBoss) {
          addXpNotification(25, '🏆 BOSS ЖЕҢІЛДІ! +25 XP');
        } else {
          addXpNotification(10, 'Дұрыс жауап! +10 XP');
        }
      }
    }

    // Notify parent for combo & session stats
    if (onAnswerCompleted) {
      onAnswerCompleted({
        postId: post.id,
        isFirstAnswer,
        isCorrect,
        isBoss
      });
    }
  };

  // Negative feedback: Less of this topic
  const handleLessOfThisTopic = async () => {
    if (!currentUser?.id) return;
    await addLessPreferredTopic(currentUser.id, post.topicName || post.topicId);
    setShowOptionsMenu(false);
    if (addXpNotification) {
      addXpNotification(0, `«${post.topicName}» тақырыбы бойынша сұрақтар аз көрсетіледі`);
    }
  };

  // Negative feedback: Hide creator
  const handleHideCreator = async () => {
    if (!currentUser?.id || isSelf) return;
    await hideCreatorForUser(currentUser.id, post.authorId);
    setShowOptionsMenu(false);
    if (addXpNotification) {
      addXpNotification(0, `@${post.authorName} жазбалары жасырылды`);
    }
    if (onPostHidden) {
      onPostHidden(post.id);
    }
  };

  // Toggle Save (🔖 Қайталау)
  const handleToggleSave = async () => {
    const { saved } = await toggleSaveFlowPost(post.id, currentUser.id);
    setIsSaved(saved);
    setSavesCount((prev) => (saved ? prev + 1 : Math.max(prev - 1, 0)));
  };

  // Toggle Useful (🧠 Пайдалы)
  const handleToggleLike = async () => {
    const { liked } = await toggleLikeFlowPost(post.id, currentUser.id);
    setIsLiked(liked);
    setLikesCount((prev) => (liked ? prev + 1 : Math.max(prev - 1, 0)));
  };

  // Toggle Hard (😈 Қиын)
  const handleToggleHard = async () => {
    const { hard } = await toggleHardFlowPost(post.id, currentUser.id);
    setIsHard(hard);
    setHardCount((prev) => (hard ? prev + 1 : Math.max(prev - 1, 0)));
  };

  // Toggle Follow
  const handleToggleFollow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser?.id || isSelf || followLoading) return;
    setFollowLoading(true);
    try {
      const res = await toggleFollowCreator(currentUser.id, post.authorId);
      setIsFollowing(res.isFollowing);
      if (addXpNotification) {
        addXpNotification(
          0,
          res.isFollowing
            ? `@${post.authorName} авторына жазылдыңыз!`
            : `@${post.authorName} жазылу тоқтатылды`
        );
      }
    } catch (err) {
      console.error('FlowCard follow error:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const isAnswered = !!userResponse;
  const isCorrect = userResponse?.isCorrect;

  // Real statistics calculation
  const totalAnswers = stats.answerCount;
  const accuracyPercent =
    totalAnswers > 0 ? Math.round((stats.correctCount / totalAnswers) * 100) : 0;

  const postType = post.type || 'test';

  return (
    <div className="w-full h-[100dvh] snap-start snap-always flex flex-col justify-between relative overflow-hidden bg-slate-950 p-4 sm:p-6 pb-20 sm:pb-8 select-none">
      {/* Background Atmosphere */}
      <div
        className={`absolute -top-32 -right-32 w-80 h-80 rounded-full blur-[100px] pointer-events-none opacity-20 ${
          isBoss ? 'bg-rose-600' : 'bg-amber-500'
        }`}
      />
      <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full blur-[100px] pointer-events-none opacity-15 bg-blue-600" />

      {/* TOP: Category Pill, Subject, and Boss Banner */}
      <div className="relative z-10 space-y-2 pt-1 sm:pt-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            {/* Subject Pill */}
            <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 truncate shadow-sm">
              <span>{post.subjectId === 'math' ? '🧮' : post.subjectId === 'history' ? '🇰🇿' : '🌍'}</span>
              <span className="truncate">{post.subjectName}</span>
            </span>

            {/* Topic Pill */}
            <span
              onClick={() => onSelectTag && onSelectTag(post.topicName)}
              className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-850 text-slate-300 border border-slate-750 hover:border-amber-500/40 hover:text-white transition-colors cursor-pointer truncate"
              title="Тақырып бойынша сүзу"
            >
              {post.topicName}
            </span>
          </div>

          {/* Post Type Badge */}
          <div className="flex items-center gap-1.5 shrink-0">
            {postType === 'problem' && (
              <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 text-[10px] font-black border border-purple-500/30 uppercase tracking-wide">
                🧮 Есеп
              </span>
            )}
            {postType === 'true_false' && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/30 uppercase tracking-wide">
                ✅ Дұрыс / Қате
              </span>
            )}
            {postType === 'find_mistake' && (
              <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 text-[10px] font-black border border-rose-500/30 uppercase tracking-wide">
                🕵️ Қатені тап
              </span>
            )}
            {postType === 'ask' && (
              <span className="px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-300 text-[10px] font-black border border-sky-500/30 uppercase tracking-wide">
                💬 Сұрақ қой
              </span>
            )}
            {post.visibility === 'squad' && (
              <span
                title="Тек сквадқа көрінеді"
                className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 text-[10px] font-bold border border-sky-500/30 flex items-center gap-1"
              >
                <Users className="w-3 h-3" />
                <span>SQUAD</span>
              </span>
            )}
          </div>
        </div>

        {/* Recommendation Reason Banner (Transparent Deterministic V4 Signal) */}
        {recReason && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[10px] font-medium backdrop-blur-md shadow-sm max-w-full">
            <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
            <span className="truncate">{recReason}</span>
          </div>
        )}

        {/* Boss Alert if eligible */}
        {isBoss && (
          <div className="p-2.5 rounded-2xl bg-gradient-to-r from-rose-950/80 via-slate-900 to-rose-950/60 border border-rose-500/50 text-xs text-rose-200 flex items-center justify-between gap-2 shadow-lg animate-in fade-in duration-300">
            <div className="flex items-center gap-2 truncate">
              <span className="px-2 py-0.5 rounded-lg bg-rose-500 text-slate-950 font-black text-[10px] tracking-wider uppercase flex items-center gap-1 shadow-sm shrink-0">
                <span>⚠️</span>
                <span>BOSS QUESTION</span>
              </span>
              <span className="font-semibold text-rose-200 text-[11px] truncate">
                {stats.answerCount >= 20
                  ? `Тек ${accuracyPercent}% дұрыс шешті!`
                  : 'Студенттердің көбі қателескен қиын сұрақ!'}
              </span>
            </div>
            <span className="text-[10px] font-black text-amber-300 font-mono bg-amber-500/20 px-2 py-0.5 rounded-md border border-amber-500/30 shrink-0">
              +25 XP
            </span>
          </div>
        )}
      </div>

      {/* CENTER: Main Question Content + Right Actions Column */}
      <div className="relative z-10 flex-1 flex items-center justify-between gap-3 min-h-0 my-auto py-2">
        {/* Left/Center Content Column */}
        <div className="flex-1 overflow-y-auto max-h-full space-y-3 custom-scrollbar pr-1 flex flex-col justify-center">
          {/* Optional Problem Image */}
          {post.imageUrl && (
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-900/60 max-h-40 flex items-center justify-center shrink-0">
              <img
                src={post.imageUrl}
                alt="Иллюстрация"
                className="max-h-40 w-auto object-contain"
              />
            </div>
          )}

          {/* Question Text */}
          <div className="text-base sm:text-lg md:text-xl font-black text-white leading-relaxed tracking-wide">
            {post.questionText}
          </div>

          {/* 1. TEST / QUESTION TYPE: 4 OPTIONS */}
          {(postType === 'test' || postType === 'question') && (
            <div className="space-y-2 pt-1">
              {post.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isOptionCorrect = opt.id === post.correctAnswer;
                const optCount = stats.optionCounts[opt.id] || 0;
                const optPercent = totalAnswers > 0 ? Math.round((optCount / totalAnswers) * 100) : 0;

                let btnStyle =
                  'bg-slate-900/90 hover:bg-slate-850 text-slate-100 border-slate-800 hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/10 active:scale-[0.99]';

                if (isAnswered) {
                  if (isOptionCorrect) {
                    btnStyle =
                      'bg-emerald-950/60 text-emerald-200 border-emerald-500/80 ring-1 ring-emerald-500/50 shadow-md shadow-emerald-950/30';
                  } else if (isSelected && !isOptionCorrect) {
                    btnStyle =
                      'bg-rose-950/60 text-rose-200 border-rose-500/80 ring-1 ring-rose-500/50 shadow-md shadow-rose-950/30';
                  } else {
                    btnStyle = 'bg-slate-900/40 text-slate-400 border-slate-900 opacity-60';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`w-full p-3 sm:p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all relative overflow-hidden group cursor-pointer ${btnStyle}`}
                  >
                    {/* Percent Fill Bar */}
                    {isAnswered && (
                      <div
                        className={`absolute top-0 bottom-0 left-0 transition-all duration-700 opacity-20 ${
                          isOptionCorrect ? 'bg-emerald-400' : 'bg-slate-400'
                        }`}
                        style={{ width: `${optPercent}%` }}
                      />
                    )}

                    <div className="flex items-center gap-3 relative z-10 min-w-0">
                      <span
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0 transition-all ${
                          isAnswered && isOptionCorrect
                            ? 'bg-emerald-500 text-slate-950 font-black shadow-md'
                            : isAnswered && isSelected
                            ? 'bg-rose-500 text-white font-black shadow-md'
                            : 'bg-slate-800 text-slate-300 group-hover:bg-amber-500 group-hover:text-slate-950'
                        }`}
                      >
                        {opt.id}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold leading-snug break-words">
                        {opt.text}
                      </span>
                    </div>

                    {isAnswered && (
                      <div className="flex items-center gap-1.5 relative z-10 shrink-0 font-mono text-xs">
                        {isOptionCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        {isSelected && !isOptionCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                        {totalAnswers >= 3 && (
                          <span className="font-bold text-slate-300 text-[11px]">{optPercent}%</span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* 2. TRUE / FALSE TYPE */}
          {postType === 'true_false' && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              {[
                { id: 'A', label: '✅ Дұрыс', isTrue: true },
                { id: 'B', label: '❌ Қате', isTrue: false }
              ].map((item) => {
                const isSelected = selectedOption === item.id;
                const isOptionCorrect = item.id === post.correctAnswer;
                const optPercent =
                  totalAnswers > 0
                    ? Math.round(((stats.optionCounts[item.id as 'A' | 'B'] || 0) / totalAnswers) * 100)
                    : 0;

                let btnStyle =
                  'bg-slate-900 border-slate-800 hover:border-amber-500/50 text-white hover:bg-slate-850';

                if (isAnswered) {
                  if (isOptionCorrect) {
                    btnStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500/50';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-950/60 border-rose-500 text-rose-200 ring-1 ring-rose-500/50';
                  } else {
                    btnStyle = 'bg-slate-900/40 border-slate-900 opacity-60 text-slate-400';
                  }
                }

                return (
                  <button
                    key={item.id}
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(item.id)}
                    className={`py-4 px-3 rounded-2xl border text-center font-extrabold text-sm transition-all cursor-pointer relative overflow-hidden ${btnStyle}`}
                  >
                    {isAnswered && (
                      <div
                        className={`absolute top-0 bottom-0 left-0 transition-all duration-700 opacity-20 ${
                          isOptionCorrect ? 'bg-emerald-400' : 'bg-slate-400'
                        }`}
                        style={{ width: `${optPercent}%` }}
                      />
                    )}
                    <span className="relative z-10 block">{item.label}</span>
                    {isAnswered && totalAnswers >= 3 && (
                      <span className="relative z-10 text-[10px] font-mono text-slate-400 block mt-1">
                        {optPercent}%
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* 3. FIND MISTAKE TYPE */}
          {postType === 'find_mistake' && (
            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                Қай жерде қате жіберілген?
              </span>
              {post.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isOptionCorrect = opt.id === post.correctAnswer;

                let btnStyle = 'bg-slate-900 border-slate-800 text-slate-200 hover:border-amber-500/50';

                if (isAnswered) {
                  if (isOptionCorrect) {
                    btnStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-950/60 border-rose-500 text-rose-200';
                  } else {
                    btnStyle = 'bg-slate-900/40 border-slate-900 text-slate-500';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`w-full p-3 rounded-2xl border text-left text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{opt.text}</span>
                    {isAnswered && isOptionCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    {isAnswered && isSelected && !isOptionCorrect && <XCircle className="w-4 h-4 text-rose-400" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* 4. PROBLEM TYPE: STEP-BY-STEP SOLUTION REVEAL */}
          {postType === 'problem' && (
            <div className="space-y-3 pt-2">
              <button
                onClick={() => setShowSolution((prev) => !prev)}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-purple-600/30 to-indigo-600/30 hover:from-purple-600/40 hover:to-indigo-600/40 border border-purple-500/40 text-purple-200 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer"
              >
                {showSolution ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{showSolution ? 'Шешімді жасыру' : '💡 Шешімін ашу / Тәсілі'}</span>
              </button>

              {showSolution && (
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-purple-500/30 space-y-2 animate-in fade-in duration-300">
                  <div className="flex items-center gap-1.5 text-purple-300 font-bold text-xs">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Толық шешу алгоритмі:</span>
                  </div>
                  <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed font-medium">
                    {post.problemSolution || post.explanation || 'Шешім қосылмаған.'}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* 5. ASK COMMUNITY TYPE */}
          {postType === 'ask' && (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-950/40 via-slate-900 to-slate-900 border border-sky-500/30 space-y-3">
              <div className="flex items-center gap-2 text-sky-400 font-black text-xs uppercase tracking-wider">
                <MessageSquare className="w-4 h-4" />
                <span>Студенттерден сұрақ: Төмендегі пікірлер арқылы жауап беріңіз</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Бұл сұрақтың дайын дұрыс жауабы жоқ. Өз шешіміңізді немесе формулаңызды пікірге жазып, автордан «Ең пайдалы жауап» мәртебесін алыңыз!
              </p>
              <button
                onClick={() => onOpenComments(post)}
                className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-sky-500/20 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Жауап жазу ({post.commentCount || 0} жауап)</span>
              </button>
            </div>
          )}

          {/* Answer Feedback & Explanation for structured questions */}
          {isAnswered && (postType === 'test' || postType === 'question' || postType === 'true_false' || postType === 'find_mistake') && (
            <div className="space-y-2 animate-in fade-in duration-300 pt-1">
              <div
                className={`p-3 rounded-2xl border flex items-center justify-between text-xs font-bold ${
                  isCorrect
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{isCorrect ? '✅' : '❌'}</span>
                  <span>{isCorrect ? 'Дұрыс жауап!' : 'Қате жауап! Дұрысы көрсетілді.'}</span>
                </div>
                {totalAnswers > 0 && (
                  <span className="font-mono text-[11px] text-slate-300">
                    {accuracyPercent}% дұрыс ({totalAnswers} жауап)
                  </span>
                )}
              </div>

              {post.explanation && (
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-300 space-y-1">
                  <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Түсіндірме:</span>
                  </div>
                  <p className="leading-relaxed text-slate-200">{post.explanation}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT SIDE ACTION BAR (SHORT-FORM FEED UX) */}
        <div className="w-13 shrink-0 flex flex-col items-center justify-end pb-2 space-y-3.5">
          {/* Creator Avatar with Follow (+) Badge */}
          <div className="relative group">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenCreator(post.authorId);
              }}
              className="w-11 h-11 rounded-full p-0.5 border-2 border-amber-400/80 hover:border-amber-300 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer overflow-hidden bg-slate-900 pointer-events-auto ring-2 ring-amber-400/30"
              title={`@${post.authorName} профилін ашу`}
            >
              <UserAvatar
                avatar={post.authorAvatar}
                name={post.authorName}
                size="md"
                className="w-full h-full border-none shadow-none"
              />
            </button>

            {!isSelf && (
              <button
                onClick={handleToggleFollow}
                disabled={followLoading}
                className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shadow-md transition-all cursor-pointer ${
                  isFollowing
                    ? 'bg-emerald-500 text-slate-950 border border-emerald-300'
                    : 'bg-rose-500 hover:bg-rose-400 text-white border border-white'
                }`}
                title={isFollowing ? 'Жазылымда' : 'Жазылу'}
              >
                {isFollowing ? <UserCheck className="w-3 h-3 stroke-[3]" /> : <UserPlus className="w-3 h-3 stroke-[3]" />}
              </button>
            )}
          </div>

          {/* 1. 🧠 Пайдалы (Useful) */}
          <button
            onClick={handleToggleLike}
            className="flex flex-col items-center gap-0.5 group cursor-pointer"
            title="Пайдалы деп белгілеу"
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isLiked
                  ? 'bg-amber-500/25 text-amber-300 scale-110 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-850/80 text-slate-300 hover:text-amber-400 hover:bg-slate-800'
              }`}
            >
              <Brain className={`w-5 h-5 ${isLiked ? 'text-amber-400' : ''}`} />
            </div>
            <span className="text-[10px] font-bold font-mono text-slate-300">
              {likesCount}
            </span>
          </button>

          {/* 2. 😈 Қиын (Hard) */}
          <button
            onClick={handleToggleHard}
            className="flex flex-col items-center gap-0.5 group cursor-pointer"
            title="Қиын сұрақ деп белгілеу"
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isHard
                  ? 'bg-rose-500/25 text-rose-300 scale-110 shadow-lg shadow-rose-500/20'
                  : 'bg-slate-850/80 text-slate-300 hover:text-rose-400 hover:bg-slate-800'
              }`}
            >
              <Flame className={`w-5 h-5 ${isHard ? 'text-rose-400 fill-rose-500' : ''}`} />
            </div>
            <span className="text-[10px] font-bold font-mono text-slate-300">
              {hardCount}
            </span>
          </button>

          {/* 3. 💬 Пікір (Comments) */}
          <button
            onClick={() => onOpenComments(post)}
            className="flex flex-col items-center gap-0.5 group cursor-pointer"
            title="Талқылау және пікірлер"
          >
            <div className="w-10 h-10 rounded-full bg-slate-850/80 text-slate-300 hover:text-sky-400 hover:bg-slate-800 flex items-center justify-center transition-all">
              <MessageSquare className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold font-mono text-slate-300">
              {post.commentCount || 0}
            </span>
          </button>

          {/* 4. 🔖 Қайталау (Save / Repeat) */}
          <button
            onClick={handleToggleSave}
            className="flex flex-col items-center gap-0.5 group cursor-pointer"
            title="Қайталауға сақтау"
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isSaved
                  ? 'bg-emerald-500/25 text-emerald-300 scale-110 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-850/80 text-slate-300 hover:text-emerald-400 hover:bg-slate-800'
              }`}
            >
              <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-emerald-400 text-emerald-400' : ''}`} />
            </div>
            <span className="text-[10px] font-bold font-mono text-slate-300">
              {savesCount}
            </span>
          </button>

          {/* 5. ↗ Бөлісу (Share & Direct Challenge) */}
          <button
            onClick={() => onOpenShare(post)}
            className="flex flex-col items-center gap-0.5 group cursor-pointer"
            title="Бөлісу"
          >
            <div className="w-10 h-10 rounded-full bg-slate-850/80 text-slate-300 hover:text-amber-400 hover:bg-slate-800 flex items-center justify-center transition-all">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-[9px] font-bold text-slate-300">Бөлісу</span>
          </button>

          {/* 6. ⋯ Options Menu */}
          <div className="relative">
            <button
              onClick={() => setShowOptionsMenu(!showOptionsMenu)}
              className="w-8 h-8 rounded-full bg-slate-850/60 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
              title="Баптаулар мен шағымдану"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {/* Options Popup Menu */}
            {showOptionsMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowOptionsMenu(false)}
                />
                <div className="absolute right-0 bottom-10 z-50 w-64 p-2 bg-slate-900/95 border border-slate-750 rounded-2xl shadow-2xl backdrop-blur-xl animate-in zoom-in-95 duration-150 space-y-1">
                  {recReason && (
                    <div className="p-2 mb-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[10px]">
                      <div className="flex items-center gap-1 font-bold text-amber-400 mb-0.5">
                        <Sparkles className="w-3 h-3" />
                        <span>Ұсынылу себебі:</span>
                      </div>
                      <p className="leading-snug text-slate-300">{recReason}</p>
                    </div>
                  )}

                  <button
                    onClick={handleLessOfThisTopic}
                    className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <ThumbsDown className="w-3.5 h-3.5 text-amber-400" />
                    <span>Мұндайды аз көрсету</span>
                  </button>

                  {!isSelf && post.authorId && (
                    <button
                      onClick={handleHideCreator}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                      <span>Авторды жасыру</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setShowOptionsMenu(false);
                      onOpenReport(post);
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Шағымдану (Қате/Спам)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM-LEFT: Creator Info, Tags & SQUAD Sounds Display */}
      <div className="relative z-10 pt-2 shrink-0 space-y-1.5">
        {/* Creator Name & Username */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            onOpenCreator(post.authorId);
          }}
          className="flex items-center gap-2 cursor-pointer group truncate pointer-events-auto hover:opacity-90 transition-opacity"
          title={`${post.authorName} (@${post.authorUsername?.replace('@', '') || ''}) профилін ашу`}
        >
          <span className="font-extrabold text-sm text-white group-hover:text-amber-300 transition-colors truncate">
            {post.authorName}
          </span>
          <span className="text-xs text-amber-400/90 font-mono group-hover:text-amber-300 transition-colors truncate">
            @{post.authorUsername?.replace('@', '') || (post.authorName || 'user').toLowerCase().replace(/[^a-z0-9_]/g, '')}
          </span>
          <SquadVerificationBadge
            isVerified={post.authorIsVerified}
            verificationType={post.authorVerificationType}
            size="sm"
          />
          {post.sourceType === 'question_bank' && (
            <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30 shrink-0">
              Ресми ҰБТ
            </span>
          )}
        </div>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 4).map((tag, idx) => (
              <button
                key={idx}
                onClick={() => onSelectTag && onSelectTag(tag)}
                className="text-[11px] font-mono font-semibold text-amber-400/90 hover:text-amber-300 hover:underline cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* SQUAD SOUNDS: Track Name & Animated Equalizer Waves */}
        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
            <span className="text-amber-400 font-bold">♫</span>
            <span className="truncate max-w-[200px] text-slate-200 text-[11px] font-mono">
              {track?.title || 'Deep Focus'} — SQUAD Sounds
            </span>
            {!isMuted && track?.id !== 'squad_no_music' && (
              <div className="flex items-end gap-0.5 h-3 shrink-0">
                <span className="w-0.5 bg-amber-400 rounded-full animate-[pulse_0.9s_ease-in-out_infinite] h-2.5" />
                <span className="w-0.5 bg-amber-400 rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-3.5" />
                <span className="w-0.5 bg-amber-400 rounded-full animate-[pulse_1.1s_ease-in-out_infinite] h-1.5" />
              </div>
            )}
          </div>

          {/* Quick Mute/Unmute Toggle on Post */}
          <button
            onClick={() => squadSounds.toggleMute()}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title={isMuted ? 'Дыбысты қосу' : 'Дыбысты өшіру'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-amber-400" />}
          </button>
        </div>
      </div>
    </div>
  );
};
