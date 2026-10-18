import React, { useState, useEffect } from 'react';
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
  Volume2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { Question } from '../../types';
import { safePlaySound } from '../../utils/mediaUtils';

export const WhoKnowsView: React.FC = () => {
  const { currentUser, friends, questions, addXpNotification } = useApp();

  const [qIndex, setQIndex] = useState<number>(0);
  const activeQ: Question = questions[qIndex % questions.length] || questions[0];

  // Buzzer states
  const [buzzerWinner, setBuzzerWinner] = useState<{
    id: string;
    name: string;
    avatar: string;
    isMe: boolean;
  } | null>(null);

  const [isAnswering, setIsAnswering] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(15);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [lockedPlayers, setLockedPlayers] = useState<string[]>([]);

  // Scores based on real round performance
  const [leaderboard, setLeaderboard] = useState<
    { id: string; name: string; avatar: string; score: number; buzzerStreak: number }[]
  >([]);

  useEffect(() => {
    setLeaderboard([
      { id: currentUser.id, name: `${currentUser.name} (Сіз)`, avatar: currentUser.avatar, score: 0, buzzerStreak: 0 },
      ...friends.map((f) => ({
        id: f.id,
        name: f.name,
        avatar: f.avatar,
        score: 0,
        buzzerStreak: 0
      }))
    ]);
  }, [currentUser, friends]);

  // Buzzer timer
  useEffect(() => {
    let timer: any;
    if (isAnswering && timeLeft > 0 && selectedOption === null) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 4) safePlaySound('playCountdownTick');
          return prev - 1;
        });
      }, 1000);
    } else if (timeLeft === 0 && isAnswering && selectedOption === null) {
      handleTimeout();
    }
    return () => clearInterval(timer);
  }, [isAnswering, timeLeft, selectedOption]);

  const handleBuzzIn = () => {
    if (buzzerWinner !== null || lockedPlayers.includes(currentUser.id)) return;

    safePlaySound('playBuzzerPress');
    setBuzzerWinner({
      id: currentUser.id,
      name: `${currentUser.name} (Сіз)`,
      avatar: currentUser.avatar,
      isMe: true
    });
    setIsAnswering(true);
    setTimeLeft(15);
    setSelectedOption(null);
  };

  const handleSimulateFriendBuzz = () => {
    if (friends.length === 0 || buzzerWinner !== null) return;
    const randomFriend = friends[Math.floor(Math.random() * friends.length)];
    if (lockedPlayers.includes(randomFriend.id)) return;

    safePlaySound('playBuzzerPress');
    setBuzzerWinner({
      id: randomFriend.id,
      name: randomFriend.name,
      avatar: randomFriend.avatar,
      isMe: false
    });
    setIsAnswering(true);
    setTimeLeft(12);

    // Auto-answer after 3 seconds
    setTimeout(() => {
      const isCorrect = Math.random() > 0.3;
      const opt = isCorrect ? activeQ.correctAnswerId : activeQ.options.find((o) => o.id !== activeQ.correctAnswerId)?.id || 'B';
      handleSelectOption(opt, randomFriend.id);
    }, 3000);
  };

  const handleTimeout = () => {
    safePlaySound('playWrongBuzzer');
    setSelectedOption('TIMEOUT');
    if (buzzerWinner) {
      setLockedPlayers((prev) => [...prev, buzzerWinner.id]);
    }
    setIsAnswering(false);
  };

  const handleSelectOption = (optId: string, answeringUserId?: string) => {
    if (selectedOption !== null) return;
    const userId = answeringUserId || currentUser.id;
    setSelectedOption(optId);
    setIsAnswering(false);

    const isCorrect = optId === activeQ.correctAnswerId;
    if (isCorrect) {
      safePlaySound('playCorrectChime');
      confetti({ particleCount: 80, spread: 70 });

      if (userId === currentUser.id) {
        addXpNotification(25, 'Найзағайдай жылдам жауап! (+25 XP) ⚡');
      }

      // Update leaderboard
      setLeaderboard((prev) =>
        prev
          .map((p) => {
            if (p.id === userId) {
              return {
                ...p,
                score: p.score + 25,
                buzzerStreak: p.buzzerStreak + 1
              };
            }
            return p;
          })
          .sort((a, b) => b.score - a.score)
      );
    } else {
      safePlaySound('playWrongBuzzer');
      setLockedPlayers((prev) => [...prev, userId]);
      // Reset streak
      setLeaderboard((prev) =>
        prev.map((p) => (p.id === userId ? { ...p, buzzerStreak: 0 } : p))
      );
    }
  };

  const handleNextRound = () => {
    setQIndex((prev) => prev + 1);
    setBuzzerWinner(null);
    setIsAnswering(false);
    setSelectedOption(null);
    setLockedPlayers([]);
    setTimeLeft(15);
  };

  return (
    <div id="who-knows-view" className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-violet-950/60 via-slate-900 to-amber-950/40 border border-violet-500/30 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-600 to-amber-500 flex items-center justify-center text-3xl shadow-lg shadow-violet-500/20">
              ⚡
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-violet-500/20 text-violet-400 border border-violet-500/30">
                  Жылдам батырма
                </span>
                <span className="text-xs text-slate-400">Мультиплеер блиц</span>
              </div>
              <h2 className="text-2xl font-black text-white mt-1">Кім Біледі? (Who Knows It?)</h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Сұрақ шыққанда «Мен білемін!» батырмасын бірінші болып басқан ойыншы жауап береді.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSimulateFriendBuzz}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
            >
              Дос басуын сынау
            </button>
          </div>
        </div>
      </div>

      {/* Arena Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Buzzer Arena */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Раунд #{qIndex + 1} • {activeQ.topic}
              </span>
              <span className="text-xs font-black text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded">
                +25 XP
              </span>
            </div>

            {/* Question Display */}
            <h3 className="text-base sm:text-lg font-bold text-white leading-relaxed mb-6">
              {activeQ.question}
            </h3>

            {/* Central Buzzer / Active Respondent Banner */}
            {buzzerWinner === null ? (
              <div className="py-8 flex flex-col items-center justify-center">
                <button
                  id="buzzer-press-btn"
                  onClick={handleBuzzIn}
                  disabled={lockedPlayers.includes(currentUser.id)}
                  className={`group relative w-36 h-36 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-center font-black text-white shadow-2xl transition-all ${
                    lockedPlayers.includes(currentUser.id)
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border-4 border-slate-700'
                      : 'bg-gradient-to-tr from-rose-600 via-amber-500 to-yellow-400 hover:scale-105 active:scale-95 shadow-amber-500/30 border-4 border-amber-300'
                  }`}
                >
                  <Zap className="w-10 h-10 sm:w-12 sm:h-12 mb-1 animate-pulse" />
                  <span className="text-xs sm:text-sm font-black tracking-wider text-center leading-tight">
                    {lockedPlayers.includes(currentUser.id) ? 'Қате кетті (Құлыпталған)' : 'МЕН БІЛЕМІН!'}
                  </span>
                </button>
                <p className="text-xs text-slate-400 mt-4 text-center">
                  Жауапты білсеңіз, батырманы бірінші басыңыз!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Respondent Indicator */}
                <div className="bg-violet-500/15 border border-violet-500/30 p-4 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-violet-500/30 flex items-center justify-center text-xl">
                      {buzzerWinner.avatar}
                    </div>
                    <div>
                      <div className="text-xs text-violet-400 font-bold">Батырманы басты:</div>
                      <div className="text-sm font-black text-white">{buzzerWinner.name}</div>
                    </div>
                  </div>
                  <div className="text-xl font-mono font-black text-amber-400 px-3 py-1 rounded-lg bg-slate-950 border border-slate-800">
                    ⏱️ {timeLeft}s
                  </div>
                </div>

                {/* Options (enabled for buzzer winner) */}
                <div className="space-y-2.5">
                  {activeQ.options.map((opt) => {
                    const isSelected = selectedOption === opt.id;
                    const isCorrect = opt.id === activeQ.correctAnswerId;

                    let optClass =
                      'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800';
                    if (selectedOption !== null) {
                      if (isCorrect) {
                        optClass = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold';
                      } else if (isSelected) {
                        optClass = 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold';
                      } else {
                        optClass = 'bg-slate-950/40 border-slate-900 text-slate-500 opacity-50';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        id={`whoknows-opt-${opt.id}`}
                        disabled={selectedOption !== null || !buzzerWinner.isMe}
                        onClick={() => handleSelectOption(opt.id)}
                        className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between ${optClass}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center font-bold text-xs">
                            {opt.id}
                          </span>
                          <span>{opt.text}</span>
                        </div>
                        {selectedOption !== null && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        )}
                        {selectedOption !== null && isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Action Row */}
          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              {buzzerWinner ? `Жауап беруші: ${buzzerWinner.name}` : 'Батырма дайын күйде'}
            </div>

            <button
              id="whoknows-next-btn"
              onClick={handleNextRound}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors flex items-center gap-1.5"
            >
              Келесі раунд
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Live Podium Leaderboard */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                Блиц турнир кестесі
              </div>
              <span className="text-xs text-violet-400 font-bold">⚡ Найзағай</span>
            </div>

            <div className="space-y-2.5">
              {leaderboard.map((item, idx) => (
                <div
                  key={item.id}
                  className={`p-3 rounded-xl border flex items-center justify-between ${
                    idx === 0
                      ? 'bg-amber-500/10 border-amber-500/40 text-white'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-slate-500 w-4">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-base">
                      {item.avatar}
                    </div>
                    <div>
                      <div className="text-xs font-bold truncate max-w-[100px]">{item.name}</div>
                      {item.buzzerStreak > 0 && (
                        <div className="text-[10px] text-amber-400 flex items-center gap-1">
                          <Flame className="w-2.5 h-2.5" /> {item.buzzerStreak} серия
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-xs font-black text-amber-400">{item.score} ұпай</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-400 text-center">
            ⚡ Әрбір дұрыс батырма жауабына 25 ұпай есептеледі.
          </div>
        </div>
      </div>
    </div>
  );
};
