import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  Heart,
  Zap,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  BookOpen,
  RotateCw,
  Trophy,
  Star,
  Check,
  HelpCircle,
  Flame,
  Award
} from 'lucide-react';
import { DjtLessonNode, DjtQuestion, DjtFlashcard } from '../../data/alinurDjtCourse/types';

interface AlinurDjtLessonPlayerProps {
  lesson: DjtLessonNode;
  userHearts: number;
  onLessonComplete: (lessonId: string, stars: number, xpGained: number) => void;
  onLoseHeart: () => void;
  onClose: () => void;
}

export const AlinurDjtLessonPlayer: React.FC<AlinurDjtLessonPlayerProps> = ({
  lesson,
  userHearts,
  onLessonComplete,
  onLoseHeart,
  onClose
}) => {
  // Stages: 'konspekt' -> 'questions' -> 'flashcards' -> 'completed'
  const [stage, setStage] = useState<'konspekt' | 'questions' | 'flashcards' | 'completed'>('konspekt');

  // Question state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isCurrentAnswerCorrect, setIsCurrentAnswerCorrect] = useState(false);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [xpEarnedTotal, setXpEarnedTotal] = useState(0);

  // Flashcards mini-review state
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<string[]>([]);

  const totalQuestions = lesson.questions.length;
  const currentQ: DjtQuestion | undefined = lesson.questions[currentQuestionIndex];

  // Calculate overall progress percentage
  let progressPct = 0;
  if (stage === 'konspekt') {
    progressPct = 10;
  } else if (stage === 'questions') {
    progressPct = 10 + Math.round(((currentQuestionIndex + (isAnswerChecked ? 1 : 0)) / Math.max(totalQuestions, 1)) * 60);
  } else if (stage === 'flashcards') {
    progressPct = 70 + Math.round(((currentCardIndex + 1) / Math.max(lesson.flashcards.length, 1)) * 25);
  } else if (stage === 'completed') {
    progressPct = 100;
  }

  // Handle checking the question answer
  const handleCheckAnswer = () => {
    if (selectedOption === null || !currentQ || isAnswerChecked) return;

    const isCorrect = selectedOption === currentQ.correct;
    setIsAnswerChecked(true);
    setIsCurrentAnswerCorrect(isCorrect);

    if (isCorrect) {
      setCorrectAnswersCount((prev) => prev + 1);
      setXpEarnedTotal((prev) => prev + 10);
    } else {
      onLoseHeart();
    }
  };

  // Handle moving to next question or stage
  const handleNextQuestion = () => {
    setIsAnswerChecked(false);
    setSelectedOption(null);

    if (currentQuestionIndex + 1 < totalQuestions) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // Questions finished! Move to flashcards or completion
      if (lesson.flashcards.length > 0) {
        setStage('flashcards');
      } else {
        finishLesson();
      }
    }
  };

  // Flip card
  const handleFlipCard = () => {
    setIsCardFlipped((prev) => !prev);
  };

  // Mark card as understood/next
  const handleNextCard = (known: boolean) => {
    const card = lesson.flashcards[currentCardIndex];
    if (known && card) {
      setMasteredCards((prev) => [...prev, card.id]);
      setXpEarnedTotal((prev) => prev + 5);
    }

    setIsCardFlipped(false);
    if (currentCardIndex + 1 < lesson.flashcards.length) {
      setCurrentCardIndex((prev) => prev + 1);
    } else {
      finishLesson();
    }
  };

  // Finish lesson
  const finishLesson = () => {
    setStage('completed');
    const finalXp = xpEarnedTotal + lesson.xpReward;
    setXpEarnedTotal(finalXp);

    // Calculate stars: 3 if 0-1 mistakes, 2 if 2 mistakes, 1 otherwise
    const mistakeCount = totalQuestions - correctAnswersCount;
    const stars = mistakeCount <= 0 ? 3 : mistakeCount === 1 ? 2 : 1;

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (_) {}

    onLessonComplete(lesson.id, stars, finalXp);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col justify-between overflow-y-auto">
      {/* Top Header / Progress Bar */}
      <header className="w-full max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-4 border-b border-slate-800 shrink-0">
        <button
          onClick={onClose}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          title="Шығу"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Progress bar */}
        <div className="flex-1 max-w-md bg-slate-800 h-3.5 rounded-full overflow-hidden p-0.5 border border-slate-700">
          <div
            className="bg-gradient-to-r from-amber-500 to-yellow-400 h-full rounded-full transition-all duration-300 shadow-sm shadow-amber-500/50"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Hearts and XP */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-bold">
            <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
            <span>{Math.max(userHearts, 0)}</span>
          </div>

          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
            <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>+{xpEarnedTotal}</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-6 flex flex-col justify-center">
        {/* STAGE 1: KONSPEKT (THEORY SUMMARY) */}
        {stage === 'konspekt' && (
          <div className="animate-in fade-in slide-in-from-bottom duration-300 space-y-6">
            <div className="text-center space-y-2">
              <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold border border-amber-500/20">
                №{lesson.unitNumber} Тақырып • Түйінді конспект
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{lesson.title}</h2>
              <p className="text-slate-400 text-sm">{lesson.shortDesc}</p>
            </div>

            {/* Summary card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xl">
              <div>
                <h4 className="text-amber-400 font-bold text-sm mb-2 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  <span>Қысқаша шолу</span>
                </h4>
                <p className="text-slate-300 text-sm leading-relaxed">{lesson.konspekt.summary}</p>
              </div>

              {/* Key points */}
              <div>
                <h4 className="text-amber-400 font-bold text-sm mb-2.5 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Басты фактілер (ҰБT)</span>
                </h4>
                <ul className="space-y-2">
                  {lesson.konspekt.keyPoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                      <div className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                        {idx + 1}
                      </div>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Dates & Events */}
              {lesson.konspekt.datesAndEvents.length > 0 && (
                <div className="bg-slate-800/60 rounded-2xl p-4 border border-slate-700/60">
                  <h4 className="text-xs font-extrabold text-amber-300 uppercase tracking-wider mb-2">
                    Маңызды даталар мен оқиғалар:
                  </h4>
                  <div className="space-y-1.5">
                    {lesson.konspekt.datesAndEvents.map((item, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1 border-b border-slate-700/40 pb-1.5 last:border-0 last:pb-0">
                        <span className="font-bold text-amber-400">{item.date}</span>
                        <span className="text-slate-300">{item.event}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Traps */}
              {lesson.konspekt.ubtTraps.length > 0 && (
                <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4">
                  <h4 className="text-xs font-bold text-rose-400 flex items-center gap-1.5 mb-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>ҰБТ-да жиі кездесетін қателер мен тұзақтар:</span>
                  </h4>
                  <ul className="space-y-1 text-xs text-rose-200">
                    {lesson.konspekt.ubtTraps.map((trap, idx) => (
                      <li key={idx}>• {trap}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <button
              onClick={() => setStage('questions')}
              className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-base flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-98 transition-all"
            >
              <span>Түсіндім, сұрақтарға көшу</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STAGE 2: DUOLINGO QUIZ QUESTIONS */}
        {stage === 'questions' && currentQ && (
          <div className="animate-in fade-in slide-in-from-bottom duration-300 space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Сұрақ {currentQuestionIndex + 1} / {totalQuestions}
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">{currentQ.q}</h3>
            </div>

            {/* Options list */}
            <div className="space-y-3">
              {currentQ.options.map((optText, optIdx) => {
                const isSelected = selectedOption === optIdx;
                let btnStyle = 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-200';

                if (isSelected) {
                  btnStyle = 'border-amber-500 bg-amber-500/10 text-white font-semibold ring-1 ring-amber-500';
                }

                if (isAnswerChecked) {
                  if (optIdx === currentQ.correct) {
                    btnStyle = 'border-emerald-500 bg-emerald-500/20 text-emerald-200 font-bold ring-2 ring-emerald-500';
                  } else if (isSelected && optIdx !== currentQ.correct) {
                    btnStyle = 'border-rose-500 bg-rose-500/20 text-rose-200 ring-2 ring-rose-500';
                  } else {
                    btnStyle = 'opacity-40 border-slate-800 bg-slate-900 text-slate-400';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    disabled={isAnswerChecked}
                    onClick={() => setSelectedOption(optIdx)}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${btnStyle}`}
                  >
                    <span className="text-sm sm:text-base leading-relaxed">{optText}</span>
                    <div className="w-6 h-6 rounded-full border border-slate-700 flex items-center justify-center shrink-0">
                      {isAnswerChecked && optIdx === currentQ.correct ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <span className="text-xs text-slate-500">{String.fromCharCode(65 + optIdx)}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Check Button (before check) */}
            {!isAnswerChecked && (
              <button
                disabled={selectedOption === null}
                onClick={handleCheckAnswer}
                className={`w-full py-4 rounded-2xl font-extrabold text-base flex items-center justify-center gap-2 transition-all ${
                  selectedOption !== null
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 active:scale-98 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                }`}
              >
                <span>Тексеру</span>
              </button>
            )}

            {/* Feedback Box (after check) */}
            {isAnswerChecked && (
              <div
                className={`p-5 rounded-2xl border transition-all ${
                  isCurrentAnswerCorrect
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2 font-extrabold text-base mb-1.5">
                  {isCurrentAnswerCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <span>Тамаша! Дұрыс жауап (+10 XP)</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-5 h-5 text-rose-400" />
                      <span>Қате! Дұрыс жауабы: {currentQ.options[currentQ.correct as number]}</span>
                    </>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-300 mb-4 leading-relaxed">
                  💡 <span className="font-semibold text-slate-200">Түсініктеме:</span> {currentQ.explanation}
                </p>

                <button
                  onClick={handleNextQuestion}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md ${
                    isCurrentAnswerCorrect
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                      : 'bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/20'
                  }`}
                >
                  <span>Жалғастыру</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* STAGE 3: FLASHCARDS MINI REVIEW */}
        {stage === 'flashcards' && lesson.flashcards.length > 0 && (
          <div className="animate-in fade-in slide-in-from-bottom duration-300 space-y-6">
            <div className="text-center space-y-1">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Флэш-карта {currentCardIndex + 1} / {lesson.flashcards.length}
              </span>
              <h3 className="text-xl font-extrabold text-white">Маңызды ұғымдарды бекіту</h3>
              <p className="text-xs text-slate-400">Картаны басып аударыңыз</p>
            </div>

            {/* 3D Flip Card Container */}
            {lesson.flashcards[currentCardIndex] && (
              <div
                onClick={handleFlipCard}
                className="w-full min-h-[220px] sm:min-h-[260px] bg-gradient-to-br from-slate-900 to-slate-950 border-2 border-amber-500/40 hover:border-amber-400 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer shadow-xl relative select-none transition-all active:scale-98"
              >
                <div className="absolute top-4 right-4 flex items-center gap-1 text-[11px] text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full">
                  <RotateCw className="w-3 h-3" />
                  <span>Аудару</span>
                </div>

                {!isCardFlipped ? (
                  <div className="space-y-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Сұрақ / Дата</span>
                    <h4 className="text-2xl sm:text-3xl font-extrabold text-amber-300">
                      {lesson.flashcards[currentCardIndex].front}
                    </h4>
                    {lesson.flashcards[currentCardIndex].mnemonicHint && (
                      <p className="text-xs text-slate-400 italic">
                        💡 Түсінік: {lesson.flashcards[currentCardIndex].mnemonicHint}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 animate-in fade-in duration-200">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Жауап / Мәні</span>
                    <p className="text-base sm:text-lg text-slate-100 font-medium leading-relaxed">
                      {lesson.flashcards[currentCardIndex].back}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Known / Review Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => handleNextCard(false)}
                className="flex-1 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 font-bold text-sm transition-all"
              >
                Қайталау қажет
              </button>

              <button
                onClick={() => handleNextCard(true)}
                className="flex-1 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Білдім (+5 XP)</span>
              </button>
            </div>
          </div>
        )}

        {/* STAGE 4: VICTORY / LESSON COMPLETED */}
        {stage === 'completed' && (
          <div className="animate-in zoom-in-95 duration-300 text-center space-y-6">
            <div className="w-20 h-20 rounded-3xl bg-amber-500/20 border-2 border-amber-500 flex items-center justify-center mx-auto shadow-2xl shadow-amber-500/30">
              <Trophy className="w-10 h-10 text-amber-400" />
            </div>

            <div>
              <h2 className="text-3xl font-extrabold text-white mb-2">Сабақ сәтті аяқталды!</h2>
              <p className="text-slate-400 text-sm">Сіз жаңа материалды меңгеріп, ҰБT-ға бір табан жақындадыңыз.</p>
            </div>

            {/* Stars row */}
            <div className="flex justify-center gap-3">
              {[1, 2, 3].map((starIdx) => (
                <div
                  key={starIdx}
                  className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center"
                >
                  <Star className="w-6 h-6 text-amber-400 fill-amber-400 animate-pulse" />
                </div>
              ))}
            </div>

            {/* Stats summary */}
            <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 text-center">
                <span className="text-xs text-slate-400">Жиналған XP</span>
                <p className="text-xl font-extrabold text-amber-400">+{xpEarnedTotal}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 text-center">
                <span className="text-xs text-slate-400">Дұрыс жауаптар</span>
                <p className="text-xl font-extrabold text-emerald-400">
                  {correctAnswersCount} / {totalQuestions}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-base shadow-xl shadow-amber-500/20 active:scale-98 transition-all"
            >
              Келесі деңгейге қайту
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
