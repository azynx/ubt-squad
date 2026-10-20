import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Play,
  Award,
  Clock,
  Sparkles,
  ChevronRight,
  CheckCircle2,
  Calendar,
  Layers,
  HelpCircle,
  Trophy,
  RotateCcw,
  ShieldCheck,
  Check,
  Zap,
  Target
} from 'lucide-react';
import { LessonDocument, LearningPhase, LessonBlock } from './types';
import { TheoryBlock } from './TheoryBlock';
import { ExplanationBlock } from './ExplanationBlock';
import { WorkedExampleBlock } from './WorkedExampleBlock';
import { MultipleChoiceBlock } from './MultipleChoiceBlock';
import { MultipleSelectBlock } from './MultipleSelectBlock';
import { NumericInputBlock } from './NumericInputBlock';
import { StepByStepBlock } from './StepByStepBlock';
import { FlashcardBlock } from './FlashcardBlock';
import { InteractiveExerciseBlock } from './InteractiveExerciseBlock';
import { ReflectionBlock } from './ReflectionBlock';
import { SummaryBlock } from './SummaryBlock';
import { MasteryChallengeBlock } from './MasteryChallengeBlock';
import { useApp } from '../../context/AppContext';
import { recordQuestionAttempt } from '../../services/learningEventService';

interface LessonRendererProps {
  lesson: LessonDocument;
  language?: 'kk' | 'ru';
  onComplete?: (
    lessonId: string,
    stats: { xpEarned: number; accuracy: number; timeSpentSeconds: number }
  ) => void;
  onBack?: () => void;
}

