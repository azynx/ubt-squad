import React, { useState, useEffect } from 'react';
import { AvatarFace } from '../../../common/AvatarFace';
import {
  Zap,
  Clock,
  Trophy,
  CheckCircle2,
  XCircle,
  Users,
  Sparkles,
  ChevronRight,
  Flame,
  Award,
  Crown,
  Volume2,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { runTransaction, doc } from 'firebase/firestore';
import { db } from '../../../../lib/firebase';
import { Question, StudyRoomPresence } from '../../../../types';
import { safePlaySound } from '../../../../utils/mediaUtils';

interface WhoKnowsStageProps {
  roomId: string;
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  participants: StudyRoomPresence[];
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  isHost: boolean;
  buzzerWinnerId?: string | null;
  buzzerWinnerName?: string | null;
  buzzerWinnerAvatar?: string | null;
  scores: Record<string, number>;
  onHostEvaluate: (isCorrect: boolean, winnerUid: string) => void;
  onNextQuestion: () => void;
  onCloseGame: () => void;
  onSpotlightWinner?: (winnerUid: string) => void;
}

export const WhoKnowsStage: React.FC<WhoKnowsStageProps> = ({
  roomId,
  question,
  questionIndex,
  totalQuestions,
  participants,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  isHost,
  buzzerWinnerId,
  buzzerWinnerName,
  buzzerWinnerAvatar,
  scores,
  onHostEvaluate,
  onNextQuestion,
  onCloseGame,
  onSpotlightWinner
}) => {
  const [oralSecondsLeft, setOralSecondsLeft] = useState<number>(15);
  const [isPressingBuzzer, setIsPressingBuzzer] = useState<boolean>(false);
  const [buzzerError, setBuzzerError] = useState<string>('');

  const isBuzzerLocked = Boolean(buzzerWinnerId);
  const isMeWinner = buzzerWinnerId === currentUserId;

  // Whenever buzzer winner changes, notify spotlight
  useEffect(() => {
    if (buzzerWinnerId) {
      onSpotlightWinner?.(buzzerWinnerId);
      setOralSecondsLeft(15);
    }
  }, [buzzerWinnerId]);

  // Countdown timer for oral answer once buzzer is pressed
  useEffect(() => {
    if (!buzzerWinnerId) return;

    const interval = setInterval(() => {
      setOralSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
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
  }, [buzzerWinnerId]);

  // Atomic Buzzer Press via Firestore runTransaction
  const handleBuzzerPress = async () => {
    if (isBuzzerLocked || isPressingBuzzer) return;
    setIsPressingBuzzer(true);
    setBuzzerError('');

    try {
      safePlaySound('playBuzzerPress');

      const roomRef = doc(db, 'studyRooms', roomId);
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(roomRef);
        if (!snap.exists()) {
          throw new Error('Бөлме табылмады');
        }

        const data = snap.data();
        const activeQuiz = data.activeQuiz || {};
        const currentWinner = activeQuiz.buzzerWinnerId;

        // Atomic check: Only first press wins!
        if (currentWinner) {
          throw new Error('Басқа қатысушы бірінші үлгерді!');
        }

        transaction.update(roomRef, {
          'activeQuiz.buzzerWinnerId': currentUserId,
          'activeQuiz.buzzerWinnerName': currentUserName,
          'activeQuiz.buzzerWinnerAvatar': currentUserAvatar || '👤',
          'activeQuiz.buzzerTimestamp': Date.now()
        });
      });

      safePlaySound('playPop');
    } catch (err: any) {
      console.warn('Buzzer atomic collision:', err.message);
      setBuzzerError(err.message || 'Үлгермедіңіз');
    } finally {
      setIsPressingBuzzer(false);
    }
  };

  // Host evaluates oral answer
  const handleHostJudge = (isCorrect: boolean) => {
    if (!buzzerWinnerId) return;
    if (isCorrect) {
      safePlaySound('playSuccess');
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
    } else {
      safePlaySound('playBip');
    }
    onHostEvaluate(isCorrect, buzzerWinnerId);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 p-3 sm:p-5 text-white animate-in fade-in duration-200">
      {/* Main Game Stage */}
      <div className="relative rounded-3xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 shadow-2xl backdrop-blur-xl overflow-hidden">
        {/* Amber Ambient Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="relative z-10 flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Zap className="w-5 h-5 fill-amber-400" />
            </span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <span>Who Knows · Кім бірінші?</span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-300">
                  Сұрақ {questionIndex + 1} / {totalQuestions}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-white">
                Қоңырауды басып, дауыстап жауап бер
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseGame}
            className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Shared Question Card */}
        <div className="relative z-10 bg-slate-950/80 p-4 sm:p-5 rounded-2xl border border-slate-800/90 mb-6 shadow-inner">
          <span className="text-xs font-bold text-amber-400 mb-1 block">
            {question.topicName || 'Ортақ сұрақ:'}
          </span>
          <p className="text-base sm:text-lg font-medium text-slate-100 leading-relaxed">
            {question.question || question.questionText}
          </p>

          {/* Reference Options for participants */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800/60">
            {question.options?.map((opt, idx) => (
              <div
                key={opt.id}
                className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 flex items-center gap-2.5"
              >
                <span className="w-5 h-5 rounded-md bg-slate-800 flex items-center justify-center font-bold text-[10px] text-slate-400">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="truncate">{opt.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Center: Interactive Atomic Buzzer Button & Spotlight State */}
        <div className="relative z-10 flex flex-col items-center justify-center py-4 sm:py-6">
          {!isBuzzerLocked ? (
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                disabled={isPressingBuzzer}
                onClick={handleBuzzerPress}
                className="group relative w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-b from-rose-500 to-rose-700 p-2 shadow-[0_0_50px_rgba(244,63,94,0.4)] hover:shadow-[0_0_70px_rgba(244,63,94,0.6)] active:scale-95 transition-all cursor-pointer border-4 border-rose-300/40"
              >
                <div className="w-full h-full rounded-full bg-gradient-to-tr from-rose-600 to-rose-500 flex flex-col items-center justify-center text-white shadow-inner">
                  <Zap className="w-10 h-10 sm:w-12 sm:h-12 fill-white drop-shadow-md group-hover:scale-110 transition-transform" />
                  <span className="text-xs sm:text-sm font-black tracking-wider uppercase mt-1">
                    БАСУ!
                  </span>
                </div>
              </button>
              <span className="text-xs text-slate-400 font-medium">
                Жауапты білсеңіз, түймені бірінші болып басыңыз!
              </span>
              {buzzerError && <span className="text-xs text-rose-400 font-bold">{buzzerError}</span>}
            </div>
          ) : (
            /* Buzzer Winner Display & Spotlight */
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="relative">
                <div className="absolute -inset-3 rounded-full border-2 border-amber-400/80 animate-ping" />
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-amber-400 to-amber-600 flex items-center justify-center text-3xl sm:text-4xl shadow-2xl ring-4 ring-amber-400/50">
                  <AvatarFace avatar={buzzerWinnerAvatar || undefined} fallback="👤" fill />
                </div>
                <div className="absolute -top-2 -right-2 p-1.5 rounded-full bg-amber-400 text-slate-950 shadow-md">
                  <Crown className="w-4 h-4" />
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-base sm:text-lg font-black text-white">
                  {buzzerWinnerName} {isMeWinner && '(Сіз)'}
                </h4>
                <p className="text-xs text-amber-300 font-semibold">
                  {isMeWinner
                    ? '🎉 Сіз бірінші үлгердіңіз! Жауабыңызды микрофонмен дауыстап айтыңыз.'
                    : 'Жеңімпаз дауыстап жауап беруде...'}
                </p>
              </div>

              {/* Oral Countdown Timer */}
              <div className="flex items-center gap-2 bg-slate-950/80 px-4 py-2 rounded-2xl border border-slate-800 text-xs font-mono font-bold text-white shadow-inner">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Жауап беру уақыты: {oralSecondsLeft}с</span>
              </div>

              {/* Host Evaluation Buttons */}
              {isHost && (
                <div className="pt-3 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleHostJudge(true)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer active:scale-95"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Дұрыс (+20 XP)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHostJudge(false)}
                    className="px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Қате (-5 XP / Келесіге)</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Host Next Question Footer */}
        {isHost && (
          <div className="relative z-10 pt-4 border-t border-slate-800/80 flex items-center justify-end">
            <button
              type="button"
              onClick={onNextQuestion}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Келесі сұрақ</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
