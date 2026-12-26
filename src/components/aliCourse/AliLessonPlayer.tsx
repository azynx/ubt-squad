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
import { LETTERS, QzOption } from '../../design/quiz/QuizKit';
import { AnimatePresence, Burst, CountUp, FloatUp, MotionRoot, item, list, m, spring } from '../../design/motion/Motion';
import { apiFetch } from '../../lib/apiFetch';
import './ali.css';
import {
  recordQuestionAttempt,
  recordRecallAttempt,
  recordExplanationAttempt
} from '../../services/learningEventService';

/** The konspekt text marks key words with **…**; show them bold instead of raw asterisks. */
const renderBold = (text: string) =>
  (text || '').split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? <strong key={i} className="text-white">{part.slice(2, -2)}</strong> : part,
  );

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
  const [feynmanFeedback, setFeynmanFeedback] = useState<{ score: number; review: string; source: 'ai' | 'quick'; missing?: string; advice?: string; question?: string } | null>(null);
  const [isEvaluatingFeynman, setIsEvaluatingFeynman] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speechLang, setSpeechLang] = useState<'kk-KZ' | 'ru-RU'>('kk-KZ');
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const initialTextRef = useRef<string>('');

  // A lesson opens at its top, not where the course map was scrolled; same for each new stage.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [stage]);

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

  // Evaluate Feynman task: the real AI review first; if it is unavailable, an
  // honest quick check of key terms and length (labelled as such, not as AI).
  const handleEvaluateFeynman = async () => {
    if (!feynmanText.trim()) return;
    setIsEvaluatingFeynman(true);

    try {
      const res = await apiFetch('/api/ai/evaluate-feynman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: lesson.title, materialSnippet: lesson.konspekt || '', userExplanation: feynmanText.trim() }),
      });
      const data = await res.json();
      if (res.ok && typeof data?.score === 'number') {
        setFeynmanFeedback({ score: data.score, review: data.strengths, missing: data.missingConcepts, advice: data.reviewAdvice, question: data.suggestedSection, source: 'ai' });
        setIsEvaluatingFeynman(false);
        awardXp(50, 'Фейнман тапсырмасы орындалды! +50 XP');
        triggerCelebration();
        return;
      }
    } catch {
      /* fall through to the quick check */
    }

    {
      const lower = feynmanText.toLowerCase();
      let matchedTerms = 0;
      const criteriaList = lesson.feynmanTask.rubricCriteria || lesson.feynmanTask.requiredKeywords || [];
      criteriaList.forEach((criteria: string) => {
        const terms = criteria.split(/[ ,]+/);
        const hasTerm = terms.some((t: string) => t.length > 3 && lower.includes(t.toLowerCase()));
        if (hasTerm) matchedTerms++;
      });

      const wordCount = feynmanText.trim().split(/\s+/).length;
      // Quick check: length and key terms only, scored from zero (no free points).
      const termShare = criteriaList.length ? matchedTerms / criteriaList.length : 0;
      const evaluatedScore = Math.round(Math.min(100, Math.min(wordCount, 60) / 60 * 40 + termShare * 60));

      let reviewText = 'Жақсы түсіндірме! Негізгі тарихи фактілерді балаға түсінікті тілмен жеткізе білдіңіз.';
      if (wordCount < 20) {
        reviewText = 'Түсіндірме өте қысқа болды, оқиғаның мәні мен себептерін толығырақ ашуға тырысыңыз.';
      } else if (matchedTerms >= 3) {
        reviewText = 'Өте мықты! Тарихи фактілер мен күрделі ұғымдарды жеңіл әрі қызықты етіп түсіндірдіңіз!';
      }

      setFeynmanFeedback({ score: evaluatedScore, review: `${reviewText} (Тірек ұғымдар: ${matchedTerms}/${criteriaList.length}, сөз саны: ${wordCount}.)`, source: 'quick' });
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
    }
  };

  const handleFinishLesson = () => {
    setStage('completed');
    const totalXp = lesson.xp ? (lesson.xp.read + lesson.xp.test + lesson.xp.feynman) : (lesson.xpReward || 100);
    awardXp(totalXp, `§${lesson.paragraphNumber} деңгейі аяқталды! +${totalXp} XP`);
    triggerCelebration();
    onComplete(lesson.id, score);
  };

  const steps = [
    { id: 'konspekt', label: 'Конспект', icon: BookOpen },
    { id: 'flashcards', label: `Карталар · ${lesson.flashcards.length}`, icon: Brain },
    { id: 'quiz', label: `Тест · ${lesson.questions.length}`, icon: HelpCircle },
    { id: 'feynman', label: 'Фейнман', icon: Sparkles },
    { id: 'video', label: 'Видео', icon: Video }
  ];
  const stepIndex = stage === 'completed' ? steps.length : steps.findIndex((s) => s.id === stage);

  return (
    <MotionRoot>
    <div className="al al-lesson max-w-4xl mx-auto py-4 sm:py-6 px-3 sm:px-4">
      {/* Top Navigation Bar */}
      <m.header className="al-lesson-head" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={spring.soft}>
        <button onClick={onBack} className="al-back" aria-label="Курс картасына қайту">
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Картаға</span>
        </button>
        <div className="al-lesson-title">
          <span>{lesson.paragraphNumber} · {lesson.grade}-сынып</span>
          <strong>{lesson.title}</strong>
        </div>
      </m.header>

      {/* Lesson steps: a road with five stops */}
      <nav className="al-steps" aria-label="Сабақ кезеңдері">
        <div className="al-steps-line" aria-hidden="true">
          <m.i initial={false} animate={{ scaleX: Math.max(0, Math.min(1, stepIndex / (steps.length - 1))) }} transition={spring.soft} />
        </div>
        {steps.map((tab, i) => {
          const Icon = tab.icon;
          const isActive = stage === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setStage(tab.id as any)}
              className="al-step"
              data-state={isActive ? 'now' : i < stepIndex ? 'done' : 'todo'}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="al-step-dot">{i < stepIndex ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}</span>
              <span className="al-step-label">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={stage}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }}
        transition={spring.soft}
      >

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
              {renderBold(lesson.konspekt)}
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

          {/* 3D Flip Card Container with responsive height; each new card deals in from the right */}
          <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={currentFlashcardIndex}
            initial={{ opacity: 0, x: 60, rotate: 3 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={{ opacity: 0, x: -60, rotate: -3, transition: { duration: 0.15 } }}
            transition={spring.soft}
            onClick={() => setIsFlipped(!isFlipped)}
            className="al-flash w-full min-h-[260px] sm:min-h-[300px] cursor-pointer [perspective:1000px] touch-manipulation"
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
          </m.div>
          </AnimatePresence>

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
            <div className="al-bar mb-5" aria-hidden="true">
              <m.i initial={false} animate={{ scaleX: (currentQuestionIndex + (isAnswerSubmitted ? 1 : 0)) / randomizedQuestions.length }} transition={spring.soft} />
            </div>

            <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40, transition: { duration: 0.15 } }}
              transition={spring.soft}
            >
            {/* Question Text */}
            <h2 className="text-base sm:text-xl font-bold text-white mb-5 leading-relaxed">
              {activeQuestion.q}
            </h2>

            {/* Options */}
            <m.div className="qz qz-options mb-5" role="radiogroup" variants={list} initial="hidden" animate="show">
              {activeQuestion.options.map((option, i) => {
                const isSelected = selectedOption === i;
                const isCorrect = i === activeQuestion.correct;
                const state = isAnswerSubmitted ? (isCorrect ? 'right' : isSelected ? 'wrong' : 'dim') : 'idle';
                return (
                  <m.div key={i} className="qz-option-slot" variants={item}>
                    <QzOption
                      letter={LETTERS[i] ?? String(i + 1)}
                      text={option}
                      state={state}
                      fresh={isAnswerSubmitted}
                      disabled={isAnswerSubmitted}
                      onSelect={() => handleSelectAnswer(i)}
                    />
                    {state === 'right' && <Burst fire={isAnswerSubmitted && selectedOption === i ? `q${currentQuestionIndex}` : false} />}
                    {state === 'right' && selectedOption === i && <FloatUp fire={isAnswerSubmitted ? `x${currentQuestionIndex}` : false} className="al-xp">+10 XP</FloatUp>}
                  </m.div>
                );
              })}
            </m.div>
            </m.div>
            </AnimatePresence>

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
              <m.div
                className="bg-slate-950/80 border border-emerald-500/40 rounded-2xl p-5 sm:p-6 space-y-4"
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={spring.soft}
              >
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Фейнман бағасы: <CountUp value={feynmanFeedback.score} /> / 100</span>
                  </div>
                  <span className="al-source" data-source={feynmanFeedback.source}>
                    {feynmanFeedback.source === 'ai' ? 'AI талдауы' : 'Жылдам тексеру · AI қазір қолжетімсіз'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {feynmanFeedback.source === 'ai' && <strong className="text-emerald-300">✅ Күшті тұсы: </strong>}
                  {feynmanFeedback.review}
                </p>
                {feynmanFeedback.missing && (
                  <p className="text-xs sm:text-sm text-amber-200 leading-relaxed"><strong>⚠️ Қалып кетті: </strong>{feynmanFeedback.missing}</p>
                )}
                {feynmanFeedback.advice && (
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed"><strong>💡 Кеңес: </strong>{feynmanFeedback.advice}</p>
                )}
                {feynmanFeedback.question && (
                  <p className="text-xs sm:text-sm text-sky-200 leading-relaxed"><strong>❓ Ойлан: </strong>{feynmanFeedback.question}</p>
                )}
                <div className="flex flex-col sm:flex-row justify-end pt-2">
                  <button
                    onClick={handleFinishLesson}
                    className="w-full sm:w-auto min-h-[50px] px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-all touch-manipulation"
                  >
                    <span>Деңгейді толық аяқтау</span>
                    <Trophy className="w-4 h-4" />
                  </button>
                </div>
              </m.div>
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
        <div className="al-finish">
          <m.div
            className="al-trophy"
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ ...spring.bouncy, delay: 0.1 }}
          >
            <Trophy className="w-10 h-10" />
            <Burst fire="finish" count={16} />
          </m.div>

          <m.h2 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring.soft, delay: 0.3 }}>
            Деңгей аяқталды!
          </m.h2>

          <p>
            {lesson.paragraphNumber} «{lesson.title}» деңгейі белгіленді. Тесттен {score}/{randomizedQuestions.length} дұрыс жауап{score < randomizedQuestions.length ? ' — қателерді «Қателер банкінен» қайталап ал.' : ' — тамаша!'}
          </p>

          <m.div className="al-finish-stats" variants={list} initial="hidden" animate="show">
            <m.div variants={item}>
              <span>Тест</span>
              <b><CountUp value={score} />/{randomizedQuestions.length}</b>
            </m.div>
            <m.div variants={item}>
              <span>XP</span>
              <b>+<CountUp value={lesson.xp ? (lesson.xp.read + lesson.xp.test + lesson.xp.feynman) : (lesson.xpReward || 100)} duration={1.2} /></b>
            </m.div>
          </m.div>

          <button
            onClick={onBack}
            className="w-full sm:w-auto min-h-[50px] px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/25 active:scale-95 transition-all touch-manipulation"
          >
            Курс картасына өту
          </button>
        </div>
      )}
      </m.div>
      </AnimatePresence>
    </div>
    </MotionRoot>
  );
};