export const LessonRenderer: React.FC<LessonRendererProps> = ({
  lesson,
  language = 'kk',
  onComplete,
  onBack
}) => {
  const { currentUser, addXpNotification, triggerCelebration } = useApp();

  const [activePhase, setActivePhase] = useState<LearningPhase>('learn');
  const [completedPhases, setCompletedPhases] = useState<LearningPhase[]>([]);
  const [phaseStats, setPhaseStats] = useState<{
    correctCount: number;
    totalAttempts: number;
    xpEarned: number;
  }>({
    correctCount: 0,
    totalAttempts: 0,
    xpEarned: 0
  });

  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // Timer interval
  useEffect(() => {
    if (isFinished) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isFinished]);

  const title = lesson.title[language] || lesson.title.kk;
  const subtitle = lesson.subtitle ? lesson.subtitle[language] || lesson.subtitle.kk : '';

  // Phase block accessor
  const getPhaseBlocks = (phase: LearningPhase): LessonBlock[] => {
    switch (phase) {
      case 'learn':
        return lesson.learningCycle.learnBlocks;
      case 'try':
        return lesson.learningCycle.tryBlocks;
      case 'prove':
        return lesson.learningCycle.proveBlocks;
      case 'remember':
        return lesson.learningCycle.rememberBlocks;
    }
  };

  const currentBlocks = getPhaseBlocks(activePhase);

  const markPhaseComplete = (phase: LearningPhase) => {
    if (!completedPhases.includes(phase)) {
      setCompletedPhases((prev) => [...prev, phase]);
    }
  };

  const advancePhase = () => {
    markPhaseComplete(activePhase);
    if (activePhase === 'learn') setActivePhase('try');
    else if (activePhase === 'try') setActivePhase('prove');
    else if (activePhase === 'prove') setActivePhase('remember');
    else if (activePhase === 'remember') {
      finishLesson();
    }
  };

  const finishLesson = () => {
    markPhaseComplete('remember');
    setIsFinished(true);

    const baseReward = 50;
    const accuracy =
      phaseStats.totalAttempts > 0
        ? Math.min(1, phaseStats.correctCount / phaseStats.totalAttempts)
        : 1;
    const totalXp = baseReward + Math.round(accuracy * 50);

    addXpNotification(totalXp, `«${title}» сабағын сәтті аяқтадыңыз!`);
    triggerCelebration();

    if (onComplete) {
      onComplete(lesson.id, {
        xpEarned: totalXp,
        accuracy,
        timeSpentSeconds: timerSeconds
      });
    }
  };

  const handleAssessmentAnswer = (isCorrect: boolean, questionId: string) => {
    setPhaseStats((prev) => ({
      ...prev,
      totalAttempts: prev.totalAttempts + 1,
      correctCount: prev.correctCount + (isCorrect ? 1 : 0),
      xpEarned: prev.xpEarned + (isCorrect ? 15 : 5)
    }));

    if (currentUser?.id) {
      recordQuestionAttempt(currentUser.id, questionId, lesson.subjectId, isCorrect);
    }
  };

  const renderBlock = (block: LessonBlock) => {
    switch (block.type) {
      case 'theory':
        return <TheoryBlock key={block.id} block={block} />;
      case 'explanation':
        return <ExplanationBlock key={block.id} block={block} />;
      case 'worked_example':
        return <WorkedExampleBlock key={block.id} block={block} />;
      case 'multiple_choice':
        return (
          <MultipleChoiceBlock
            key={block.id}
            block={block}
            onAnswer={(isCorrect) => handleAssessmentAnswer(isCorrect, block.id)}
          />
        );
      case 'multiple_select':
        return (
          <MultipleSelectBlock
            key={block.id}
            block={block}
            onAnswer={(isCorrect) => handleAssessmentAnswer(isCorrect, block.id)}
          />
        );
      case 'numeric_input':
        return (
          <NumericInputBlock
            key={block.id}
            block={block}
            onAnswer={(isCorrect) => handleAssessmentAnswer(isCorrect, block.id)}
          />
        );
      case 'step_by_step_problem':
        return <StepByStepBlock key={block.id} block={block} />;
      case 'flashcard':
        return <FlashcardBlock key={block.id} block={block} />;
      case 'interactive_exercise':
        return <InteractiveExerciseBlock key={block.id} block={block} />;
      case 'reflection':
        return <ReflectionBlock key={block.id} block={block} />;
      case 'summary':
        return <SummaryBlock key={block.id} block={block} />;
      case 'mastery_challenge':
        return (
          <MasteryChallengeBlock
            key={block.id}
            block={block}
            onChallengeComplete={(passed) => {
              if (passed) {
                markPhaseComplete('prove');
              }
            }}
          />
        );
      default:
        return null;
    }
  };

  // Phase metadata for the high-end linear stepper rail
  const phasesOrder: LearningPhase[] = ['learn', 'try', 'prove', 'remember'];
  const phaseMetadata: Record<
    LearningPhase,
    { label: string; sub: string; icon: any; color: string; desc: string }
  > = {
    learn: {
      label: 'Түсіну',
      sub: 'LEARN',
      icon: BookOpen,
      color: 'text-indigo-400',
      desc: 'Теория & мысалдар'
    },
    try: {
      label: 'Қолдану',
      sub: 'TRY',
      icon: Play,
      color: 'text-teal-400',
      desc: 'Тәжірибелік тапсырмалар'
    },
    prove: {
      label: 'Дәлелдеу',
      sub: 'PROVE',
      icon: ShieldCheck,
      color: 'text-amber-400',
      desc: 'Дербес тексеру'
    },
    remember: {
      label: 'Есте сақтау',
      sub: 'REMEMBER',
      icon: Layers,
      color: 'text-emerald-400',
      desc: 'Интервалды қайталау'
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  const activePhaseIndex = phasesOrder.indexOf(activePhase);

  return (
    <div className="max-w-4xl mx-auto space-y-7 pb-24 w-full">
      {/* 1. TOP HEADER: High-End Learning Sanctuary Header */}
      <div className="kw-surface-panel p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative overflow-hidden">
        {/* Subtle Ambient Radial Highlight */}
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-indigo-600/15 blur-3xl pointer-events-none" />

        <div className="flex items-center gap-4 z-10">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2.5 rounded-2xl bg-[#090D1A] border border-white/10 text-slate-300 hover:text-white hover:border-indigo-500/60 transition-all duration-200 cursor-pointer group shadow-sm"
              title="Ғаламдарға оралу"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </button>
          )}

          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[10px] font-mono font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                {lesson.subjectId.toUpperCase()} · №{lesson.topicName || lesson.topicId}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-400 font-mono">
                {lesson.difficulty.toUpperCase()}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
              {title}
            </h1>
          </div>
        </div>

        {/* Telemetry Chips (Apple / Linear minimal pill) */}
        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center z-10">
          {/* Chronometer */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#090D1A] border border-white/10 text-xs font-mono font-bold text-slate-300 shadow-inner">
            <Clock className="w-3.5 h-3.5 text-sky-400 animate-spin-slow" />
            <span>{formatTimer(timerSeconds)}</span>
          </div>

          {/* XP Gauge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-bold text-amber-300 shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>+{phaseStats.xpEarned} XP</span>
          </div>
        </div>
      </div>

      {/* 2. SLEEK 4-STAGE LINEAR STEPPER RAIL */}
      <div className="kw-surface-panel p-2 sm:p-2.5 relative">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {phasesOrder.map((phase, idx) => {
            const meta = phaseMetadata[phase];
            const Icon = meta.icon;
            const isActive = activePhase === phase;
            const isDone = completedPhases.includes(phase);

            return (
              <button
                key={phase}
                onClick={() => {
                  markPhaseComplete(activePhase);
                  setActivePhase(phase);
                }}
                className={`relative p-3.5 rounded-2xl text-left transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden group ${
                  isActive
                    ? 'bg-gradient-to-b from-[#1E2A54] to-[#141C38] border border-indigo-400/50 shadow-lg shadow-indigo-600/20'
                    : isDone
                    ? 'bg-[#0E152B]/80 border border-emerald-500/30 text-slate-300 hover:border-emerald-500/50'
                    : 'bg-[#0A0F1E]/50 border border-white/5 text-slate-400 hover:border-white/15'
                }`}
              >
                {/* Active Top Glow Rail */}
                {isActive && (
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 via-teal-400 to-indigo-500" />
                )}

                <div className="flex items-center justify-between w-full mb-2">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-slate-400">
                    0{idx + 1} · {meta.sub}
                  </span>

                  {isDone ? (
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  ) : isActive ? (
                    <div className="w-5 h-5 rounded-full bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300 animate-pulse">
                      <div className="w-2 h-2 rounded-full bg-indigo-400" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-600">
                      <span className="text-[9px] font-mono">{idx + 1}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-white group-hover:text-indigo-200 transition-colors">
                    <Icon className={`w-4 h-4 shrink-0 ${meta.color}`} />
                    <span>{meta.label}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-0.5 truncate">
                    {meta.desc}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. ACTIVE PHASE CONTENT BLOCKS */}
      {!isFinished ? (
        <div className="space-y-6">
          {currentBlocks.map((block) => renderBlock(block))}

          {/* Phase Advancement Action Bar */}
          <div className="kw-surface-panel p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>
                Кезең {activePhaseIndex + 1} / 4: {phaseMetadata[activePhase].desc}
              </span>
            </div>

            <button
              onClick={advancePhase}
              className="px-6 py-3 rounded-2xl kw-btn-primary flex items-center justify-center gap-2.5 text-xs sm:text-sm font-extrabold cursor-pointer group shadow-lg"
            >
              <span>
                {activePhase === 'remember' ? 'Сабақты аяқтау & XP алу' : 'Келесі кезеңге өту'}
              </span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      ) : (
        /* 4. COMPLETION MASTERY SUMMARY VIEW */
        <div className="kw-surface-panel p-8 sm:p-10 text-center space-y-8 relative overflow-hidden">
          {/* Radial Gold Ambient Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-3">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 flex items-center justify-center text-slate-950 shadow-2xl shadow-amber-500/40">
              <Trophy className="w-10 h-10 stroke-[2.5]" />
            </div>

            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Сабақ сәтті меңгерілді!
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{title}</h2>
              {subtitle && <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">{subtitle}</p>}
            </div>
          </div>

          {/* Performance Telemetry Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl mx-auto relative z-10">
            <div className="p-4 rounded-2xl bg-[#090D1A] border border-white/10 shadow-inner">
              <span className="text-[11px] font-semibold text-slate-400 block mb-1">Сабақ уақыты</span>
              <span className="font-mono font-black text-lg text-sky-400">
                {formatTimer(timerSeconds)}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-[#090D1A] border border-white/10 shadow-inner">
              <span className="text-[11px] font-semibold text-slate-400 block mb-1">Сұрақтар дәлдігі</span>
              <span className="font-mono font-black text-lg text-emerald-400">
                {phaseStats.totalAttempts > 0
                  ? Math.round((phaseStats.correctCount / phaseStats.totalAttempts) * 100)
                  : 100}
                %
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-[#090D1A] border border-white/10 shadow-inner">
              <span className="text-[11px] font-semibold text-slate-400 block mb-1">Табылған XP</span>
              <span className="font-mono font-black text-lg text-amber-400">
                +{50 + phaseStats.xpEarned} XP
              </span>
            </div>
          </div>

          {/* Spaced Retrieval Integration Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-[#0F162E] to-slate-900 border border-indigo-500/25 max-w-lg mx-auto text-left relative z-10 space-y-2">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wide">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span>Интервалды қайталау жоспары белсенді</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Бұл тақырып Эббингауздың ұмыту қисығы алгоритміне сай 1, 3, 7 және 21 күннен кейін
              «Қайталау кезегіне» автоматты қосылып, ұзақ мерзімді жадыңызда сақталады.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 relative z-10">
            <button
              onClick={() => {
                setIsFinished(false);
                setActivePhase('learn');
              }}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-xs text-slate-300 font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Сабақты қайта қарау</span>
            </button>

            {onBack && (
              <button
                onClick={onBack}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl kw-btn-primary text-xs font-black shadow-lg transition-all cursor-pointer"
              >
                Ғаламдар картасына оралу
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
