import React, { useState, useEffect } from 'react';
import {
  X,
  Clock,
  Send,
  HelpCircle,
  AlertTriangle,
  Sparkles,
  ChevronRight,
  MessageSquare,
  UserCheck
} from 'lucide-react';
import { Question, Difficulty } from '../types';
import { useApp } from '../context/AppContext';

interface QuizModalProps {
  questions: Question[];
  title: string;
  onClose: () => void;
  onFinish?: (stats: { total: number; correct: number; earnedXp: number }) => void;
  infoMessage?: string;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  questions,
  title,
  onClose,
  onFinish,
  infoMessage
}) => {
  const {
    answerQuestion,
    addQuestionComment,
    sendQuestionToFriend,
    friends,
    currentUser
  } = useApp();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [answeredCorrect, setAnsweredCorrect] = useState<boolean | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // Discussion & friend challenge states
  const [newComment, setNewComment] = useState('');
  const [showChallengeFriend, setShowChallengeFriend] = useState(false);
  const [selectedFriendId, setSelectedFriendId] = useState(friends[0]?.id || '');
  const [challengeNote, setChallengeNote] = useState('');
  const [challengeSent, setChallengeSent] = useState(false);

  // Aggregate stats
  const [correctCount, setCorrectCount] = useState(0);
  const [totalXpEarned, setTotalXpEarned] = useState(0);

  const currentQ = questions[currentIndex];

  // Timer tick
  useEffect(() => {
    let interval: any;
    if (isTimerRunning && !isAnswered) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, isAnswered]);

  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';

  // 1. EMPTY STATE BUG FIX: If 0 questions available, NEVER show completion or 0/0 screen
  if (!questions || questions.length === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mx-auto flex items-center justify-center text-3xl">
            📭
          </div>
          <h2 className="text-xl font-bold text-white">
            Бұл тақырып бойынша сұрақтар әлі дайын емес.
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Жаңа сұрақтар қосылғаннан кейін жаттығуды бастай аласыз.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            {isAdmin && (
              <button
                onClick={() => {
                  onClose();
                  if ((window as any).__openAdminQuestionManager) {
                    (window as any).__openAdminQuestionManager();
                  }
                }}
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
              >
                [ Сұрақтар қосу ]
              </button>
            )}
            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm transition-all cursor-pointer"
            >
              Артқа қайту
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. SUCCESS FINISH SCREEN: Only shown if attempt.totalQuestions > 0
  if (!currentQ && questions.length > 0) {
    const accuracyPercent = Math.round((correctCount / questions.length) * 100);

    return (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 mx-auto flex items-center justify-center text-3xl mb-1">
            🎉
          </div>
          <h2 className="text-xl font-bold text-white">Тест сәтті аяқталды!</h2>
          <p className="text-sm text-slate-300">
            Сіз <strong>{questions.length}</strong> сұрақтың <strong>{correctCount}</strong>-не дұрыс жауап бердіңіз.
          </p>

          <div className="grid grid-cols-2 gap-3 py-1">
            <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-2xl">
              <span className="text-[11px] text-slate-400">Дәлдік көрсеткіші</span>
              <p className="text-lg font-black text-emerald-400">{accuracyPercent}%</p>
            </div>
            <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-2xl">
              <span className="text-[11px] text-slate-400">Жиналған ұпай</span>
              <p className="text-lg font-black text-amber-400">+{totalXpEarned} XP</p>
            </div>
          </div>

          <button
            onClick={() => {
              if (onFinish) onFinish({ total: questions.length, correct: correctCount, earnedXp: totalXpEarned });
              onClose();
            }}
            className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
          >
            Штабқа қайту
          </button>
        </div>
      </div>
    );
  }

  const difficultyMeta: Record<Difficulty, { label: string; color: string; badge: string }> = {
    easy: { label: 'Оңай', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30', badge: '🟢' },
    medium: { label: 'Орташа', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30', badge: '🟡' },
    hard: { label: 'Қиын', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30', badge: '🔴' },
    boss: { label: 'BOSS КҮНІ', color: 'text-purple-400 bg-purple-500/10 border-purple-500/30', badge: '👹' }
  };

  const currentDiff = difficultyMeta[currentQ.difficulty];

  const handleSubmit = () => {
    if (!selectedOption || isAnswered) return;

    const result = answerQuestion(currentQ.id, selectedOption, timerSeconds, currentQ);
    setIsAnswered(true);
    setAnsweredCorrect(result.isCorrect);
    if (result.isCorrect) {
      setCorrectCount((prev) => prev + 1);
      setTotalXpEarned((prev) => prev + result.xpGained);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setAnsweredCorrect(null);
      setTimerSeconds(0);
      setShowChallengeFriend(false);
      setChallengeSent(false);
    } else {
      if (onFinish) onFinish({ total: questions.length, correct: correctCount, earnedXp: totalXpEarned });
      onClose();
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addQuestionComment(currentQ.id, newComment);
    setNewComment('');
  };

  const handleSendToFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFriendId) return;
    sendQuestionToFriend(currentQ.id, selectedFriendId, challengeNote);
    setChallengeSent(true);
    setChallengeNote('');
    setTimeout(() => {
      setShowChallengeFriend(false);
      setChallengeSent(false);
    }, 1800);
  };

  // Format timer
  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 fade-in duration-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-4 bg-slate-900/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">{title}</span>
              <span className="text-slate-600">•</span>
              <span className="text-xs text-slate-400 font-medium">{currentQ.topic}</span>
            </div>
            <p className="text-xs text-slate-400">
              Сұрақ {currentIndex + 1} / {questions.length}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Difficulty badge */}
            <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1.5 ${currentDiff.color}`}>
              <span>{currentDiff.badge}</span>
              <span>{currentDiff.label}</span>
            </span>

            {/* Timer */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono font-semibold text-slate-300">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span>{formatTimer(timerSeconds)}</span>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress bar across current quiz */}
        <div className="w-full bg-slate-800 h-1">
          <div
            className="bg-amber-500 h-1 transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Notice if there are fewer questions than requested or special note */}
        {infoMessage && (
          <div className="mx-5 mt-4 p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center gap-2">
            <span className="text-base shrink-0">ℹ️</span>
            <span>{infoMessage}</span>
          </div>
        )}

        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto space-y-6">
          {/* Question Text */}
          <div className="space-y-3">
            {currentQ.sourceFileName && (
              <div className="flex items-center gap-1.5 text-xs text-amber-300 font-medium">
                <span>📚 Дереккөз:</span>
                <span className="underline">{currentQ.sourceFileName}</span>
                {currentQ.sourceTopic && <span className="text-slate-400">({currentQ.sourceTopic})</span>}
                {currentQ.needsReview && (
                  <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
                    ⚠️ Дұрыс жауапты тексеру қажет
                  </span>
                )}
              </div>
            )}

            <h3 className="text-base sm:text-lg font-bold text-white leading-relaxed">
              {currentQ.question}
            </h3>

            {/* Optional diagram / table */}
            {currentQ.diagram && (
              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 font-mono text-xs text-slate-200 whitespace-pre-line">
                {currentQ.diagram}
              </div>
            )}
          </div>

          {/* Answer Options */}
          <div className="space-y-2.5">
            {currentQ.options.map((opt) => {
              const isSelected = selectedOption === opt.id;
              const isCorrectAnswer = currentQ.correctAnswerId === opt.id;

              let cardStyle = 'bg-slate-800/60 border-slate-700/80 text-slate-200 hover:bg-slate-800 hover:border-slate-600';

              if (isAnswered) {
                if (isCorrectAnswer) {
                  cardStyle = 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 font-bold';
                } else if (isSelected && !isCorrectAnswer) {
                  cardStyle = 'bg-rose-500/20 border-rose-500/60 text-rose-200 line-through';
                } else {
                  cardStyle = 'bg-slate-800/30 border-slate-800 text-slate-400 opacity-60';
                }
              } else if (isSelected) {
                cardStyle = 'bg-amber-500/20 border-amber-500 text-amber-200 shadow-md shadow-amber-500/10 font-semibold';
              }

              return (
                <button
                  key={opt.id}
                  disabled={isAnswered}
                  onClick={() => setSelectedOption(opt.id)}
                  className={`w-full p-3.5 sm:p-4 rounded-2xl border text-left flex items-start gap-3.5 transition-all text-sm ${cardStyle}`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {opt.id}
                  </span>
                  <span className="leading-snug">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* Action / Submit / Next */}
          {!isAnswered ? (
            <div className="pt-2">
              <button
                disabled={!selectedOption}
                onClick={handleSubmit}
                className={`w-full py-3.5 rounded-xl font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2 ${
                  selectedOption
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed'
                }`}
              >
                <span>Жауапты тексеру</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Feedback Alert */}
              <div
                className={`p-4 rounded-2xl border flex items-start gap-3 ${
                  answeredCorrect
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}
              >
                <div className="text-2xl shrink-0">
                  {answeredCorrect ? '🎉' : '😭'}
                </div>
                <div>
                  <h4 className="font-bold text-sm">
                    {answeredCorrect
                      ? currentQ.difficulty === 'boss'
                        ? 'АҢЫЗДАЙ ЖЕҢІС! BOSS ТАС-ТАЛҚАН БОЛДЫ!'
                        : 'Дұрыс! Өте жақсы!'
                      : currentQ.difficulty === 'boss'
                      ? '👹 Бұл жерде оңай сұрақ күтпе!'
                      : 'Бұл сұрақ сені алдады 😭'}
                  </h4>
                  <p className="text-xs mt-1 leading-relaxed opacity-90">
                    {answeredCorrect
                      ? `Жарайсың! Сұрақ сәтті шешілді (+${currentQ.xpReward} XP берілді).`
                      : `Қате жауап бердіңіз. Бұл сұрақ «Менің қателерім» банкіне автоматты түрде сақталды.`}
                  </p>
                </div>
              </div>

              {/* Detailed Explanation */}
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-slate-200 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Түсіндірме мен дұрыс талдау</span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line text-slate-300">
                  {currentQ.explanation}
                </p>
              </div>

              {/* Quick Actions Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowChallengeFriend(!showChallengeFriend)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-sky-400 flex items-center gap-1.5 transition-colors"
                  >
                    <Send className="w-3 h-3" />
                    <span>Досыңа тапсырма жібер</span>
                  </button>

                  <button
                    onClick={() => {
                      alert('Сұрақ белгіленді. Сквад достарың бұл сұрақты талқылауда көреді.');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    <span>Түсінбедім</span>
                  </button>
                </div>

                <button
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-1.5 ml-auto"
                >
                  <span>{currentIndex + 1 < questions.length ? 'Келесі сұрақ' : 'Тестті аяқтау'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Challenge Friend Sub-Form */}
              {showChallengeFriend && (
                <form
                  onSubmit={handleSendToFriend}
                  className="p-3.5 rounded-2xl bg-sky-950/40 border border-sky-500/30 space-y-2.5 animate-in fade-in duration-150"
                >
                  <p className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4" />
                    <span>Осы сұрақты сквад досыңа бағыттау:</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={selectedFriendId}
                      onChange={(e) => setSelectedFriendId(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
                    >
                      {friends.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.avatar} {f.name} ({f.xp} XP)
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={challengeNote}
                      onChange={(e) => setChallengeNote(e.target.value)}
                      placeholder="Қосымша ескертпе (мысалы: 'Мынаны шығарып көрші 👇')"
                      className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={challengeSent}
                    className="w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{challengeSent ? 'Сұрақ жіберілді! ✅' : 'Досқа жіберу (+15 XP)'}</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Under Every Question: Discussion Section (💬 Талқылау) */}
          <div className="pt-4 border-t border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                <span>💬 Талқылау ({(currentQ.comments || []).length})</span>
              </h4>
              <span className="text-[11px] text-slate-500">Тек біздің сквад көре алады</span>
            </div>

            {/* Comments List */}
            <div className="space-y-2">
              {(currentQ.comments || []).length === 0 ? (
                <p className="text-xs text-slate-500 italic py-1">
                  Әзірге пікір жоқ. Алғашқы болып өз ойыңызды немесе сұрағыңызды қалдырыңыз!
                </p>
              ) : (
                (currentQ.comments || []).map((comm) => (
                  <div
                    key={comm.id}
                    className="p-3 rounded-xl bg-slate-800/50 border border-slate-800 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">{comm.authorAvatar}</span>
                        <span className="font-bold text-slate-200">{comm.authorName}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">{comm.timestamp}</span>
                    </div>
                    <p className="text-slate-300 pl-5 leading-relaxed">{comm.text}</p>
                  </div>
                ))
              )}
            </div>

            {/* Add Comment Input */}
            <form onSubmit={handleCommentSubmit} className="flex gap-2 pt-1">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Сұрақ бойынша пікір немесе сұрақ қалдырыңыз..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                disabled={!newComment.trim()}
                className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-amber-400 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
