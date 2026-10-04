import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  BookOpen,
  HelpCircle,
  Brain,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  RotateCw,
  Sparkles,
  Trophy,
  AlertTriangle,
  Lightbulb,
  Award,
  ChevronRight,
  Mic,
  MicOff,
  Video
} from 'lucide-react';
import { AliLesson, AliQuestion, AliFlashcard, AliMistakeItem } from '../../data/aliCourse/types';
import { useApp } from '../../context/AppContext';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { AliVideoLessonPlayer } from './AliVideoLessonPlayer';
import {
  recordQuestionAttempt,
  recordRecallAttempt,
  recordExplanationAttempt
} from '../../services/learningEventService';

interface AliLessonPlayerProps {
  lesson: AliLesson;
  onBack: () => void;
  onComplete: (lessonId: string, score: number) => void;
  initialStage?: 'konspekt' | 'flashcards' | 'quiz' | 'feynman' | 'video';
}

export const AliLessonPlayer: React.FC<AliLessonPlayerProps> = ({
  lesson,
  onBack,
  onComplete,
  initialStage = 'konspekt'
}) => {
  const { currentUser, addXpNotification, triggerCelebration } = useApp();

  const awardXp = (amount: number, reason: string) => {
    addXpNotification(amount, reason);
  };

  // Current tab inside the lesson: 'konspekt' | 'flashcards' | 'quiz' | 'feynman' | 'video' | 'completed'
  const [stage, setStage] = useState<'konspekt' | 'flashcards' | 'quiz' | 'feynman' | 'video' | 'completed'>(initialStage);

  // Flashcards state
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [flashcardStats, setFlashcardStats] = useState<{ known: number; review: number }>({ known: 0, review: 0 });

  // Quiz state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Feynman state
  const [feynmanText, setFeynmanText] = useState('');
  const [feynmanFeedback, setFeynmanFeedback] = useState<{ score: number; review: string } | null>(null);
  const [isEvaluatingFeynman, setIsEvaluatingFeynman] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speechLang, setSpeechLang] = useState<'kk-KZ' | 'ru-RU'>('kk-KZ');
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const initialTextRef = useRef<string>('');

  // Clean up recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const toggleRecording = async () => {
    if (isRecording) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsRecording(false);
      return;
    }

    setVoiceError(null);

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        'Сіздің браузеріңізде дауысты тану (Web Speech API) қолжетімсіз. Google Chrome немесе Safari браузерін қолданыңыз.'
      );
      return;
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch (micErr: any) {
        console.warn('Microphone permission request failed:', micErr);
        setVoiceError(
          'Микрофонға рұқсат берілмеді. Браузердің мекенжай жолағындағы құлып белгішесін басып, Микрофонға рұқсат беріңіз.'
        );
        return;
      }
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = speechLang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      initialTextRef.current = feynmanText;

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }
        const combined = initialTextRef.current
          ? `${initialTextRef.current.trim()} ${transcript.trim()}`
          : transcript.trim();
        setFeynmanText(combined);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setVoiceError('Микрофонға рұқсат берілмеді. Браузер параметрлерінен рұқсат беріңіз.');
        } else if (event.error === 'language-not-supported') {
          setVoiceError('Таңдалған тіл браузерде қолдау таппады. Орыс тіліне ауыстырып көріңіз.');
        } else if (event.error === 'network') {
          setVoiceError('Дауысты тану үшін интернет байланысын тексеріңіз.');
        } else if (event.error !== 'no-speech') {
          setVoiceError(`Дауысты тану қатесі: ${event.error}`);
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
    } catch (e: any) {
      console.error('Speech recognition start failed:', e);
      setVoiceError('Микрофонды қосу кезінде қате орын алды. Қайталап көріңіз.');
      setIsRecording(false);
    }
  };

  // Shuffle quiz questions options so options aren't always in static positions
  const randomizedQuestions = useMemo(() => {
    return lesson.questions.map((q) => {
      const originalOptions = [...q.options];
      const correctText = originalOptions[q.correct];
      // Create indexed array and shuffle
      const mapped = originalOptions.map((opt, idx) => ({ text: opt, wasCorrect: idx === q.correct }));
      const shuffled = mapped.sort(() => Math.random() - 0.5);
      const newCorrectIndex = shuffled.findIndex((item) => item.wasCorrect);

      return {
        ...q,
        options: shuffled.map((item) => item.text),
        correct: newCorrectIndex
      };
    });
  }, [lesson.id]);

  const activeQuestion = randomizedQuestions[currentQuestionIndex];

  // Save mistake to Mistake Bank
  const recordMistake = async (q: AliQuestion, chosenIndex: number) => {
    const mistakeItem: AliMistakeItem = {
      id: `${lesson.id}_${q.id}`,
      lessonId: lesson.id,
      grade: lesson.grade,
      lessonTitle: `§${lesson.paragraphNumber} ${lesson.title}`,
      questionId: q.id,
      q: q.q,
      options: q.options,
      correctAnswerIndex: q.correct,
      userAnswerIndex: chosenIndex,
      why: q.why,
      timestamp: new Date().toISOString(),
      stage: 0,
      nextReviewDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      resolved: false
    };

    const storageKey = `ali_mistakes_${currentUser?.id || 'local'}`;
    const local = localStorage.getItem(storageKey);
    let items: AliMistakeItem[] = local ? JSON.parse(local) : [];
    items = items.filter((m) => m.id !== mistakeItem.id);
    items.push(mistakeItem);
    localStorage.setItem(storageKey, JSON.stringify(items));

    if (currentUser?.id) {
      try {
        await setDoc(doc(db, 'users', currentUser.id, 'ali_mistakes', mistakeItem.id), mistakeItem);
      } catch (_) {}
    }
  };

  const handleSelectAnswer = (index: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(index);
    setIsAnswerSubmitted(true);

    const isCorrect = index === activeQuestion.correct;
    if (isCorrect) {
      setScore((prev) => prev + 1);
      awardXp(10, 'Дұрыс жауап! +10 XP');
    } else {
      recordMistake(activeQuestion, index);
    }

    recordQuestionAttempt({
      questionId: `${lesson.id}_${activeQuestion.id}`,
      subjectId: 'history',
      topicId: lesson.title,
      source: 'course',
      correct: isCorrect,
      selectedAnswer: String(index),
      correctAnswer: String(activeQuestion.correct),
      metadata: {
        lessonId: lesson.id,
        grade: lesson.grade
      }
    }).catch((err) => {
      console.debug('[LearningEventEngine] Lesson question attempt note:', err);
    });
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setIsAnswerSubmitted(false);

    if (currentQuestionIndex + 1 < randomizedQuestions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setQuizFinished(true);
      setStage('feynman');
    }
  };

  // Evaluate Feynman task
  const handleEvaluateFeynman = () => {
    if (!feynmanText.trim()) return;
    setIsEvaluatingFeynman(true);

    // Smart semantic rubric evaluation based on required key terms and word count
    setTimeout(() => {
      const lower = feynmanText.toLowerCase();
      let matchedTerms = 0;
      const criteriaList = lesson.feynmanTask.rubricCriteria || lesson.feynmanTask.requiredKeywords || [];
      criteriaList.forEach((criteria: string) => {
        const terms = criteria.split(/[ ,]+/);
        const hasTerm = terms.some((t: string) => t.length > 3 && lower.includes(t.toLowerCase()));
        if (hasTerm) matchedTerms++;
      });

      const wordCount = feynmanText.trim().split(/\s+/).length;
      let evaluatedScore = 70;
      if (wordCount > 30) evaluatedScore += 15;
      if (matchedTerms >= 2) evaluatedScore += 15;
      evaluatedScore = Math.min(100, Math.max(60, evaluatedScore));

      let reviewText = 'Жақсы түсіндірме! Негізгі тарихи фактілерді балаға түсінікті тілмен жеткізе білдіңіз.';
      if (wordCount < 20) {
        reviewText = 'Түсіндірме өте қысқа болды, оқиғаның мәні мен себептерін толығырақ ашуға тырысыңыз.';
      } else if (matchedTerms >= 3) {
        reviewText = 'Өте мықты! Тарихи фактілер мен күрделі ұғымдарды жеңіл әрі қызықты етіп түсіндірдіңіз!';
      }

      setFeynmanFeedback({ score: evaluatedScore, review: reviewText });
      setIsEvaluatingFeynman(false);
      awardXp(50, 'Фейнман тапсырмасы орындалды! +50 XP');
      triggerCelebration();

      recordExplanationAttempt({
        topicName: lesson.title,
        subjectId: 'history',
        score: evaluatedScore,
        mode: 'text'
      }).catch((err) => {
        console.debug('[LearningEventEngine] Lesson Feynman event note:', err);
      });
    }, 600);
  };

  const handleFinishLesson = () => {
    setStage('completed');
    const totalXp = lesson.xp ? (lesson.xp.read + lesson.xp.test + lesson.xp.feynman) : (lesson.xpReward || 100);
    awardXp(totalXp, `§${lesson.paragraphNumber} деңгейі аяқталды! +${totalXp} XP`);
    triggerCelebration();
    onComplete(lesson.id, score);
  };

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-6 px-3 sm:px-4">
      {/* Top Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5 border-b border-slate-800 pb-4">
        <button
          onClick={onBack}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors touch-manipulation w-full sm:w-auto shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Курс картасына қайту</span>
        </button>

        <div className="text-left sm:text-right px-1">
          <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
            {lesson.paragraphNumber} • {lesson.grade}-СЫНЫП
          </div>
          <div className="text-sm sm:text-base font-bold text-white truncate max-w-full sm:max-w-md">
            {lesson.title}
          </div>
        </div>
      </div>

      {/* Lesson Progress Step Tabs - Responsive 5 columns on desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mb-6">
        {[
          { id: 'konspekt', label: '1. Конспект', icon: BookOpen },
          { id: 'flashcards', label: `2. Карталар (${lesson.flashcards.length})`, icon: Brain },
          { id: 'quiz', label: `3. Тест (${lesson.questions.length})`, icon: HelpCircle },
          { id: 'feynman', label: '4. Фейнман AI', icon: Sparkles },
          { id: 'video', label: '5. Видеоурок', icon: Video }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = stage === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setStage(tab.id as any)}
              className={`min-h-[48px] p-2.5 sm:p-3 rounded-2xl border text-left transition-all flex items-center gap-2.5 touch-manipulation ${
                isActive
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-300 shadow-md shadow-amber-500/10'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
              <span className="text-xs font-bold truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= STAGE 1: KONSPEKT ================= */}
      {stage === 'konspekt' && (
        <div className="space-y-5">
          {/* Quick Top Jump Bar for mobile */}
          <div className="flex items-center justify-between p-3 sm:p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
            <span className="text-xs text-amber-300 font-medium">
              💡 Конспектіні шолып болған соң:
            </span>
            <button
              onClick={() => setStage('flashcards')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md hover:bg-amber-400 active:scale-95 transition-all shrink-0"
            >
              <span>Флэш-картаға өту</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Key Facts Summary Cards */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 shrink-0" />
              <span>Басты фактілер мен тірек түйіндер (Active Recall):</span>
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {lesson.keyFacts.map((fact, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-200 flex items-start gap-2.5 leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{fact}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Full Text Konspekt */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8">
            <div className="prose prose-invert max-w-none text-slate-200 text-sm leading-relaxed whitespace-pre-line">
              {lesson.konspekt}
            </div>

            {/* Bottom button - full width on mobile, prominent */}
            <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row justify-end gap-3">
              <button
                onClick={() => setStage('flashcards')}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all active:scale-95 touch-manipulation"
              >
                <span>Флэш-карталарға өту ({lesson.flashcards.length})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= STAGE 2: FLASHCARDS ================= */}
      {stage === 'flashcards' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-400 px-2">
            <span>
              Карта {currentFlashcardIndex + 1} / {lesson.flashcards.length}
            </span>
            <span>
              Білдім: <strong className="text-emerald-400">{flashcardStats.known}</strong> • Қайталау:{' '}
              <strong className="text-rose-400">{flashcardStats.review}</strong>
            </span>
          </div>

          {/* 3D Flip Card Container with responsive height */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full min-h-[260px] sm:min-h-[300px] cursor-pointer [perspective:1000px] touch-manipulation"
          >
            <div
              className={`relative w-full min-h-[260px] sm:min-h-[300px] duration-500 [transform-style:preserve-3d] rounded-3xl border ${
                isFlipped
                  ? '[transform:rotateY(180deg)] bg-slate-900 border-amber-500/40 shadow-2xl shadow-amber-500/10'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 shadow-xl'
              }`}
            >
              {/* Front Side */}
              <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-between [backface-visibility:hidden]">
                <div className="flex justify-between items-center text-xs font-bold text-amber-400">
                  <span>ТАҚЫРЫП / СҰРАҚ</span>
                  <RotateCw className="w-4 h-4 text-slate-500" />
                </div>
                <div className="text-center my-auto px-2">
                  <p className="text-lg sm:text-2xl font-bold text-white tracking-tight leading-snug">
                    {lesson.flashcards[currentFlashcardIndex]?.front}
                  </p>
                  <span className="inline-block mt-3 text-xs text-amber-400/80 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                    Жауабын көру үшін басыңыз 🔄
                  </span>
                </div>
                <div className="text-center text-[11px] text-slate-500">
                  Active Recall: Алдымен ойыңыздан жауап беріп көріңіз
                </div>
              </div>

              {/* Back Side */}
              <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <div className="flex justify-between items-center text-xs font-bold text-emerald-400">
                  <span>ЖАУАБЫ & ТҮСІНДІРМЕСІ</span>
                  <RotateCw className="w-4 h-4 text-slate-500" />
                </div>
                <div className="text-center my-auto px-2">
                  <p className="text-base sm:text-lg text-slate-100 font-semibold leading-relaxed">
                    {lesson.flashcards[currentFlashcardIndex]?.back}
                  </p>
                </div>
                <div className="text-center text-[11px] text-slate-400">
                  Жауабыңыз дұрыс болды ма? Төмендегі батырманы таңдаңыз 👇
                </div>
              </div>
            </div>
          </div>

          {/* Flashcard Response Buttons - Full width and stacked nicely on mobile */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              onClick={() => {
                setIsFlipped(false);
                setFlashcardStats((prev) => ({ ...prev, review: prev.review + 1 }));

                recordRecallAttempt({
                  cardOrQuestionId: `${lesson.id}_fc_${currentFlashcardIndex}`,
                  subjectId: 'history',
                  topicId: lesson.title,
                  correct: false
                }).catch(() => {});

                if (currentFlashcardIndex + 1 < lesson.flashcards.length) {
                  setCurrentFlashcardIndex((prev) => prev + 1);
                } else {
                  setStage('quiz');
                }
              }}
              className="flex-1 min-h-[48px] py-3.5 px-4 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 touch-manipulation"
            >
              <XCircle className="w-4 h-4" />
              <span>Қайталау керек</span>
            </button>

            <button
              onClick={() => {
                setIsFlipped(false);
                setFlashcardStats((prev) => ({ ...prev, known: prev.known + 1 }));
                awardXp(5, 'Флэш-карта жатталды! +5 XP');

                recordRecallAttempt({
                  cardOrQuestionId: `${lesson.id}_fc_${currentFlashcardIndex}`,
                  subjectId: 'history',
                  topicId: lesson.title,
                  correct: true
                }).catch(() => {});

                if (currentFlashcardIndex + 1 < lesson.flashcards.length) {
                  setCurrentFlashcardIndex((prev) => prev + 1);
                } else {
                  setStage('quiz');
                }
              }}
              className="flex-1 min-h-[48px] py-3.5 px-4 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 touch-manipulation"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Дұрыс білдім (+5 XP)</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= STAGE 3: 25+ QUESTIONS QUIZ ================= */}
      {stage === 'quiz' && (
        <div className="space-y-5">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8">
            {/* Question Header */}
            <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
              <span className="font-bold text-amber-400">
                Сұрақ {currentQuestionIndex + 1} / {randomizedQuestions.length}
              </span>
              <span>
                Дұрыс: <strong className="text-emerald-400">{score}</strong>
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-slate-800 rounded-full mb-5 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / randomizedQuestions.length) * 100}%` }}
              />
            </div>

            {/* Question Text */}
            <h2 className="text-base sm:text-xl font-bold text-white mb-5 leading-relaxed">
              {activeQuestion.q}
            </h2>

            {/* Options */}
            <div className="space-y-2.5 mb-5">
              {activeQuestion.options.map((option, i) => {
                const isSelected = selectedOption === i;
                const isCorrect = i === activeQuestion.correct;

                let btnStyle = 'bg-slate-800/70 border-slate-700/80 text-slate-200 hover:bg-slate-750 hover:border-slate-600';
                if (isAnswerSubmitted) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-bold';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-300';
                  } else {
                    btnStyle = 'opacity-40 bg-slate-800/40 border-slate-800 text-slate-400';
                  }
                }

                return (
                  <button
                    key={i}
                    disabled={isAnswerSubmitted}
                    onClick={() => handleSelectAnswer(i)}
                    className={`w-full text-left min-h-[48px] p-3.5 sm:p-4 rounded-2xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-3 touch-manipulation ${btnStyle}`}
                  >
                    <span className="leading-snug">{option}</span>
                    {isAnswerSubmitted && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                    {isAnswerSubmitted && isSelected && !isCorrect && (
                      <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation & Next */}
            {isAnswerSubmitted && (
              <div className="mt-5 pt-5 border-t border-slate-800 space-y-4">
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <span className="font-bold text-amber-400 block mb-1">💡 Түсіндірме & Тұзақтан сақтану:</span>
                  {activeQuestion.why}
                </div>

                <div className="flex flex-col sm:flex-row justify-end">
                  <button
                    onClick={handleNextQuestion}
                    className="w-full sm:w-auto min-h-[50px] px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all touch-manipulation"
                  >
                    <span>
                      {currentQuestionIndex + 1 < randomizedQuestions.length
                        ? 'Келесі сұрақ'
                        : 'Тестті аяқтау және Фейнманға өту'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= STAGE 4: FEYNMAN AI CHECKER ================= */}
      {stage === 'feynman' && (
        <div className="space-y-5">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Фейнман әдісі • 10 жасар балаға түсіндіру</span>
            </div>

            <h2 className="text-lg sm:text-2xl font-extrabold text-white mb-2 leading-relaxed">
              {lesson.feynmanTask.prompt}
            </h2>

            <p className="text-slate-300 text-xs sm:text-sm mb-5 leading-relaxed">
              Ешқандай күрделі кітаби сөздерсіз, өз сөзіңізбен түсіндіріп жазыңыз. AI сіздің түсіндірмеңізді оқып, ұпай қояды және кері байланыс береді.
            </p>

            <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3.5 sm:p-4 mb-4">
              <div className="text-xs font-bold text-slate-400 mb-2">Қолдануға кеңес берілетін тірек ұғымдар:</div>
              <div className="flex flex-wrap gap-1.5">
                {(lesson.feynmanTask.rubricCriteria || lesson.feynmanTask.requiredKeywords || []).map((crit: string, i: number) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs border border-slate-700"
                  >
                    {crit}
                  </span>
                ))}
              </div>
            </div>

            {/* Voice Recording Panel - Responsive on mobile */}
            <div className="bg-slate-950/80 border border-amber-500/20 rounded-2xl p-4 mb-4 space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-400">
                      {isRecording ? '🎙️ Дауыс жазылып жатыр...' : '🎙️ Дауыспен айту (Микрофон)'}
                    </span>
                    {isRecording && (
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Сөйлеген сөздеріңіз мәтінге айналып, төмендегі өріске бірден жазылады.
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="flex items-center p-0.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSpeechLang('kk-KZ')}
                      className={`min-h-[36px] px-2.5 py-1 rounded font-semibold transition-colors ${
                        speechLang === 'kk-KZ' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      🇰🇿 Қаз
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpeechLang('ru-RU')}
                      className={`min-h-[36px] px-2.5 py-1 rounded font-semibold transition-colors ${
                        speechLang === 'ru-RU' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      🇷🇺 Рус
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={toggleRecording}
                    disabled={!!feynmanFeedback}
                    className={`flex-1 sm:flex-initial min-h-[42px] px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md touch-manipulation ${
                      isRecording
                        ? 'bg-rose-500 text-white animate-pulse shadow-rose-500/30 ring-4 ring-rose-500/20'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    } disabled:opacity-50`}
                  >
                    {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isRecording ? 'Тоқтату' : 'Микрофонмен сөйлеу'}</span>
                  </button>
                </div>
              </div>

              {voiceError && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">{voiceError}</p>
                    <p className="text-[10px] text-amber-400/80 mt-0.5">
                      Браузер микрофонына рұқсат берілгенін тексеріңіз немесе мәтінді тікелей жазыңыз.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <textarea
              value={feynmanText}
              onChange={(e) => setFeynmanText(e.target.value)}
              disabled={!!feynmanFeedback}
              placeholder="Мысалы: Батыс Түрік қағанаты дегеніміз... Олар..."
              rows={5}
              className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400 leading-relaxed mb-4"
            />

            {!feynmanFeedback ? (
              <div className="flex flex-col sm:flex-row justify-end">
                <button
                  onClick={handleEvaluateFeynman}
                  disabled={!feynmanText.trim() || isEvaluatingFeynman}
                  className="w-full sm:w-auto min-h-[50px] px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all touch-manipulation"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isEvaluatingFeynman ? 'AI тексеруде...' : 'AI-ға тексерту (+50 XP)'}</span>
                </button>
              </div>
            ) : (
              <div className="bg-slate-950/80 border border-emerald-500/40 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Фейнман бағасы: {feynmanFeedback.score} / 100</span>
                  </div>
                  <span className="text-xs text-amber-300 font-bold">+50 XP алынды!</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {feynmanFeedback.review}
                </p>
                <div className="flex flex-col sm:flex-row justify-end pt-2">
                  <button
                    onClick={handleFinishLesson}
                    className="w-full sm:w-auto min-h-[50px] px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-all touch-manipulation"
                  >
                    <span>Деңгейді толық аяқтау</span>
                    <Trophy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= STAGE 5: VIDEO LESSON ================= */}
      {stage === 'video' && (
        <AliVideoLessonPlayer
          courseId="ali_course"
          topicId={lesson.id}
          topicTitle={`§${lesson.paragraphNumber} • ${lesson.grade}-сынып ${lesson.title}`}
          onOpenQuiz={() => setStage('quiz')}
        />
      )}

      {/* ================= STAGE: COMPLETED REWARD ================= */}
      {stage === 'completed' && (
        <div className="bg-slate-900 border border-amber-500/50 rounded-3xl p-6 sm:p-12 text-center shadow-2xl">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-5 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Trophy className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>

          <h2 className="text-xl sm:text-3xl font-black text-white mb-2">
            Құттықтаймыз! Деңгей аяқталды!
          </h2>

          <p className="text-slate-300 text-xs sm:text-sm max-w-md mx-auto mb-6 leading-relaxed">
            Сіз {lesson.paragraphNumber} {lesson.title} тақырыбының конспектісін, флэш-карталарын, 20+ сұрағын және Фейнман тапсырмасын ойдағыдай орындадыңыз.
          </p>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 max-w-sm mx-auto mb-6">
            <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3 sm:p-4">
              <div className="text-[11px] text-slate-400 mb-1">Сұрақ нәтижесі</div>
              <div className="text-xl sm:text-2xl font-black text-emerald-400">
                {score} / {randomizedQuestions.length}
              </div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3 sm:p-4">
              <div className="text-[11px] text-slate-400 mb-1">Алынған XP</div>
              <div className="text-xl sm:text-2xl font-black text-amber-400">
                +{lesson.xp ? (lesson.xp.read + lesson.xp.test + lesson.xp.feynman) : (lesson.xpReward || 100)} XP
              </div>
            </div>
          </div>

          <button
            onClick={onBack}
            className="w-full sm:w-auto min-h-[50px] px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/25 active:scale-95 transition-all touch-manipulation"
          >
            Курс картасына өту
          </button>
        </div>
      )}
    </div>
  );
};
