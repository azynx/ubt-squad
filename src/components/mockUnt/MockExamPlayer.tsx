import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, ClipboardList, Send, X } from 'lucide-react';
import { ExamAttempt, QuestionBankItem, ExamScoreSummary, MockSubjectId } from '../../types/mockUnt';
import { ALL_EXAM_SUBJECTS } from '../../data/mockUnt/subjectsConfig';
import { finishExamAttempt } from '../../services/mockUntService';
import { useApp } from '../../context/AppContext';
import { LETTERS, QzOption, QzPlate, QzPortal, formatClock, useQuizHotkeys } from '../../design/quiz/QuizKit';

interface MockExamPlayerProps {
  attempt: ExamAttempt;
  onFinish: (score: ExamScoreSummary) => void;
  onLeave: () => void;
}

type AnswerMap = Record<string, { selectedOption: string; isMarked?: boolean }>;

export const MockExamPlayer: React.FC<MockExamPlayerProps> = ({ attempt, onFinish }) => {
  const { currentUser } = useApp();

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<AnswerMap>(attempt.answers || {});
  const [marked, setMarked] = useState<Record<string, boolean>>(attempt.markedQuestions || {});
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    attempt.remainingSeconds || attempt.timeLimitMinutes * 60,
  );
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSheetOpen, setIsSheetOpen] = useState<boolean>(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The countdown fires long after the first render, so it reads the latest
  // answers through refs (a plain closure would submit the initial, empty set).
  const answersRef = useRef(answers);
  const markedRef = useRef(marked);
  const submittingRef = useRef(false);
  answersRef.current = answers;
  markedRef.current = marked;

  const questions = attempt.questions || [];
  const currentQ: QuestionBankItem | undefined = questions[currentIndex];
  const totalSeconds = Math.max(1, attempt.timeLimitMinutes * 60);

  // Save progress locally on state change
  useEffect(() => {
    const updatedAttempt: ExamAttempt = {
      ...attempt,
      answers,
      markedQuestions: marked,
      remainingSeconds,
    };
    try {
      localStorage.setItem('active_mock_unt_attempt', JSON.stringify(updatedAttempt));
    } catch (_) {}
  }, [answers, marked, remainingSeconds, attempt]);

  const submit = async (secondsLeft: number) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const finalAttempt: ExamAttempt = {
        ...attempt,
        userId: attempt.userId || currentUser?.id || 'guest',
        answers: answersRef.current,
        markedQuestions: markedRef.current,
        remainingSeconds: secondsLeft,
      };
      const score = await finishExamAttempt(
        finalAttempt,
        answersRef.current,
        Math.max(0, attempt.timeLimitMinutes * 60 - secondsLeft),
      );
      setIsSubmitModalOpen(false);
      onFinish(score);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  // Countdown; submits automatically when time runs out.
  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          void submit(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [currentIndex]);

  const handleSelectOption = (optId: string) => {
    if (!currentQ) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: { selectedOption: optId, isMarked: !!marked[currentQ.id] },
    }));
  };

  const handleToggleMark = () => {
    if (!currentQ) return;
    const next = !marked[currentQ.id];
    setMarked((prev) => ({ ...prev, [currentQ.id]: next }));
    if (answers[currentQ.id]) {
      setAnswers((a) => ({ ...a, [currentQ.id]: { ...a[currentQ.id], isMarked: next } }));
    }
  };

  const go = (index: number) => setCurrentIndex(Math.max(0, Math.min(questions.length - 1, index)));

  useQuizHotkeys(!isSubmitModalOpen && !!currentQ, {
    onPick: (i) => {
      const opt = currentQ?.options[i];
      if (opt) handleSelectOption(opt.id);
    },
    onPrev: () => go(currentIndex - 1),
    onNext: () => go(currentIndex + 1),
    onKey: (code) => {
      if (code === 'KeyM') {
        handleToggleMark();
        return true;
      }
    },
  });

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
          list.push({ subjectId: curSubject, startIndex: start, endIndex: idx - 1, count: idx - start });
        }
        curSubject = q.subjectId;
        start = idx;
      }
    });
    if (curSubject !== null) {
      list.push({ subjectId: curSubject, startIndex: start, endIndex: questions.length - 1, count: questions.length - start });
    }
    return list;
  }, [questions]);

  if (!currentQ) {
    return (
      <div className="qz qz-center">
        <p>Сұрақтар жүктелуде…</p>
      </div>
    );
  }

  const selectedOpt = answers[currentQ.id]?.selectedOption;
  const isCurrentMarked = !!marked[currentQ.id];
  const subjectInfo = ALL_EXAM_SUBJECTS[currentQ.subjectId];
  const timeLow = remainingSeconds < 900;
  const attemptTitle = (attempt as ExamAttempt & { variantTitle?: string }).variantTitle || attempt.title;

  return (
    <div className="qz qz-exam">
      <header className="qz-exam-hud">
        <div>
          <span className="b-kicker">ҰБТ сынағы · {attemptTitle}</span>
          <h2>
            {subjectInfo?.name || 'Пән'} · {currentIndex + 1}/{questions.length}
          </h2>
        </div>
        <div className="qz-hud-side">
          <span
            className="qz-clock"
            data-tone={timeLow ? 'warn' : undefined}
            style={{ ['--qz-clock' as string]: Math.round((remainingSeconds / totalSeconds) * 100) } as React.CSSProperties}
            role="timer"
            aria-label={`Қалған уақыт ${formatClock(remainingSeconds)}`}
          >
            {formatClock(remainingSeconds)}
          </span>
          <button type="button" className="b-btn b-btn--sm" onClick={() => setIsSubmitModalOpen(true)}>
            <Send size={16} aria-hidden="true" /> Аяқтау
          </button>
        </div>
      </header>

      <nav className="qz-sections" aria-label="Пәндер">
        {sections.map((sec) => {
          const meta = ALL_EXAM_SUBJECTS[sec.subjectId];
          const active = currentIndex >= sec.startIndex && currentIndex <= sec.endIndex;
          const done = questions
            .slice(sec.startIndex, sec.endIndex + 1)
            .filter((q) => answers[q.id]?.selectedOption).length;
          return (
            <button
              key={sec.startIndex}
              type="button"
              className="qz-section"
              aria-current={active ? 'true' : undefined}
              onClick={() => go(sec.startIndex)}
            >
              {meta?.shortName || sec.subjectId}
              <small>
                {done}/{sec.count}
              </small>
            </button>
          );
        })}
      </nav>

      <div className="qz-exam-body">
        <div className="qz-exam-main">
          <QzPlate
            key={currentQ.id}
            className="qz-enter"
            tab={currentIndex + 1}
            shadow={isCurrentMarked ? 'var(--b-orange)' : 'var(--b-blue)'}
            meta={
              <>
                {currentQ.topicName && <span className="qz-chip">{currentQ.topicName}</span>}
                <button
                  type="button"
                  className="qz-chip qz-mark-btn"
                  aria-pressed={isCurrentMarked}
                  onClick={handleToggleMark}
                  style={{ cursor: 'pointer', background: 'transparent' }}
                >
                  <Bookmark size={13} aria-hidden="true" /> {isCurrentMarked ? 'Белгіленді' : 'Белгілеу'}
                </button>
              </>
            }
          >
            <h3 className="qz-question" id="qz-exam-question" ref={headingRef} tabIndex={-1}>
              {currentQ.questionText}
            </h3>
          </QzPlate>

          <div className="qz-options" role="radiogroup" aria-labelledby="qz-exam-question">
            {currentQ.options.map((opt, i) => (
              <QzOption
                key={opt.id}
                letter={LETTERS[i] ?? opt.id}
                text={opt.text}
                state={selectedOpt === opt.id ? 'selected' : 'idle'}
                onSelect={() => handleSelectOption(opt.id)}
              />
            ))}
          </div>

          <div className="qz-actions">
            <button
              type="button"
              className="b-btn b-btn--ghost b-btn--sm"
              onClick={() => go(currentIndex - 1)}
              disabled={currentIndex === 0}
            >
              <ChevronLeft size={18} aria-hidden="true" /> Алдыңғы
            </button>
            <button
              type="button"
              className="b-btn b-btn--ghost b-btn--sm qz-sheet-drawer"
              onClick={() => setIsSheetOpen((v) => !v)}
              aria-expanded={isSheetOpen}
            >
              <ClipboardList size={18} aria-hidden="true" /> Бланк {answeredCount}/{questions.length}
            </button>
            <button
              type="button"
              className="b-btn b-btn--sm"
              onClick={() => go(currentIndex + 1)}
              disabled={currentIndex === questions.length - 1}
            >
              Келесі <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
          <p className="qz-kbd-hint">
            <kbd>1</kbd>–<kbd>5</kbd> / <kbd>A</kbd>–<kbd>E</kbd> жауап · <kbd>←</kbd> <kbd>→</kbd> сұрақтар ·{' '}
            <kbd>M</kbd> белгілеу
          </p>
        </div>

        <aside className="qz-sheet" data-collapsed={!isSheetOpen || undefined} aria-label="Жауап парағы">
          <div className="qz-sheet-head">
            <h3>Жауап парағы</h3>
            <button
              type="button"
              className="qz-icon-btn qz-sheet-drawer"
              onClick={() => setIsSheetOpen(false)}
              aria-label="Бланкті жабу"
            >
              <X />
            </button>
          </div>
          <div className="qz-sheet-legend">
            <span>
              <i style={{ background: 'var(--b-on-paper)' }} /> Жауап ({answeredCount})
            </span>
            <span>
              <i style={{ borderColor: 'var(--b-orange)', background: 'var(--b-orange)' }} /> Белгі ({markedCount})
            </span>
            <span>
              <i /> Бос ({unansweredCount})
            </span>
          </div>
          <div className="qz-sheet-rows">
            {questions.map((q, idx) => {
              const sel = answers[q.id]?.selectedOption;
              return (
                <button
                  key={q.id}
                  type="button"
                  className="qz-sheet-row"
                  aria-current={idx === currentIndex ? 'true' : undefined}
                  aria-label={`${idx + 1}-сұрақ${sel ? `, жауап ${sel}` : ', бос'}${marked[q.id] ? ', белгіленген' : ''}`}
                  onClick={() => {
                    go(idx);
                    setIsSheetOpen(false);
                  }}
                >
                  <span>{idx + 1}</span>
                  {q.options.slice(0, 5).map((o, i) => (
                    <span key={o.id} className="qz-bubble" data-on={sel === o.id || undefined} aria-hidden="true">
                      {LETTERS[i]}
                    </span>
                  ))}
                  {Array.from({ length: Math.max(0, 5 - q.options.length) }).map((_, i) => (
                    <span key={`pad-${i}`} aria-hidden="true" />
                  ))}
                  {marked[q.id] ? <span className="qz-flag" aria-hidden="true" /> : <span aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {isSubmitModalOpen && (
        <QzPortal>
        <div className="qz qz-modal" role="dialog" aria-modal="true" aria-labelledby="qz-submit-title">
          <div className="qz-card">
            <span className="qz-card-icon" aria-hidden="true">
              <Send />
            </span>
            <h2 id="qz-submit-title">Тестті аяқтайсың ба?</h2>
            <p>Жауаптар тексеріліп, нәтижең, қателерің және әлсіз тақырыптарың есептеледі.</p>
            <div className="qz-mini-stats">
              <div>
                <strong>{answeredCount}</strong>
                <span>Жауап бар</span>
              </div>
              <div>
                <strong>{unansweredCount}</strong>
                <span>Бос</span>
              </div>
              <div>
                <strong>{markedCount}</strong>
                <span>Белгі</span>
              </div>
            </div>
            <div className="qz-card-actions">
              <button
                type="button"
                className="b-btn"
                onClick={() => void submit(remainingSeconds)}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Есептелуде…' : 'Иә, аяқтау'}
              </button>
              <button type="button" className="b-btn b-btn--ink" onClick={() => setIsSubmitModalOpen(false)} autoFocus>
                Жалғастыру
              </button>
            </div>
          </div>
        </div>
        </QzPortal>
      )}
    </div>
  );
};
