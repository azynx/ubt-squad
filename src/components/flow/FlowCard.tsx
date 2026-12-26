import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Bookmark,
  Brain,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  Flame,
  MessageSquare,
  MoreVertical,
  Send,
  Sparkles,
  ThumbsDown,
  Users,
  Volume2,
  VolumeX,
  XCircle
} from 'lucide-react';
import { FlowPost, FlowResponse, flowKindOf } from '../../types/flow';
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
import { BrandGlyph } from '../shell/BrandMark';
import { FLOW_KINDS, isOfficialPost, posterVars, timeAgo } from './flowKinds';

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
  const { currentUser, addXpNotification, triggerCelebration, setActiveTab } = useApp();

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

  // Ticks on a plan stay on this device: they are the reader's progress, not the author's post.
  const planKey = `flow_plan_${post.id}`;
  const [doneSteps, setDoneSteps] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(planKey) || '[]');
    } catch {
      return [];
    }
  });
  const toggleStep = (index: number) => {
    const next = doneSteps.includes(index) ? doneSteps.filter((i) => i !== index) : [...doneSteps, index];
    setDoneSteps(next);
    try {
      localStorage.setItem(planKey, JSON.stringify(next));
    } catch {
      // Without storage the ticks simply last for this visit.
    }
  };

  // Music state
  const [isMuted, setIsMuted] = useState(squadSounds.isMuted());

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

  const kind = flowKindOf(post);
  const meta = FLOW_KINDS[kind];
  const KindIcon = meta.icon;
  const official = isOfficialPost(post);
  const answerable = ['test', 'question', 'true_false', 'find_mistake'].includes(postType);

  const optionState = (id: string) => {
    if (!isAnswered) return 'idle';
    if (id === post.correctAnswer) return 'right';
    return selectedOption === id ? 'wrong' : 'dim';
  };
  const optionPercent = (id: string) => (totalAnswers > 0 ? Math.round(((stats.optionCounts[id as 'A'] || 0) / totalAnswers) * 100) : 0);

  return (
    <article className="fl-card" data-kind={kind} data-boss={!!isBoss} style={posterVars(post, isBoss)} aria-label={`${meta.label}: ${post.topicName}`}>
      <div className="fl-poster" aria-hidden="true">
        <span className="fl-glyph">{meta.glyph}</span>
      </div>

      <div className="fl-body">
        <div className="fl-meta">
          <span className="fl-kind">
            <KindIcon size={14} />
            {postType === 'true_false' ? 'Дұрыс / Қате' : postType === 'find_mistake' ? 'Қатені тап' : postType === 'ask' ? 'Сұрақ қой' : meta.label}
          </span>
          <button type="button" className="fl-topic" onClick={() => onSelectTag?.(post.topicName)} title="Тақырып бойынша сүзу">
            {post.topicName}
          </button>
          {post.visibility === 'squad' && (
            <span className="fl-kind" data-soft="true">
              <Users size={13} />
              SQUAD
            </span>
          )}
        </div>

        {recReason && (
          <p className="fl-why">
            <Sparkles size={13} />
            <span>{recReason}</span>
          </p>
        )}

        {isBoss && (
          <p className="fl-boss">
            <strong>BOSS</strong>
            <span>{stats.answerCount >= 20 ? `Тек ${accuracyPercent}% дұрыс шешті` : 'Көбі қателескен сұрақ'}</span>
            <b>+25 XP</b>
          </p>
        )}

        <div className="fl-scroll">
          {post.imageUrl && <img className="fl-image" src={post.imageUrl} alt="Жазбаның суреті" loading="lazy" />}

          <h2 className="fl-text" data-long={post.questionText.length > 150}>
            {post.questionText}
          </h2>

          {(postType === 'test' || postType === 'question' || postType === 'find_mistake') && (
            <div className="fl-options">
              {postType === 'find_mistake' && <p className="fl-ask-line">Қай жерде қате жіберілген?</p>}
              {post.options.map(opt => {
                const state = optionState(opt.id);
                const percent = optionPercent(opt.id);
                return (
                  <button key={opt.id} type="button" className="fl-option" data-state={state} disabled={isAnswered} onClick={() => handleSelectOption(opt.id)}>
                    {isAnswered && <span className="fl-option-fill" style={{ width: `${percent}%` }} />}
                    <b>{opt.id}</b>
                    <span>{opt.text}</span>
                    {state === 'right' && <CheckCircle2 size={18} />}
                    {state === 'wrong' && <XCircle size={18} />}
                    {isAnswered && totalAnswers >= 3 && <small>{percent}%</small>}
                  </button>
                );
              })}
            </div>
          )}

          {postType === 'true_false' && (
            <div className="fl-binary">
              {[
                { id: 'A', label: 'Дұрыс' },
                { id: 'B', label: 'Қате' },
              ].map(item => (
                <button key={item.id} type="button" className="fl-option" data-state={optionState(item.id)} disabled={isAnswered} onClick={() => handleSelectOption(item.id)}>
                  {isAnswered && <span className="fl-option-fill" style={{ width: `${optionPercent(item.id)}%` }} />}
                  <span>{item.label}</span>
                  {isAnswered && totalAnswers >= 3 && <small>{optionPercent(item.id)}%</small>}
                </button>
              ))}
            </div>
          )}

          {postType === 'problem' && (
            <div className="fl-reveal">
              <button type="button" className="fl-cta" onClick={() => setShowSolution(prev => !prev)}>
                {showSolution ? <EyeOff size={18} /> : <Eye size={18} />}
                {showSolution ? 'Шешімді жасыру' : 'Шешімін көру'}
              </button>
              {showSolution && <p className="fl-note">{post.problemSolution || post.explanation || 'Шешім қосылмаған.'}</p>}
            </div>
          )}

          {postType === 'plan' && post.planItems && post.planItems.length > 0 && (
            <ol className="fl-plan">
              {post.planItems.map((step, i) => (
                <li key={i}>
                  <label data-done={doneSteps.includes(i)}>
                    <input type="checkbox" checked={doneSteps.includes(i)} onChange={() => toggleStep(i)} />
                    <span>{step}</span>
                  </label>
                </li>
              ))}
            </ol>
          )}

          {postType === 'topic' && post.caption && <p className="fl-note">{post.caption}</p>}

          {post.sourceType === 'library' && (
            <button type="button" className="fl-cta" onClick={() => setActiveTab('library')}>
              <BookOpen size={18} />
              Кітаптан оқу
            </button>
          )}

          {(postType === 'ask' || postType === 'thought') && (
            <button type="button" className="fl-cta" onClick={() => onOpenComments(post)}>
              <MessageSquare size={18} />
              {postType === 'ask' ? 'Жауап жазу' : 'Ойыңды қос'}
              {(post.commentCount || 0) > 0 && <small>{post.commentCount}</small>}
            </button>
          )}

          {isAnswered && answerable && (
            <div className="fl-result" data-right={!!isCorrect}>
              <p>
                <strong>{isCorrect ? 'Дұрыс!' : 'Қате. Дұрысы белгіленді.'}</strong>
                {totalAnswers >= 3 && <span>{accuracyPercent}% дұрыс шешті</span>}
              </p>
              {post.explanation && <p className="fl-note">{post.explanation}</p>}
            </div>
          )}
        </div>

        <footer className="fl-foot">
          {official ? (
            <span className="fl-author">
              <span className="fl-brand">
                <BrandGlyph size={22} />
              </span>
              <span className="fl-author-name">
                <strong>ҰБТ SQUAD</strong>
                <small>{post.sourceType === 'library' ? 'Кітапханадан' : 'Сұрақ банкінен'}</small>
              </span>
            </span>
          ) : (
            <>
              <button type="button" className="fl-author" onClick={() => onOpenCreator(post.authorId)} title={`${post.authorName} профилі`}>
                <UserAvatar avatar={post.authorAvatar} name={post.authorName} size="md" />
                <span className="fl-author-name">
                  <strong>
                    {post.authorName}
                    <SquadVerificationBadge isVerified={post.authorIsVerified} verificationType={post.authorVerificationType} size="sm" />
                  </strong>
                  <small>{timeAgo(post.createdAt)}</small>
                </span>
              </button>
              {!isSelf && (
                <button type="button" className="fl-follow" data-on={isFollowing} disabled={followLoading} onClick={handleToggleFollow}>
                  {isFollowing ? 'Жазылымда' : 'Жазылу'}
                </button>
              )}
            </>
          )}
        </footer>
      </div>

      <div className="fl-rail">
        <button type="button" onClick={handleToggleLike} data-on={isLiked} aria-pressed={isLiked} aria-label="Пайдалы" title="Пайдалы">
          <Brain size={22} />
          {likesCount > 0 && <small>{likesCount}</small>}
        </button>
        {answerable && (
          <button type="button" onClick={handleToggleHard} data-on={isHard} data-tone="hard" aria-pressed={isHard} aria-label="Қиын" title="Қиын">
            <Flame size={22} />
            {hardCount > 0 && <small>{hardCount}</small>}
          </button>
        )}
        <button type="button" onClick={() => onOpenComments(post)} aria-label="Пікірлер" title="Пікірлер">
          <MessageSquare size={22} />
          {(post.commentCount || 0) > 0 && <small>{post.commentCount}</small>}
        </button>
        <button type="button" onClick={handleToggleSave} data-on={isSaved} data-tone="save" aria-pressed={isSaved} aria-label="Қайталауға сақтау" title="Сақтау">
          <Bookmark size={22} />
          {savesCount > 0 && <small>{savesCount}</small>}
        </button>
        <button type="button" onClick={() => onOpenShare(post)} aria-label="Бөлісу" title="Бөлісу">
          <Send size={22} />
        </button>
        <button type="button" onClick={() => setShowOptionsMenu(!showOptionsMenu)} aria-label="Тағы" aria-expanded={showOptionsMenu} title="Тағы">
          <MoreVertical size={20} />
        </button>
      </div>

      {showOptionsMenu && (
        <>
          <button type="button" className="fl-scrim" aria-label="Мәзірді жабу" onClick={() => setShowOptionsMenu(false)} />
          <div className="fl-menu" role="menu">
            {recReason && (
              <p>
                <strong>Неге көрсетілді:</strong> {recReason}
              </p>
            )}
            <button type="button" role="menuitem" onClick={handleLessOfThisTopic}>
              <ThumbsDown size={15} />
              Мұндайды аз көрсету
            </button>
            {!isSelf && !official && (
              <button type="button" role="menuitem" onClick={handleHideCreator}>
                <EyeOff size={15} />
                Авторды жасыру
              </button>
            )}
            <button type="button" role="menuitem" onClick={() => squadSounds.toggleMute()}>
              {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              {isMuted ? 'Музыканы қосу' : 'Музыканы өшіру'}
            </button>
            <button
              type="button"
              role="menuitem"
              data-danger="true"
              onClick={() => {
                setShowOptionsMenu(false);
                onOpenReport(post);
              }}
            >
              <Flag size={15} />
              Шағымдану
            </button>
          </div>
        </>
      )}
    </article>
  );
};
