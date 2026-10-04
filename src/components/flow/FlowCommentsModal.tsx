import React, { useState, useEffect } from 'react';
import {
  X,
  Send,
  Trash2,
  MessageSquare,
  Sparkles,
  CheckCircle2,
  Award,
  ThumbsUp,
  Brain
} from 'lucide-react';
import { FlowComment, FlowCommentType } from '../../types/flow';
import {
  fetchFlowComments,
  addFlowComment,
  deleteFlowComment,
  toggleVoteUsefulComment,
  markAcceptedBestAnswer
} from '../../services/flowService';
import { useApp } from '../../context/AppContext';
import { UserAvatar } from '../common/UserAvatar';
import { SquadVerificationBadge } from '../common/SquadVerificationBadge';

interface FlowCommentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  postAuthorId?: string;
  postType?: string;
  acceptedAnswerCommentId?: string;
  questionSnippet: string;
  onCommentCountChange?: (count: number) => void;
  onAcceptedAnswerChange?: (commentId: string) => void;
}

export const FlowCommentsModal: React.FC<FlowCommentsModalProps> = ({
  isOpen,
  onClose,
  postId,
  postAuthorId,
  postType,
  acceptedAnswerCommentId,
  questionSnippet,
  onCommentCountChange,
  onAcceptedAnswerChange
}) => {
  const { currentUser, addXpNotification, triggerCelebration } = useApp();
  const [comments, setComments] = useState<FlowComment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [commentType, setCommentType] = useState<FlowCommentType>('comment');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentAcceptedId, setCurrentAcceptedId] = useState<string | undefined>(
    acceptedAnswerCommentId
  );

  const isPostAuthor = currentUser?.id && postAuthorId && currentUser.id === postAuthorId;
  const isAskType = postType === 'ask';

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setLoading(true);

    fetchFlowComments(postId).then((data) => {
      if (!isMounted) return;
      // Sort accepted answer to top
      const sorted = [...data].sort((a, b) => {
        if (a.id === currentAcceptedId || a.isAcceptedBestAnswer) return -1;
        if (b.id === currentAcceptedId || b.isAcceptedBestAnswer) return 1;
        return (b.usefulCount || 0) - (a.usefulCount || 0);
      });
      setComments(sorted);
      setLoading(false);
      if (onCommentCountChange) onCommentCountChange(data.length);
    });

    return () => {
      isMounted = false;
    };
  }, [isOpen, postId, currentAcceptedId]);

  if (!isOpen) return null;

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || submitting) return;

    setSubmitting(true);
    try {
      const added = await addFlowComment({
        postId,
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorAvatar: currentUser.avatar || '🐺',
        text: newCommentText.trim(),
        commentType
      });

      setComments((prev) => [added, ...prev]);
      setNewCommentText('');
      if (onCommentCountChange) onCommentCountChange(comments.length + 1);

      if (addXpNotification) {
        addXpNotification(
          5,
          isAskType
            ? 'Сұраққа жауап бергеніңіз үшін +5 XP!'
            : commentType === 'explanation'
            ? 'Түсіндірме қосқаныңыз үшін +5 XP!'
            : 'Пікір жазғаныңыз үшін +5 XP!'
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    const success = await deleteFlowComment(commentId, postId);
    if (success) {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      if (onCommentCountChange) onCommentCountChange(Math.max(comments.length - 1, 0));
    }
  };

  const handleToggleUseful = async (commentId: string) => {
    const result = await toggleVoteUsefulComment(commentId, currentUser.id);
    setComments((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          const newUsers = result.isVoted
            ? [...(c.usefulUserIds || []), currentUser.id]
            : (c.usefulUserIds || []).filter((u) => u !== currentUser.id);
          return {
            ...c,
            usefulCount: result.usefulCount,
            usefulUserIds: newUsers
          };
        }
        return c;
      })
    );
  };

  const handleMarkAccepted = async (commentId: string) => {
    if (!currentUser?.id || !isPostAuthor) return;

    const res = await markAcceptedBestAnswer(postId, commentId, currentUser.id);
    if (res.success) {
      setCurrentAcceptedId(commentId);
      setComments((prev) =>
        prev.map((c) => ({
          ...c,
          isAcceptedBestAnswer: c.id === commentId
        }))
      );
      if (triggerCelebration) triggerCelebration();
      if (addXpNotification) {
        addXpNotification(10, '✅ Ең пайдалы жауап белгіленді!');
      }
      if (onAcceptedAnswerChange) onAcceptedAnswerChange(commentId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col h-[85vh] sm:h-[75vh] overflow-hidden">
        {/* Bottom Sheet Drag Indicator */}
        <div className="w-full flex justify-center pt-2 sm:hidden shrink-0">
          <div className="w-12 h-1 bg-slate-700 rounded-full" />
        </div>

        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/95">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-black text-white">
              {isAskType ? 'Студенттердің жауаптары' : 'Пікірлер & Түсіндірулер'} ({comments.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Question Snippet */}
        <div className="px-4 py-2 bg-slate-850/60 border-b border-slate-800/80 shrink-0">
          <p className="text-xs text-slate-300 line-clamp-1 italic font-medium">
            «{questionSnippet}»
          </p>
        </div>

        {/* Comment Filter Chips (Only for normal questions) */}
        {!isAskType && (
          <div className="px-4 py-2 border-b border-slate-800 flex items-center gap-2 shrink-0 bg-slate-900/40">
            {[
              { id: 'comment', label: '💬 Жалпы пікір' },
              { id: 'explanation', label: '💡 Түсіндіру' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setCommentType(t.id as any)}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                  commentType === t.id
                    ? 'bg-sky-500 text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {/* Comment List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : comments.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-2xl">
                💬
              </div>
              <h4 className="text-sm font-bold text-white">Әзірге пікір жоқ</h4>
              <p className="text-xs text-slate-400 max-w-xs">
                {isAskType
                  ? 'Алғашқы болып шешу тәсіліңізді немесе формуланы жазып көмектесіңіз!'
                  : 'Сұраққа қатысты өз ойыңызды немесе түсіндірмеңізді бірінші болып қалдырыңыз.'}
              </p>
            </div>
          ) : (
            comments.map((comment) => {
              const isOwner = currentUser?.id === comment.authorId;
              const isBest =
                comment.id === currentAcceptedId || comment.isAcceptedBestAnswer;
              const hasVotedUseful = (comment.usefulUserIds || []).includes(currentUser?.id || '');

              return (
                <div
                  key={comment.id}
                  className={`p-3.5 rounded-2xl border transition-all space-y-2 ${
                    isBest
                      ? 'bg-gradient-to-r from-amber-500/15 via-slate-850 to-slate-900 border-amber-500/50 shadow-md ring-1 ring-amber-500/30'
                      : comment.commentType === 'explanation'
                      ? 'bg-purple-950/20 border-purple-500/30'
                      : 'bg-slate-850/80 border-slate-750'
                  }`}
                >
                  {/* Accepted Best Answer Banner */}
                  {isBest && (
                    <div className="flex items-center gap-1.5 text-amber-300 font-extrabold text-[11px] pb-1 border-b border-amber-500/20">
                      <Award className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>✅ Ең пайдалы жауап (Автор таңдауы)</span>
                    </div>
                  )}

                  {/* Comment Author Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UserAvatar
                        avatar={comment.authorAvatar}
                        name={comment.authorName}
                        size="xs"
                      />
                      <span className="font-extrabold text-xs text-white">
                        {comment.authorName}
                      </span>
                      {comment.authorId === postAuthorId && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Автор
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {isOwner && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                          title="Жою"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Comment Text */}
                  <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line font-medium">
                    {comment.text}
                  </p>

                  {/* Bottom Actions on Comment */}
                  <div className="flex items-center justify-between pt-1">
                    {/* Mark as Best Answer (Only post author can mark, on ask or questions) */}
                    {isPostAuthor && !isBest ? (
                      <button
                        onClick={() => handleMarkAccepted(comment.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Ең пайдалы жауап деп белгілеу</span>
                      </button>
                    ) : (
                      <span />
                    )}

                    {/* Vote Useful Button */}
                    <button
                      onClick={() => handleToggleUseful(comment.id)}
                      className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        hasVotedUseful
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Brain className="w-3 h-3" />
                      <span>Пайдалы ({comment.usefulCount || 0})</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleAddComment} className="p-3 border-t border-slate-800 flex items-center gap-2 bg-slate-900/95 shrink-0">
          <input
            type="text"
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            placeholder={
              isAskType
                ? 'Өз шешіміңізді немесе формуланы жазыңыз...'
                : commentType === 'explanation'
                ? 'Түсіндірме немесе шешу жолы...'
                : 'Пікіріңізді жазыңыз...'
            }
            className="flex-1 p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            disabled={!newCommentText.trim() || submitting}
            className="p-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold disabled:opacity-40 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
