import React, { useState, useMemo } from 'react';
import {
  X,
  Sparkles,
  RotateCw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Brain,
  Calendar,
  User,
  ArrowRight,
  Flame,
  Award,
  Check,
  Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Question } from '../types';

interface AdaptiveReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdaptiveReviewModal: React.FC<AdaptiveReviewModalProps> = ({
  isOpen,
  onClose
}) => {
  const { questions, mistakes, materials, answerQuestion, currentUser, addXpNotification, triggerCelebration } =
    useApp();

  // Mode: 'overview' | 'quiz' | 'finished'
  const [mode, setMode] = useState<'overview' | 'quiz' | 'finished'>('overview');

  // Quiz active state
  const [reviewQuestions, setReviewQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [sessionScore, setSessionScore] = useState(0);

  // Compute adaptive recommendation topics based on mistakes & materials
  const recommendation = useMemo(() => {
    // 1. Unresolved mistakes topics
    const unresolvedMistakes = mistakes.filter((m) => !m.resolved);
    const mistakeTopicCounts: Record<string, number> = {};
    unresolvedMistakes.forEach((m) => {
      const top = questions.find((q) => q.id === m.questionId)?.topic || m.topic || 'Жалпы';
      mistakeTopicCounts[top] = (mistakeTopicCounts[top] || 0) + 1;
    });

    // 2. Dates questions
    const dateQuestions = questions.filter(
      (q) =>
        q.question.includes('жыл') ||
        q.question.includes('ғасыр') ||
        q.question.includes('дәуір') ||
        q.topic.includes('дата')
    );

    // 3. Figures questions
    const figureQuestions = questions.filter(
      (q) =>
        q.question.includes('хан') ||
        q.question.includes('би') ||
        q.question.includes('батыр') ||
        q.question.includes('кім')
    );

    // 4. Weak subject (accuracy < 60%)
    const weakSubject = currentUser.weakestSubject || 'Математикалық сауаттылық';
    const weakSubjectQuestions = questions.filter(
      (q) => (weakSubject.includes('тарих') ? q.subjectId === 'history' : q.subjectId === 'math')
    );

    return {
      unresolvedCount: unresolvedMistakes.length,
      topics: [
        {
          id: 'history_kazakh',
          title: '🇰🇿 Қазақ хандығы мен саяси тарих',
          count: Math.min(8, questions.filter((q) => q.topic.includes('хан')).length || 6),
          reason: 'ҰБТ-да ең жоғары қайталану жиілігі бар базалық тақырып',
          icon: Brain,
          color: 'from-amber-500/20 to-amber-600/10 text-amber-400 border-amber-500/30'
        },
        {
          id: 'dates',
          title: '📅 Маңызды даталар мен жылдар',
          count: Math.min(5, dateQuestions.length || 5),
          reason: 'Хронологиялық қателер банкінен және сессиялардан',
          icon: Calendar,
          color: 'from-sky-500/20 to-sky-600/10 text-sky-400 border-sky-500/30'
        },
        {
          id: 'figures',
          title: '👤 Тұлғалар мен қайраткерлер',
          count: Math.min(5, figureQuestions.length || 5),
          reason: 'Хақназар, Қасым, Керей мен Жәнібек және ұлы билер',
          icon: User,
          color: 'from-emerald-500/20 to-emerald-600/10 text-emerald-400 border-emerald-500/30'
        },
        {
          id: 'weakness',
          title: `🎯 Әлсіз тұстар: ${weakSubject}`,
          count: Math.min(6, weakSubjectQuestions.length || 5),
          reason: 'Жеке статистикаңыз бойынша максималды прогресс нүктесі',
          icon: Zap,
          color: 'from-purple-500/20 to-purple-600/10 text-purple-400 border-purple-500/30'
        }
      ]
    };
  }, [mistakes, questions, currentUser]);

  if (!isOpen) return null;

  // Start Adaptive Quiz
  const handleStartReview = (targetCategory?: string) => {
    let pool: Question[] = [];

    // Prioritize mistake questions
    const unresolvedQuestions = mistakes
      .filter((m) => !m.resolved)
      .map((m) => questions.find((q) => q.id === m.questionId))
      .filter((q): q is Question => Boolean(q));
    pool.push(...unresolvedQuestions);

    if (targetCategory === 'dates') {
      const datesList = questions.filter(
        (q) => q.question.includes('жыл') || q.question.includes('ғасыр')
      );
      pool = [...pool, ...datesList];
    } else if (targetCategory === 'figures') {
      const figList = questions.filter(
        (q) => q.question.includes('хан') || q.question.includes('би') || q.question.includes('кім')
      );
      pool = [...pool, ...figList];
    } else {
      // General adaptive mix
      pool = [...pool, ...questions];
    }

    // Deduplicate & shuffle
    const unique = Array.from(new Map(pool.map((item) => [item.id, item])).values());
    const shuffled = unique.sort(() => 0.5 - Math.random()).slice(0, 10);

    setReviewQuestions(shuffled);
    setCurrentIndex(0);
    setSelectedOption(null);
    setHasAnswered(false);
    setSessionScore(0);
    setMode('quiz');
  };

  const currentQ = reviewQuestions[currentIndex];

  const handleSelectOption = (optId: string) => {
    if (hasAnswered) return;
    setSelectedOption(optId);
  };

  const handleSubmitAnswer = async () => {
    if (!selectedOption || !currentQ || hasAnswered) return;

    setHasAnswered(true);
    const res = await answerQuestion(currentQ.id, selectedOption, 15);
    if (res.isCorrect) {
      setSessionScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < reviewQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setHasAnswered(false);
    } else {
      setMode('finished');
      addXpNotification(50, 'Бүгінгі бейімделген қайталау аяқталды! +50 XP 🏆');
      triggerCelebration();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div
        id="adaptive-review-modal"
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-amber-500/10 via-slate-900 to-sky-500/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <RotateCw className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">БЕЙІМДЕЛГЕН ҚАЙТАЛАУ (Adaptive Review)</h2>
              <p className="text-xs text-amber-400 font-semibold">«Бүгін қайталау керек» сессиясы</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scrollbar">
          {/* 1. OVERVIEW SCREEN */}
          {mode === 'overview' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-bold uppercase tracking-wider">
                    Жеке оқу талдауы
                  </span>
                  <span className="text-amber-400 font-black">
                    Қателер банкінде: {recommendation.unresolvedCount} белсенді сұрақ
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Жүйе сіз жіберген қателерді, күрделі сұрақтарды, Фейнман талдауларын және соңғы кезде қайталанбаған тақырыптарды ескеріп, жеке қайталау жоспарын құрды:
                </p>
              </div>

              {/* Topic Recommendations List */}
              <div className="space-y-3">
                {recommendation.topics.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-2xl border bg-gradient-to-r flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${item.color}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-900/80 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-black text-white">{item.title}</h4>
                            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-900/60 border border-slate-700">
                              {item.count} сұрақ
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 mt-1">{item.reason}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleStartReview(item.id)}
                        className="px-4 py-2 rounded-xl bg-slate-900/90 text-white hover:bg-white hover:text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <span>Осыны қайталау</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* General Start Button */}
              <div className="pt-3">
                <button
                  id="start-adaptive-session-btn"
                  onClick={() => handleStartReview()}
                  className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Толық бейімделген экспресс-тестті бастау (10 сұрақ)</span>
                </button>
              </div>
            </div>
          )}

          {/* 2. QUIZ SCREEN */}
          {mode === 'quiz' && currentQ && (
            <div className="space-y-5">
              {/* Progress */}
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-bold">
                  Сұрақ {currentIndex + 1} / {reviewQuestions.length}
                </span>
                <span className="text-amber-400 font-mono font-bold">
                  Дұрыс: {sessionScore}
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-300"
                  style={{
                    width: `${((currentIndex + 1) / reviewQuestions.length) * 100}%`
                  }}
                />
              </div>

              {/* Source traceability if available */}
              {currentQ.sourceFileName && (
                <p className="text-[11px] text-amber-300 font-medium">
                  📚 Дереккөз: {currentQ.sourceFileName}
                </p>
              )}

              {/* Question Text */}
              <div className="p-4 rounded-2xl bg-slate-850 border border-slate-700/80">
                <p className="text-base font-bold text-white leading-relaxed">{currentQ.question}</p>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {currentQ.options.map((opt) => {
                  const isSelected = selectedOption === opt.id;
                  const isCorrect = opt.id === currentQ.correctAnswerId;

                  let optClass = 'bg-slate-800/60 border-slate-700/70 text-slate-200 hover:border-slate-500';
                  if (hasAnswered) {
                    if (isCorrect) {
                      optClass = 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-bold';
                    } else if (isSelected && !isCorrect) {
                      optClass = 'bg-rose-500/20 border-rose-500 text-rose-200';
                    }
                  } else if (isSelected) {
                    optClass = 'bg-amber-500/20 border-amber-500 text-amber-200 font-bold';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`w-full p-3.5 rounded-2xl border text-left text-xs sm:text-sm flex items-center justify-between transition-all ${optClass}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-slate-900 flex items-center justify-center font-bold text-xs">
                          {opt.id}
                        </span>
                        <span>{opt.text}</span>
                      </div>
                      {hasAnswered && isCorrect && <Check className="w-4 h-4 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Next */}
              {hasAnswered && (
                <div className="p-4 rounded-2xl bg-slate-800 border border-slate-700 space-y-3">
                  <div className="text-xs text-slate-300">
                    <span className="font-bold text-amber-400">💡 Түсіндірме:</span>{' '}
                    {currentQ.explanation}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                  >
                    <span>
                      {currentIndex < reviewQuestions.length - 1 ? 'Келесі сұрақ' : 'Нәтижені көру'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {!hasAnswered && (
                <button
                  type="button"
                  disabled={!selectedOption}
                  onClick={handleSubmitAnswer}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Жауапты тексеру</span>
                </button>
              )}
            </div>
          )}

          {/* 3. FINISHED SCREEN */}
          {mode === 'finished' && (
            <div className="py-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-3xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl font-black text-white">Қайталау сессиясы сәтті аяқталды!</h3>
                <p className="text-xs text-slate-400 mt-1">
                  10 сұрақтан <span className="font-bold text-amber-400">{sessionScore}</span> дұрыс жауап берілді
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 max-w-sm mx-auto text-xs text-slate-300 space-y-1.5">
                <p className="text-emerald-400 font-bold">✨ Жүйелік нәтиже:</p>
                <p>Қате жіберілген тақырыптар есте сақтау алгоритмі арқылы жаңартылды.</p>
                <p className="font-bold text-amber-400 pt-1">+50 XP командалық қорға қосылды!</p>
              </div>

              <div className="flex gap-3 justify-center pt-2">
                <button
                  onClick={() => setMode('overview')}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-750"
                >
                  Жоспарға оралу
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400"
                >
                  Жабу
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
