import React, { useState } from 'react';
import { AvatarFace } from '../../../common/AvatarFace';
import {
  Flame,
  Users,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  ThumbsUp,
  AlertCircle,
  RotateCw,
  Award,
  Crown,
  ChevronRight,
  MessageCircle,
  Volume2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Question, StudyRoomPresence } from '../../../../types';
import { safePlaySound } from '../../../../utils/mediaUtils';

interface HotSeatStageProps {
  hotSeatUid?: string;
  question: Question;
  participants: StudyRoomPresence[];
  currentUserId: string;
  isHost: boolean;
  reactions: Record<string, number>;
  onSendReaction: (reactionKey: string) => void;
  onRotatePlayer: () => void;
  onNextQuestion: () => void;
  onCompleteExplanation: (xp: number) => void;
  onCloseGame: () => void;
}

export const HotSeatStage: React.FC<HotSeatStageProps> = ({
  hotSeatUid,
  question,
  participants,
  currentUserId,
  isHost,
  reactions,
  onSendReaction,
  onRotatePlayer,
  onNextQuestion,
  onCompleteExplanation,
  onCloseGame
}) => {
  const [selectedCheckOption, setSelectedCheckOption] = useState<string | null>(null);
  const [showCheckQuestion, setShowCheckQuestion] = useState<boolean>(false);
  const [hasVoted, setHasVoted] = useState<boolean>(false);

  const hotSeatPlayer = participants.find((p) => p.uid === hotSeatUid) || participants[0];
  const isMeOnHotSeat = currentUserId === hotSeatPlayer?.uid;

  const handleReactionClick = (key: string) => {
    safePlaySound('playPop');
    onSendReaction(key);
  };

  const handleMarkComplete = () => {
    safePlaySound('playSuccess');
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    onCompleteExplanation(50);
    setShowCheckQuestion(true);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 p-3 sm:p-5 text-white">
      {/* Visual Table & Stage Header */}
      <div className="relative rounded-3xl bg-gradient-to-b from-amber-500/10 via-slate-900/90 to-slate-950 border border-amber-500/30 p-5 sm:p-6 shadow-2xl overflow-hidden">
        {/* Ambient Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Top Bar with Mode Badge & Controls */}
        <div className="relative z-10 flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-inner">
              <Flame className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <span>Ыстық Орындық · Hot Seat</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span className="text-slate-400 normal-case font-normal">Сұрақ-жауап сайысы</span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Төртбұрышты үстел ортасында
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isHost && (
              <button
                type="button"
                onClick={onRotatePlayer}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Келесі ойыншы</span>
              </button>
            )}
            <button
              type="button"
              onClick={onCloseGame}
              className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              Жабу ✕
            </button>
          </div>
        </div>

        {/* Visual Round Table / Hot Seat Spotlight */}
        <div className="relative my-4 flex flex-col items-center justify-center">
          {/* Circular Meeting Table Surface */}
          <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-gradient-to-b from-slate-800 to-slate-900 border-4 border-amber-500/40 shadow-[0_0_50px_rgba(245,158,11,0.25)] flex flex-col items-center justify-center p-4">
            {/* Table Wood / Velvet Inset */}
            <div className="w-full h-full rounded-full border border-dashed border-amber-500/30 flex flex-col items-center justify-center text-center p-3">
              <div className="relative mb-2">
                <div className="absolute -inset-2 rounded-full border-2 border-amber-400/80 animate-ping" />
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-2xl sm:text-3xl font-extrabold text-slate-950 shadow-xl ring-4 ring-amber-400/50">
                  <AvatarFace avatar={hotSeatPlayer?.avatar} fallback={hotSeatPlayer?.name?.slice(0, 2).toUpperCase() || 'HS'} fill />
                </div>
                <div className="absolute -top-2 -right-2 p-1.5 rounded-full bg-amber-400 text-slate-950 shadow-lg">
                  <Crown className="w-3.5 h-3.5" />
                </div>
              </div>
              <span className="text-xs sm:text-sm font-bold text-white max-w-[130px] truncate">
                {hotSeatPlayer?.name}
              </span>
              <span className="text-[10px] text-amber-300 font-medium">
                {isMeOnHotSeat ? '🔥 Сіз орындықтасыз!' : 'Ыстық орындықта'}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-2 text-center max-w-sm">
            {isMeOnHotSeat
              ? 'Төмендегі сұрақты командаңызға эфирде дауыстап толық түсіндіріп беріңіз!'
              : `${hotSeatPlayer?.name} сұрақты дауыстап түсіндіруде. Мұқият тыңдап, реакция білдіріңіз.`}
          </p>
        </div>

        {/* Active Question Card */}
        <div className="relative z-10 bg-slate-950/80 rounded-2xl p-4 sm:p-5 border border-slate-800/90 shadow-inner flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-amber-400">Сұрақ мәтіні:</span>
            {question.topicName && <span className="text-slate-400">{question.topicName}</span>}
          </div>

          <p className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed">
            {question.question || question.questionText}
          </p>

          {/* Options Display (Disabled for click; purely reference for oral explanation) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
            {question.options?.map((opt, idx) => (
              <div
                key={opt.id}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-center gap-2"
              >
                <span className="w-5 h-5 rounded-lg bg-slate-800 flex items-center justify-center font-bold text-[10px] text-slate-400">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1">{opt.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reaction Buttons for Listeners */}
        <div className="relative z-10 pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 mt-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Тыңдаушы реакциялары:</span>
            <button
              type="button"
              onClick={() => handleReactionClick('understood')}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <span>✅ Түсінікті</span>
              <span className="text-[11px] font-bold text-emerald-300">({reactions['understood'] || 0})</span>
            </button>
            <button
              type="button"
              onClick={() => handleReactionClick('question')}
              className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <span>❓ Сұрақ бар</span>
              <span className="text-[11px] font-bold text-amber-300">({reactions['question'] || 0})</span>
            </button>
            <button
              type="button"
              onClick={() => handleReactionClick('disagree')}
              className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <span>🤔 Келіспеймін</span>
              <span className="text-[11px] font-bold text-rose-300">({reactions['disagree'] || 0})</span>
            </button>
          </div>

          {/* Host Controls: Complete Explanation / Next Question */}
          {isHost && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onNextQuestion}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
              >
                Келесі сұрақ
              </button>
              <button
                type="button"
                onClick={handleMarkComplete}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold text-xs shadow-lg shadow-amber-400/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
              >
                <Award className="w-4 h-4" />
                <span>Түсіндіруді бекіту (+50 XP)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
