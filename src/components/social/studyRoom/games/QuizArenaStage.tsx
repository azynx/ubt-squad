import React, { useState, useEffect } from 'react';
import {
  Trophy,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Flame,
  Users,
  Award,
  Sparkles,
  BarChart2,
  Lock,
  ChevronRight,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Question, StudyRoomPresence } from '../../../../types';
import { safePlaySound } from '../../../../utils/mediaUtils';

interface QuizArenaStageProps {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  participants: StudyRoomPresence[];
  currentUserId: string;
  isHost: boolean;
  userAnswers: Record<string, { optionId: string; isCorrect: boolean; timestamp: number }>;
  scores: Record<string, number>;
  onSelectAnswer: (optionId: string, isCorrect: boolean) => void;
  onNextQuestion: () => void;
  onCloseGame: () => void;
}

export const QuizArenaStage: React.FC<QuizArenaStageProps> = ({
  question,
  questionIndex,
  totalQuestions,
  participants,
  currentUserId,
  isHost,
  userAnswers,
  scores,
  onSelectAnswer,
  onNextQuestion,
  onCloseGame
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(30);
  const [isTimeUp, setIsTimeUp] = useState<boolean>(false);

  // Check if current user already submitted
  const myAnswer = userAnswers[currentUserId];
  const hasSubmitted = Boolean(myAnswer || selectedOptionId);

  // Check if all online participants answered
  const totalExpected = Math.max(1, participants.filter((p) => p.isOnline !== false).length);
  const totalAnswered = Object.keys(userAnswers).length;
  const allAnswered = totalAnswered >= totalExpected && totalExpected > 0;

  // Reveal results only when all answered OR timer expired
  const isRevealed = allAnswered || isTimeUp;

  // Countdown timer for round
  useEffect(() => {
    setSelectedOptionId(myAnswer?.optionId || null);
    setSecondsLeft(30);
    setIsTimeUp(false);
  }, [questionIndex]);

  useEffect(() => {
    if (isRevealed) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsTimeUp(true);
          safePlaySound('playCountdownTick');
          return 0;
        }
        if (prev <= 5) {
          safePlaySound('playCountdownTick');
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRevealed, questionIndex]);

  // Handle Answer Selection
  const handleOptionClick = (optionId: string) => {
    if (hasSubmitted || isRevealed) return;
    setSelectedOptionId(optionId);
    const isCorrect = optionId === question.correctAnswer || (question.options?.find((o) => o.id === optionId)?.isCorrect ?? false);

    if (isCorrect) {
      safePlaySound('playPop');
    } else {
      safePlaySound('playBip');
    }

    onSelectAnswer(optionId, isCorrect);
  };

  // Play celebration once revealed if user was correct
  useEffect(() => {
    if (isRevealed) {
      const isCorrect = myAnswer?.isCorrect || (selectedOptionId && (selectedOptionId === question.correctAnswer || question.options?.find((o) => o.id === selectedOptionId)?.isCorrect));
      if (isCorrect) {
        safePlaySound('playSuccess');
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
      }
    }
  }, [isRevealed]);

  // Calculate answer distribution (A, B, C, D)
  const distribution: Record<string, number> = {};
  question.options?.forEach((opt) => {
    distribution[opt.id] = 0;
  });
  if (isRevealed) {
    Object.values(userAnswers).forEach((ans) => {
      if (ans.optionId && distribution[ans.optionId] !== undefined) {
        distribution[ans.optionId]++;
      }
    });
  }

  // Sorted leaderboard
  const sortedParticipants = [...participants].sort((a, b) => {
    const scoreA = scores[a.uid] || a.score || 0;
    const scoreB = scores[b.uid] || b.score || 0;
    return scoreB - scoreA;
  });

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 p-3 sm:p-5 text-white animate-in fade-in duration-200">
      {/* Top Header Card */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Trophy className="w-5 h-5" />
            </span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <span>Quiz Arena · Квиз-Сайыс</span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-300">
                  Сұрақ {questionIndex + 1} / {totalQuestions}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-white">
                Жеке құрылғыда жауап беру аренасы
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Round Countdown */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all ${
                secondsLeft <= 5 && !isRevealed
                  ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 animate-pulse'
                  : 'bg-slate-800 border-slate-700 text-slate-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>{isRevealed ? 'Уақыт бітті' : `${secondsLeft}с`}</span>
            </div>

            <button
              type="button"
              onClick={onCloseGame}
              className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Progress bar of answers */}
        <div className="w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden mb-4">
          <div
            className="bg-amber-400 h-full transition-all duration-300"
            style={{ width: `${Math.min(100, (totalAnswered / totalExpected) * 100)}%` }}
          />
        </div>

        {/* Question Text */}
        <div className="bg-slate-950/70 p-4 sm:p-5 rounded-2xl border border-slate-800/90 mb-4">
          <span className="text-xs font-bold text-amber-400 mb-1 block">
            {question.topicName || 'ҰБТ тест сұрағы:'}
          </span>
          <p className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed">
            {question.question || question.questionText}
          </p>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {question.options?.map((opt, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const isSelected = selectedOptionId === opt.id;
            const isCorrectOption = opt.id === question.correctAnswer || opt.isCorrect;
            const count = distribution[opt.id] || 0;

            let cardStyle =
              'bg-slate-850 border-slate-700/80 hover:bg-slate-800 text-slate-200 hover:border-slate-600';

            if (!isRevealed) {
              if (isSelected) {
                cardStyle = 'bg-amber-500/20 border-amber-500 text-amber-200 shadow-lg shadow-amber-500/10';
              }
            } else {
              // Revealed State
              if (isCorrectOption) {
                cardStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-100 ring-2 ring-emerald-500/30';
              } else if (isSelected && !isCorrectOption) {
                cardStyle = 'bg-rose-500/20 border-rose-500 text-rose-200';
              } else {
                cardStyle = 'bg-slate-900/60 border-slate-800/80 text-slate-400 opacity-60';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={hasSubmitted || isRevealed}
                onClick={() => handleOptionClick(opt.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all relative flex items-start gap-3 cursor-pointer ${cardStyle} ${
                  !hasSubmitted && !isRevealed ? 'active:scale-[0.98]' : ''
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 font-black'
                      : isRevealed && isCorrectOption
                      ? 'bg-emerald-400 text-slate-950 font-black'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {letter}
                </span>

                <div className="flex-1 min-w-0 pr-6">
                  <span className="text-xs sm:text-sm font-medium leading-snug block">{opt.text}</span>
                  {isRevealed && (
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/60 pt-1.5">
                      <span>{count} адам таңдады</span>
                      <span className="font-mono font-bold text-slate-300">
                        {totalExpected > 0 ? Math.round((count / totalExpected) * 100) : 0}%
                      </span>
                    </div>
                  )}
                </div>

                {isRevealed && isCorrectOption && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 absolute top-3.5 right-3" />
                )}
                {isRevealed && isSelected && !isCorrectOption && (
                  <XCircle className="w-5 h-5 text-rose-400 absolute top-3.5 right-3" />
                )}
              </button>
            );
          })}
        </div>

        {/* Live Answer Status Status Banner */}
        <div className="mt-4 p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <Users className="w-4 h-4 text-amber-400" />
            <span>
              Жауап бергендер: <strong className="text-white font-mono">{totalAnswered}</strong> / {totalExpected}
            </span>
            {!isRevealed && (
              <span className="text-[11px] text-amber-400 font-semibold flex items-center gap-1">
                <Lock className="w-3 h-3" /> Құпия сақталуда
              </span>
            )}
          </div>

          {/* Host Controls */}
          {isHost && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onNextQuestion}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer active:scale-95"
              >
                <span>Келесі сұрақ</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mini Leaderboard Card */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-4 shadow-xl backdrop-blur-xl">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Award className="w-4 h-4 text-amber-400" />
          <span>Квиз көшбасшылары</span>
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {sortedParticipants.slice(0, 4).map((p, idx) => {
            const score = scores[p.uid] || p.score || 0;
            const isMe = p.uid === currentUserId;
            return (
              <div
                key={p.uid}
                className={`p-2.5 rounded-2xl border flex items-center gap-2 ${
                  isMe
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-200'
                }`}
              >
                <span className="w-5 h-5 rounded-lg bg-slate-900 flex items-center justify-center text-[10px] font-black text-amber-400">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold truncate block">
                    {p.name} {isMe && '(Сіз)'}
                  </span>
                  <span className="text-[10px] text-amber-400 font-mono font-bold">{score} XP</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
