import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Clock,
  Bookmark,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Send,
  HelpCircle,
  Maximize2,
  Minimize2,
  RotateCcw
} from 'lucide-react';
import { ExamAttempt, QuestionBankItem, ExamScoreSummary, MockSubjectId } from '../../types/mockUnt';
import { ALL_EXAM_SUBJECTS } from '../../data/mockUnt/subjectsConfig';
import { finishExamAttempt } from '../../services/mockUntService';
import { useApp } from '../../context/AppContext';

interface MockExamPlayerProps {
  attempt: ExamAttempt;
  onFinish: (score: ExamScoreSummary) => void;
  onLeave: () => void;
}

export const MockExamPlayer: React.FC<MockExamPlayerProps> = ({ attempt, onFinish, onLeave }) => {
  const { currentUser } = useApp();

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, { selectedOption: string; isMarked?: boolean }>>(
    attempt.answers || {}
  );
  const [marked, setMarked] = useState<Record<string, boolean>>(attempt.markedQuestions || {});
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    attempt.remainingSeconds || attempt.timeLimitMinutes * 60
  );
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isGridOpen, setIsGridOpen] = useState<boolean>(false);

  const questions = attempt.questions || [];
  const currentQ: QuestionBankItem | undefined = questions[currentIndex];

  // Save progress locally on state change
  useEffect(() => {
    const updatedAttempt: ExamAttempt = {
      ...attempt,
      answers,
      markedQuestions: marked,
      remainingSeconds
    };
    try {
      localStorage.setItem('active_mock_unt_attempt', JSON.stringify(updatedAttempt));
    } catch (_) {}
  }, [answers, marked, remainingSeconds, attempt]);

  // Countdown Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleAutoSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const score = await finishExamAttempt({
      attempt: {
        ...attempt,
        answers,
        markedQuestions: marked,
        remainingSeconds: 0
      },
      user: currentUser
    });
    setIsSubmitting(false);
    onFinish(score);
  };

  const handleSelectOption = (optId: 'A' | 'B' | 'C' | 'D' | 'E') => {
    if (!currentQ) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: {
        selectedOption: optId,
        isMarked: !!marked[currentQ.id]
      }
    }));
  };

  const handleToggleMark = () => {
    if (!currentQ) return;
    setMarked((prev) => {
      const next = !prev[currentQ.id];
      const updated = { ...prev, [currentQ.id]: next };
      if (answers[currentQ.id]) {
        setAnswers((a) => ({
          ...a,
          [currentQ.id]: { ...a[currentQ.id], isMarked: next }
        }));
      }
      return updated;
    });
  };

  const handleSubmitConfirm = async () => {
    setIsSubmitting(true);
    const score = await finishExamAttempt({
      attempt: {
        ...attempt,
        answers,
        markedQuestions: marked,
        remainingSeconds
      },
      user: currentUser
    });
    setIsSubmitting(false);
    setIsSubmitModalOpen(false);
    onFinish(score);
  };

  // Formatted timer string (HH:MM:SS)
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? `${h.toString().padStart(2, '0')}:` : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(answers).filter((k) => answers[k]?.selectedOption).length;
  const unansweredCount = questions.length - answeredCount;
  const markedCount = Object.values(marked).filter(Boolean).length;

  // Group questions by subject sections
  const sections = useMemo(() => {
    const list: Array<{ subjectId: MockSubjectId; startIndex: number; endIndex: number; count: number }> = [];
    let curSubject: MockSubjectId | null = null;
    let start = 0;

    questions.forEach((q, idx) => {
      if (q.subjectId !== curSubject) {
        if (curSubject !== null) {
          list.push({
            subjectId: curSubject,
            startIndex: start,
            endIndex: idx - 1,
            count: idx - start
          });
        }
        curSubject = q.subjectId;
        start = idx;
      }
    });

    if (curSubject !== null) {
      list.push({
        subjectId: curSubject,
        startIndex: start,
        endIndex: questions.length - 1,
        count: questions.length - start
      });
    }

    return list;
  }, [questions]);

  if (!currentQ) {
    return (
      <div className="p-12 text-center text-slate-400">
        <p>Сұрақтар жүктелуде...</p>
      </div>
    );
  }

  const selectedOpt = answers[currentQ.id]?.selectedOption;
  const isCurrentMarked = !!marked[currentQ.id];
  const subjectInfo = ALL_EXAM_SUBJECTS[currentQ.subjectId];

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      {/* 1. Header Bar: Title, Section Indicator, Timer, Finish Button */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              ҰБТ сынағы өтуде
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-amber-400 border border-slate-700">
              {attempt.variantTitle}
            </span>
          </div>
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <span>{subjectInfo?.icon}</span>
            <span>{subjectInfo?.name || 'Пән'}</span>
            <span className="text-sm font-semibold text-slate-400">
              ({currentIndex + 1} / {questions.length} сұрақ)
            </span>
          </h2>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-mono font-black text-sm sm:text-base ${
              remainingSeconds < 900
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 animate-pulse'
                : 'bg-slate-800 border-slate-700 text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-400" />
            <span>{formatTime(remainingSeconds)}</span>
          </div>

          <button
            onClick={() => setIsSubmitModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/10 transition-all flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Тесті аяқтау</span>
          </button>
        </div>
      </div>

      {/* 2. Section Jump Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {sections.map((sec, i) => {
          const sMeta = ALL_EXAM_SUBJECTS[sec.subjectId];
          const isSectionActive = currentIndex >= sec.startIndex && currentIndex <= sec.endIndex;
          const sectionAnswered = questions
            .slice(sec.startIndex, sec.endIndex + 1)
            .filter((q) => answers[q.id]?.selectedOption).length;

          return (
            <button
              key={i}
              onClick={() => setCurrentIndex(sec.startIndex)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-2 ${
                isSectionActive
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 shadow-sm'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <span>{sMeta?.icon || '📝'}</span>
              <span>{sMeta?.shortName || sec.subjectId}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  sectionAnswered === sec.count
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {sectionAnswered}/{sec.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3. Main Question Layout: Question Card + Grid Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Left: Question Content & Options */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 min-h-[420px] flex flex-col justify-between">
            {/* Question Top Info */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 font-black text-sm flex items-center justify-center">
                    {currentIndex + 1}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    Тақырып: <strong className="text-slate-200">{currentQ.topicName}</strong>
                  </span>
                </div>

                <button
                  onClick={handleToggleMark}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                    isCurrentMarked
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isCurrentMarked ? 'fill-amber-400 text-amber-400' : ''}`} />
                  <span>{isCurrentMarked ? 'Белгіленген' : 'Белгілеу'}</span>
                </button>
              </div>

              {/* Question Text */}
              <div className="text-white text-base sm:text-lg font-medium leading-relaxed whitespace-pre-line">
                {currentQ.questionText}
              </div>
            </div>

            {/* Answer Options */}
            <div className="space-y-2.5 pt-4">
              {currentQ.options.map((opt) => {
                const isSelected = selectedOpt === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectOption(opt.id as any)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-4 group ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500/50 text-white shadow-md shadow-amber-500/5'
                        : 'bg-slate-850/80 hover:bg-slate-800 border-slate-750 text-slate-200 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 shrink-0 rounded-xl font-black text-sm flex items-center justify-center border transition-all ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 border-amber-400 scale-105'
                          : 'bg-slate-800 text-slate-400 border-slate-700 group-hover:text-slate-200'
                      }`}
                    >
                      {opt.id}
                    </span>
                    <span className="text-sm sm:text-base font-normal leading-snug flex-1">
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Actions: Previous / Next */}
            <div className="flex items-center justify-between gap-3 pt-6 border-t border-slate-800/80">
              <button
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 font-bold text-xs inline-flex items-center gap-1.5 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Алдыңғы</span>
              </button>

              <button
                onClick={() => setIsGridOpen(!isGridOpen)}
                className="lg:hidden px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                Торды қарау ({answeredCount}/{questions.length})
              </button>

              <button
                onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                disabled={currentIndex === questions.length - 1}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 transition-all"
              >
                <span>Келесі</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Question Navigation Matrix / Map */}
        <div
          className={`lg:block ${
            isGridOpen ? 'block fixed inset-4 z-50 bg-slate-950 p-6 rounded-3xl border border-slate-800 overflow-y-auto' : 'hidden'
          }`}
        >
          <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Сұрақтар картасы
              </h3>
              {isGridOpen && (
                <button
                  onClick={() => setIsGridOpen(false)}
                  className="lg:hidden text-xs text-amber-400 font-bold"
                >
                  Жабу
                </button>
              )}
            </div>

            {/* Legend */}
            <div className="grid grid-cols-3 gap-1.5 text-[11px] font-semibold text-slate-400 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500" />
                <span>Жауап бар ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-500/20 border border-amber-500" />
                <span>Белгі ({markedCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-800 border border-slate-700" />
                <span>Бос ({unansweredCount})</span>
              </div>
            </div>

            {/* Numbers Grid */}
            <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-1.5 max-h-[460px] overflow-y-auto pr-1">
              {questions.map((q, idx) => {
                const isAns = !!answers[q.id]?.selectedOption;
                const isMrk = !!marked[q.id];
                const isCur = currentIndex === idx;

                let stateClass = 'bg-slate-850 border-slate-800 text-slate-400 hover:border-slate-600';
                if (isAns && !isMrk) {
                  stateClass = 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-bold';
                } else if (isMrk) {
                  stateClass = 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold';
                }

                if (isCur) {
                  stateClass += ' ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-900';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      setCurrentIndex(idx);
                      setIsGridOpen(false);
                    }}
                    className={`h-9 rounded-xl text-xs border flex items-center justify-center transition-all ${stateClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Finish Confirmation Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
              <Send className="w-7 h-7" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-black text-white">Тесті аяқтағыңыз келе ме?</h3>
              <p className="text-xs text-slate-400">
                Жауаптарыңыз тексеріліп, нәтижеңіз, қателеріңіз және әлсіз тақырыптарыңыз есептеледі.
              </p>
            </div>

            {/* Quick summary stats */}
            <div className="grid grid-cols-3 gap-2 text-center p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
              <div>
                <span className="block text-lg font-black text-emerald-400">{answeredCount}</span>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Жауап берілді</span>
              </div>
              <div>
                <span className="block text-lg font-black text-rose-400">{unansweredCount}</span>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Бос қалды</span>
              </div>
              <div>
                <span className="block text-lg font-black text-amber-400">{markedCount}</span>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Белгіленген</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setIsSubmitModalOpen(false)}
                className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Жалғастыру
              </button>
              <button
                onClick={handleSubmitConfirm}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider"
              >
                {isSubmitting ? 'Есептелуде...' : 'Тесті аяқтау'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
