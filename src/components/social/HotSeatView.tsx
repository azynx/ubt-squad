import React, { useState, useEffect } from 'react';
import {
  Flame,
  Clock,
  Trophy,
  Share2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Users,
  ChevronRight,
  Zap,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { Question } from '../../types';
import { safePlaySound } from '../../utils/mediaUtils';
import { getCourseQuestions, getAvailableParagraphs } from '../../utils/courseQuestionExtractor';
import { AliCuratorReaction, getRandomAliMessage, AliReactionType } from './AliCuratorReaction';

export const HotSeatView: React.FC = () => {
  const { friends, currentUser, questions, addXpNotification } = useApp();

  // Active player in the hot seat
  const candidatePlayers = [
    { id: currentUser.id, name: `${currentUser.name} (Сіз)`, avatar: currentUser.avatar, isMe: true },
    ...friends.map((f) => ({ id: f.id, name: f.name, avatar: f.avatar, isMe: false }))
  ];

  const [activePlayerIndex, setActivePlayerIndex] = useState<number>(0);
  const activePlayer = candidatePlayers[activePlayerIndex] || candidatePlayers[0];

  // Game Settings & Timer
  const [timerDuration, setTimerDuration] = useState<number>(15); // 10s, 15s, 20s, 30s
  const [timeLeft, setTimeLeft] = useState<number>(15);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPassed, setIsPassed] = useState<boolean>(false);

  // Questions & Score Source Selection
  const [courseSource, setCourseSource] = useState<'ali_course' | 'bank'>('ali_course');
  const [selectedGrade, setSelectedGrade] = useState<number>(10);
  const [selectedParagraph, setSelectedParagraph] = useState<string>('§1–2');
  const [courseQuestionsList, setCourseQuestionsList] = useState<Question[]>(() =>
    getCourseQuestions(10, '§1–2', 20)
  );
  const [qIndex, setQIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [streak, setStreak] = useState<number>(0);
  const [playerScores, setPlayerScores] = useState<Record<string, { correct: number; streak: number; xp: number }>>({
    [currentUser.id]: { correct: 0, streak: 0, xp: 0 }
  });
  const [mistakesList, setMistakesList] = useState<Array<{ q: Question; userAns: string }>>([]);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [hasSavedProgress, setHasSavedProgress] = useState<boolean>(false);

  // Ali Curator State
  const [curatorReaction, setCuratorReaction] = useState<{
    type: AliReactionType;
    message: string;
  }>({
    type: 'starting',
    message: 'Окей, бүгін кім мықты екенін көреміз 😎'
  });

  const activeQuestionPool = courseSource === 'ali_course' ? courseQuestionsList : questions;
  const activeQ: Question = activeQuestionPool[qIndex % Math.max(1, activeQuestionPool.length)] || questions[0];

  const handleGradeOrParagraphChange = (grade: number, paragraph: string) => {
    setSelectedGrade(grade);
    setSelectedParagraph(paragraph);
    const newQuestions = getCourseQuestions(grade, paragraph, 20);
    setCourseQuestionsList(newQuestions);
    setQIndex(0);
    setSelectedOption(null);
    setIsPlaying(false);
  };

  // Countdown timer
  useEffect(() => {
    let timer: any;
    if (isPlaying && timeLeft > 0 && selectedOption === null) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 4) {
            safePlaySound('playCountdownTick');
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timeLeft === 0 && isPlaying && selectedOption === null) {
      handleTimeout();
    }
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft, selectedOption]);

  const handleStartHotSeat = () => {
    setIsPlaying(true);
    setSelectedOption(null);
    setIsPassed(false);
    setTimeLeft(timerDuration);
  };

  const handleTimeout = () => {
    safePlaySound('playWrongBuzzer');
    setSelectedOption('TIMEOUT');
    setStreak(0);
  };

  const handleSelectOption = (optId: string) => {
    if (selectedOption !== null || !isPlaying) return;
    setSelectedOption(optId);

    const isCorrect = optId === activeQ.correctAnswerId;
    if (isCorrect) {
      safePlaySound('playCorrectChime');
      const newStreak = streak + 1;
      setStreak(newStreak);

      const xpWon = 15 + (newStreak >= 5 ? 15 : newStreak >= 3 ? 10 : 0);
      addXpNotification(xpWon, `🔥 Ыстық орында дұрыс жауап! (+${xpWon} XP)`);

      if (newStreak === 5 || newStreak === 10) {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        safePlaySound('playLevelUpFanfare');
      }

      setPlayerScores((prev) => {
        const current = prev[activePlayer.id] || { correct: 0, streak: 0, xp: 0 };
        return {
          ...prev,
          [activePlayer.id]: {
            correct: current.correct + 1,
            streak: Math.max(current.streak, newStreak),
            xp: current.xp + xpWon
          }
        };
      });
    } else {
      safePlaySound('playWrongBuzzer');
      setStreak(0);
    }
  };

  const handleNextTurn = () => {
    setSelectedOption(null);
    setIsPassed(false);
    setQIndex((prev) => prev + 1);
    setTimeLeft(timerDuration);
  };

  const handlePassToFriend = () => {
    setIsPassed(true);
    safePlaySound('playBuzzerPress');
    const nextIdx = (activePlayerIndex + 1) % candidatePlayers.length;
    setActivePlayerIndex(nextIdx);
    setSelectedOption(null);
    setTimeLeft(Math.max(10, Math.floor(timerDuration * 0.75)));
  };

  const handleRotatePlayer = (idx: number) => {
    setActivePlayerIndex(idx);
    setSelectedOption(null);
    setIsPassed(false);
    setTimeLeft(timerDuration);
  };

  return (
    <div id="hot-seat-view" className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-orange-950/60 via-slate-900 to-amber-950/40 border border-orange-500/30 rounded-2xl p-4 sm:p-6 relative overflow-hidden shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-3xl shadow-lg shadow-orange-500/25">
              🔥
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-orange-500/20 text-orange-400 border border-orange-500/30">
                  Кезектестік режим
                </span>
                <span className="text-xs text-slate-400">Уақыт шектеулі жауап</span>
              </div>
              <h2 className="text-2xl font-black text-white mt-1">Ыстық Орын (Hot Seat)</h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Ойыншы таңдалады, уақыт жүреді. Дұрыс жауап сериясын (streak) жасаңыз!
              </p>
            </div>
          </div>

          {/* Player Selection Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {candidatePlayers.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => handleRotatePlayer(idx)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                  activePlayerIndex === idx
                    ? 'bg-orange-500 text-slate-950 shadow-md shadow-orange-500/20 scale-105'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <span>{p.avatar}</span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Ali Curator Reaction Component */}
      <AliCuratorReaction
        reactionType={curatorReaction.type}
        customMessage={curatorReaction.message}
        subtext={`Қазақстан тарихы: ${selectedParagraph} бойынша сұрақтар`}
      />

      {/* Course Paragraph Filter Bar */}
      <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-amber-400">📚 Тақырып:</span>
          <div className="flex rounded-lg overflow-hidden border border-slate-700">
            <button
              onClick={() => handleGradeOrParagraphChange(6, '§1')}
              className={`px-2.5 py-1 text-[11px] font-bold ${
                selectedGrade === 6 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              6-сынып
            </button>
            <button
              onClick={() => handleGradeOrParagraphChange(10, '§1–2')}
              className={`px-2.5 py-1 text-[11px] font-bold ${
                selectedGrade === 10 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              10-сынып
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400">Параграф:</span>
          <select
            value={selectedParagraph}
            onChange={(e) => handleGradeOrParagraphChange(selectedGrade, e.target.value)}
            className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-white font-semibold focus:outline-none focus:border-amber-400 text-xs"
          >
            {getAvailableParagraphs(selectedGrade).map((p) => (
              <option key={p.paragraphNumber} value={p.paragraphNumber}>
                {p.paragraphNumber} - {p.title}
              </option>
            ))}
            <option value="ALL">Барлық параграфтар</option>
          </select>
        </div>

        <div className="text-[11px] font-bold text-slate-400">
          Сұрақ: {qIndex + 1}/{activeQuestionPool.length}
        </div>
      </div>

      {/* Main Arena & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Arena: Hot Seat Question & Timer */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col justify-between shadow-lg">
          <div>
            {/* Active Seat Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-orange-500/20 border-2 border-orange-500 flex items-center justify-center text-2xl animate-pulse">
                  {activePlayer.avatar}
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-bold text-orange-400">
                    Орындықта:
                  </div>
                  <div className="text-base font-black text-white flex items-center gap-2">
                    {activePlayer.name}
                    {streak > 0 && (
                      <span className="text-xs font-black bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full border border-orange-500/30 flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5" /> {streak} Streak
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Countdown Gauge */}
              <div className="flex items-center gap-2">
                <div
                  className={`text-2xl sm:text-3xl font-mono font-black px-4 py-1.5 rounded-xl border ${
                    timeLeft <= 4
                      ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-bounce'
                      : 'bg-slate-950 border-slate-800 text-amber-400'
                  }`}
                >
                  ⏱️ {timeLeft}s
                </div>
              </div>
            </div>

            {/* Time Settings Bar */}
            <div className="flex items-center justify-between mb-4 text-xs">
              <span className="text-slate-400 font-medium">Уақыт таңдау:</span>
              <div className="flex gap-1">
                {[10, 15, 20, 30].map((sec) => (
                  <button
                    key={sec}
                    disabled={isPlaying && selectedOption === null}
                    onClick={() => {
                      setTimerDuration(sec);
                      setTimeLeft(sec);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold ${
                      timerDuration === sec
                        ? 'bg-orange-500 text-slate-950'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {sec} сек
                  </button>
                ))}
              </div>
            </div>

            {/* Question Text */}
            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 mb-5">
              <div className="text-xs text-orange-400 font-bold mb-1">
                Тақырып: {activeQ.topic}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white leading-relaxed">
                {activeQ.question}
              </h3>
            </div>

            {/* Option Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeQ.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isCorrect = opt.id === activeQ.correctAnswerId;

                let optStyle =
                  'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-800 hover:border-slate-700';
                if (selectedOption !== null) {
                  if (isCorrect) {
                    optStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold';
                  } else if (isSelected) {
                    optStyle = 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold';
                  } else {
                    optStyle = 'bg-slate-950/40 border-slate-900 text-slate-500 opacity-50';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    id={`hotseat-opt-${opt.id}`}
                    disabled={selectedOption !== null || !isPlaying}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`p-4 rounded-xl border text-left text-sm transition-all flex items-start gap-3 ${optStyle}`}
                  >
                    <span className="w-6 h-6 rounded-lg bg-slate-800 flex items-center justify-center font-bold text-xs shrink-0 text-slate-300">
                      {opt.id}
                    </span>
                    <span className="flex-1 leading-normal">{opt.text}</span>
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

            {/* Timeout Banner */}
            {selectedOption === 'TIMEOUT' && (
              <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-2">
                <XCircle className="w-4 h-4 text-rose-400" />
                Уақыт таусылды! Сұрақты келесі досқа ұсынуға болады.
              </div>
            )}
          </div>

          {/* Bottom Action Controls */}
          <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            {!isPlaying ? (
              <button
                id="hotseat-start-btn"
                onClick={handleStartHotSeat}
                className="w-full py-3.5 rounded-xl font-black text-slate-950 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 transition-all shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 text-sm"
              >
                <Flame className="w-5 h-5" /> Ыстық Орынды Бастау
              </button>
            ) : (
              <>
                <button
                  id="hotseat-pass-btn"
                  onClick={handlePassToFriend}
                  disabled={isPassed}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center gap-2 border border-slate-700"
                >
                  <ArrowRight className="w-4 h-4 text-orange-400" />
                  Сұрақты досқа ұсыну
                </button>

                <button
                  id="hotseat-next-turn-btn"
                  onClick={handleNextTurn}
                  className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-orange-500 text-slate-950 hover:bg-orange-400 transition-colors flex items-center gap-1.5 shadow-md shadow-orange-500/10"
                >
                  Келесі сұрақ
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right: Live Session Leaderboard */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                Сессияның рейтингі
              </div>
              <span className="text-xs text-orange-400 font-bold">🔥 Ыстық орын</span>
            </div>

            <div className="space-y-2.5">
              {candidatePlayers.map((player, idx) => {
                const pScore = playerScores[player.id] || { correct: 0, streak: 0, xp: 0 };
                return (
                  <div
                    key={player.id}
                    className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                      activePlayer.id === player.id
                        ? 'bg-orange-500/15 border-orange-500/40 text-white'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-slate-500 w-4">#{idx + 1}</span>
                      <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-lg">
                        {player.avatar}
                      </div>
                      <div>
                        <div className="text-xs font-bold truncate max-w-[110px]">{player.name}</div>
                        <div className="text-[10px] text-slate-400">
                          Ең ұзақ streak: <span className="text-orange-400 font-bold">{pScore.streak}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-black text-emerald-400">{pScore.correct} дұрыс</div>
                      <div className="text-[10px] font-bold text-amber-400">+{pScore.xp} XP</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-400 text-center">
            🔥 5 немесе 10 дұрыс жауапқа қосымша +50 XP беріледі!
          </div>
        </div>
      </div>
    </div>
  );
};
