import { AliTutor } from '../../features/aliAi/AliTutor';
import { ReportFlag } from '../../features/feedback/ReportFlag';
import { AvatarFace } from '../common/AvatarFace';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Flame,
  Inbox,
  Info,
  Keyboard,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Send,
  SkipForward,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import type { Question } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  DIFFICULTY,
  LETTERS,
  QzOption,
  QzPlate,
  QzPortal,
  QzReviewItem,
  QzTrack,
  correctId,
  formatClock,
  prefersReducedMotion,
  questionText,
  sameId,
  useQuizHotkeys,
  useScrollLock,
  type DotState,
  type OptionState,
} from '../../design/quiz/QuizKit';
import { AnimatePresence, Burst, CountUp, FloatUp, MotionRoot, SweepRing, item, list, m, spring } from '../../design/motion/Motion';

type Verdict = { isCorrect: boolean; xpGained: number };

export interface QuizArenaProps {
  questions: Question[];
  title: string;
  onClose: () => void;
  onFinish?: (stats: { total: number; correct: number; earnedXp: number }) => void;
  infoMessage?: string;
  /** Records an answer. Defaults to AppContext.answerQuestion (progress, XP, mistake bank). */
  answer?: (q: Question, optionId: string, seconds: number) => Verdict | Promise<Verdict>;
  /** Arcade start screen; on by default for runs of more than one question. */
  intro?: boolean;
  /** Discussion and "send to a friend" after each answer. */
  social?: boolean;
}

interface Rec {
  optionId: string;
  correct: boolean;
  xp: number;
  seconds: number;
}

type Phase = 'intro' | 'play' | 'result';

const halvesFor = (n: number) => (n >= 8 ? 2 : 1);

function shuffle<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** ҰБТ АРЕНА: the practice quiz player used by every "solve these questions" flow. */
export function QuizArena(props: QuizArenaProps) {
  return (
    <QzPortal>
      <MotionRoot>
        <Arena {...props} />
      </MotionRoot>
    </QzPortal>
  );
}

function Arena({
  questions,
  title,
  onClose,
  onFinish,
  infoMessage,
  answer,
  intro,
  social = true,
}: QuizArenaProps) {
  const app = useApp();
  useScrollLock();

  const [pool, setPool] = useState<Question[]>(questions);
  const [phase, setPhase] = useState<Phase>(() => ((intro ?? questions.length > 1) ? 'intro' : 'play'));
  const [queue, setQueue] = useState<number[]>(() => questions.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [records, setRecords] = useState<Record<number, Rec>>({});
  const [selected, setSelected] = useState<string | null>(null);
  // 50/50 removals per question, so they survive "Кейін" and coming back.
  const [hiddenMap, setHiddenMap] = useState<Record<number, string[]>>({});
  const [skipped, setSkipped] = useState<number[]>([]);
  const [halves, setHalves] = useState(() => halvesFor(questions.length));
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [checking, setChecking] = useState(false);
  const [fresh, setFresh] = useState(false);
  const [announce, setAnnounce] = useState('');
  const [, setTick] = useState(0);
  const startedAt = useRef(Date.now());
  const finished = useRef(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  const qi = queue[pos];
  const q: Question | undefined = pool[qi];
  const rec = qi !== undefined ? records[qi] : undefined;
  const hidden = (qi !== undefined && hiddenMap[qi]) || [];
  const answered = !!rec;
  const total = pool.length;
  const doneCount = Object.keys(records).length;
  const rightCount = Object.values(records).filter((r) => r.correct).length;
  const earnedXp = Object.values(records).reduce((s, r) => s + (r.correct ? r.xp : 0), 0);
  const seconds = Math.round((Date.now() - startedAt.current) / 1000);

  // Per-question clock, paused once the answer is checked.
  useEffect(() => {
    if (phase !== 'play' || answered) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase, answered, pos]);

  // New question: restart the clock, bring the plate into view, move focus to it.
  useEffect(() => {
    if (phase !== 'play') return;
    startedAt.current = Date.now();
    overlayRef.current?.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [phase, pos, pool]);

  const reset = (list: Question[], nextPhase: Phase = 'play') => {
    setPool(list);
    setQueue(list.map((_, i) => i));
    setPos(0);
    setRecords({});
    setSelected(null);
    setHiddenMap({});
    setSkipped([]);
    setHalves(halvesFor(list.length));
    setStreak(0);
    setBest(0);
    setFresh(false);
    setAnnounce('');
    finished.current = false;
    setPhase(nextPhase);
  };

  const record = async (question: Question, optionId: string, secs: number): Promise<Verdict> => {
    if (answer) return answer(question, optionId, secs);
    // Canonical questions keep their key in `correctAnswer`; the context reads `correctAnswerId`.
    const normalized = { ...question, question: questionText(question), correctAnswerId: correctId(question) };
    return app.answerQuestion(question.id, optionId, secs, normalized);
  };

  const pick = (index: number) => {
    if (!q || answered || checking) return;
    const opt = q.options[index];
    if (!opt || hidden.includes(opt.id)) return;
    setSelected(opt.id);
  };

  const check = async () => {
    if (!q || !selected || answered || checking) return;
    setChecking(true);
    const secs = Math.max(1, Math.round((Date.now() - startedAt.current) / 1000));
    let verdict: Verdict;
    try {
      verdict = await record(q, selected, secs);
    } catch {
      verdict = { isCorrect: sameId(selected, correctId(q)), xpGained: 0 };
    }
    setRecords((prev) => ({
      ...prev,
      [qi]: { optionId: selected, correct: verdict.isCorrect, xp: verdict.xpGained, seconds: secs },
    }));
    const nextStreak = verdict.isCorrect ? streak + 1 : 0;
    setStreak(nextStreak);
    setBest((b) => Math.max(b, nextStreak));
    setFresh(true);
    setChecking(false);
    const rightOpt = q.options.findIndex((o) => sameId(o.id, correctId(q)));
    setAnnounce(
      verdict.isCorrect
        ? 'Дұрыс!'
        : `Қате. Дұрыс жауап: ${rightOpt >= 0 ? LETTERS[rightOpt] ?? q.options[rightOpt].id : '—'}`,
    );
    requestAnimationFrame(() => {
      nextRef.current?.focus({ preventScroll: true });
      feedbackRef.current?.scrollIntoView({
        block: 'nearest',
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    });
  };

  const finish = () => {
    setPhase('result');
    if (finished.current) return;
    finished.current = true;
    const stats = { total, correct: rightCount, earnedXp };
    onFinish?.(stats);
    if (total >= 3 && rightCount / total >= 0.8 && !prefersReducedMotion()) app.triggerCelebration?.();
  };

  const next = () => {
    if (!answered) return;
    setSelected(null);
    setFresh(false);
    setAnnounce('');
    if (pos + 1 < queue.length) setPos(pos + 1);
    else finish();
  };

  const canSkip = !!q && !answered && !skipped.includes(qi) && pos < queue.length - 1;
  const skip = () => {
    if (!canSkip) return;
    setQueue((prev) => [...prev.slice(0, pos), ...prev.slice(pos + 1), qi]);
    setSkipped((prev) => [...prev, qi]);
    setSelected(null);
    startedAt.current = Date.now();
    headingRef.current?.focus({ preventScroll: true });
  };

  const rightKey = q ? correctId(q) : '';
  const canHalve = !!q && !answered && halves > 0 && hidden.length === 0 && !!rightKey && q.options.length >= 3;
  const halve = () => {
    if (!q || !canHalve) return;
    // Hide two wrong answers (one when there are only three options).
    const wrong = q.options.filter((o) => !sameId(o.id, rightKey));
    const drop = shuffle(wrong)
      .slice(0, q.options.length >= 4 ? 2 : 1)
      .map((o) => o.id);
    setHiddenMap((prev) => ({ ...prev, [qi]: drop }));
    setHalves((h) => h - 1);
    if (selected && drop.includes(selected)) setSelected(null);
  };

  useQuizHotkeys(phase !== 'result', {
    onPick: phase === 'play' ? pick : undefined,
    onEnter: phase === 'intro' ? () => setPhase('play') : answered ? next : check,
  });

  // ---------------------------------------------------------------- empty
  if (!questions || questions.length === 0) {
    const isAdmin = app.currentUser?.email === 'dalelhanali517@gmail.com';
    return (
      <div className="qz qz-overlay" role="dialog" aria-modal="true" aria-labelledby="qz-empty-title">
        <div className="qz-center">
          <div className="qz-card">
            <span className="qz-card-icon" aria-hidden="true">
              <Inbox />
            </span>
            <h2 id="qz-empty-title">Бұл тақырып бойынша сұрақтар әлі дайын емес</h2>
            <p>Жаңа сұрақтар қосылғаннан кейін жаттығуды бастай аласың.</p>
            <div className="qz-card-actions">
              {isAdmin && (
                <button
                  type="button"
                  className="b-btn"
                  onClick={() => {
                    onClose();
                    (window as any).__openAdminQuestionManager?.();
                  }}
                >
                  Сұрақтар қосу
                </button>
              )}
              <button type="button" className="b-btn b-btn--ink" onClick={onClose}>
                Артқа қайту
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const topics = [...new Set(pool.map((x) => x.topic || x.topicName).filter(Boolean))] as string[];
  const dots: DotState[] = pool.map((_, i) => {
    const r = records[i];
    if (r) return r.correct ? 'right' : 'wrong';
    if (phase === 'play' && i === qi) return 'current';
    if (skipped.includes(i)) return 'skipped';
    return 'todo';
  });

  const header = (
    <header className="qz-hud">
      <div className="qz-hud-title">
        <span className="b-kicker">{title}</span>
        <strong>
          {phase === 'result'
            ? 'Нәтиже'
            : phase === 'intro'
              ? `${total} сұрақ`
              : `Сұрақ ${Math.min(doneCount + (answered ? 0 : 1), total)} / ${total}`}
        </strong>
      </div>
      <div className="qz-hud-side">
        {phase === 'play' && streak >= 2 && (
          <span className="qz-combo" key={streak} data-hot={streak >= 5 || undefined}>
            <Flame aria-hidden="true" size={15} />
            КОМБО ×{streak}
          </span>
        )}
        {phase === 'play' && (
          <span className="qz-pill" aria-label={`Уақыт ${formatClock(rec ? rec.seconds : seconds)}`}>
            <Clock aria-hidden="true" />
            {formatClock(rec ? rec.seconds : seconds)}
          </span>
        )}
        <button type="button" className="qz-icon-btn" onClick={onClose} aria-label="Жабу">
          <X />
        </button>
      </div>
      {phase !== 'intro' && total > 1 && (
        <div className="qz-hud-track">
          <div className="qz-progress" aria-hidden="true">
            <m.i initial={false} animate={{ scaleX: total ? doneCount / total : 0 }} transition={spring.soft} />
          </div>
          <QzTrack states={dots} />
        </div>
      )}
    </header>
  );

  // ---------------------------------------------------------------- intro
  if (phase === 'intro') {
    const minutes = Math.max(1, Math.round(total * 0.75));
    return (
      <div className="qz qz-overlay" ref={overlayRef} role="dialog" aria-modal="true" aria-labelledby="qz-intro-title">
        <div className="qz-shell">
          {header}
          <m.div
            className="qz-cabinet"
            initial={{ opacity: 0, y: 30, scale: 0.94, rotate: -1 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            transition={spring.soft}
          >
            <div className="qz-screen">
              <m.h2 className="qz-screen-title" id="qz-intro-title" variants={list} initial="hidden" animate="show">
                <m.span className="qz-word" variants={item}>Дайынсың</m.span>
                <br />
                <m.span variants={item}>
                  ба? <ArrowRight aria-hidden="true" />
                </m.span>
              </m.h2>
              <p>{topics.length === 1 ? topics[0] : title}</p>
              <m.div className="qz-screen-stats" variants={list} initial="hidden" animate="show">
                <m.span variants={item}>{total} сұрақ</m.span>
                <m.span variants={item}>~{minutes} мин</m.span>
                {topics.length > 1 && <m.span variants={item}>{topics.length} тақырып</m.span>}
              </m.div>
              <span className="qz-press" aria-hidden="true">PRESS START</span>
            </div>
            <div className="qz-cabinet-controls">
              <span className="qz-joystick" aria-hidden="true" />
              <button type="button" className="b-btn b-btn--green qz-start" onClick={() => setPhase('play')} autoFocus>
                Бастау <ArrowRight size={18} aria-hidden="true" />
              </button>
              <span className="qz-joystick" aria-hidden="true" />
            </div>
          </m.div>
          {infoMessage && (
            <p className="qz-note">
              <Info aria-hidden="true" />
              <span>{infoMessage}</span>
            </p>
          )}
          <m.ul className="qz-rules" variants={list} initial="hidden" animate="show">
            <m.li variants={item}>
              <Keyboard aria-hidden="true" />
              <span>
                <strong>Таңда да тексер</strong>
                Жауапты бас немесе 1–5 / A–E пернелері, Enter — тексеру.
              </span>
            </m.li>
            <m.li variants={item}>
              <Flame aria-hidden="true" />
              <span>
                <strong>Комбо жина</strong>
                Қатарынан дұрыс жауаптар комбо береді. Ең ұзын сериясы нәтижеде көрінеді.
              </span>
            </m.li>
            <m.li variants={item}>
              <Wand2 aria-hidden="true" />
              <span>
                <strong>Көмекші құралдар</strong>
                50/50 — {halvesFor(total)} рет. Өткізу — сұрақты соңына қалдырады.
              </span>
            </m.li>
          </m.ul>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- result
  if (phase === 'result' || !q) {
    const acc = total ? Math.round((rightCount / total) * 100) : 0;
    const wrong = pool.filter((_, i) => records[i] && !records[i].correct);
    const grade =
      acc >= 90
        ? { word: 'Тамаша!', color: 'var(--b-green)' }
        : acc >= 70
          ? { word: 'Жарайсың!', color: 'var(--b-yellow)' }
          : acc >= 50
            ? { word: 'Жақсы бастама', color: 'var(--b-blue)' }
            : { word: 'Тағы бір раунд', color: 'var(--b-pink)' };
    const time = Object.values(records).reduce((s, r) => s + r.seconds, 0);
    const optText = (question: Question, id?: string) => {
      const i = question.options.findIndex((o) => sameId(o.id, id));
      return i < 0 ? undefined : `${LETTERS[i] ?? question.options[i].id}) ${question.options[i].text}`;
    };
    return (
      <div className="qz qz-overlay" ref={overlayRef} role="dialog" aria-modal="true" aria-labelledby="qz-result-title">
        <div className="qz-shell">
          {header}
          <m.section
            className="qz-board"
            style={{ ['--qz-board-shadow' as string]: grade.color } as React.CSSProperties}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={spring.soft}
          >
            <SweepRing value={acc} label="дәлдік" color={grade.color} />
            <div>
              <span className="b-kicker">Ұпай таблосы</span>
              <m.h2
                id="qz-result-title"
                initial={{ opacity: 0, scale: 1.6, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ ...spring.bouncy, delay: 0.55 }}
              >
                {grade.word}
              </m.h2>
              <p>
                {total} сұрақтың {rightCount}-іне дұрыс жауап бердің.
                {wrong.length > 0 ? ' Қате кеткендерін қазір қайта шешіп, бекітіп ал.' : ' Бірде-бір қате жоқ!'}
              </p>
            </div>
          </m.section>

          <m.div className="qz-stats" variants={list} initial="hidden" animate="show">
            <m.div className="qz-stat" data-tone="ok" variants={item}>
              <span>Дұрыс</span>
              <strong>
                <CountUp value={rightCount} />/{total}
              </strong>
            </m.div>
            <m.div className="qz-stat" data-tone="hot" variants={item}>
              <span>Ең ұзын комбо</span>
              <strong>×<CountUp value={best} /></strong>
            </m.div>
            <m.div className="qz-stat" data-tone="xp" variants={item}>
              <span>Ұпай</span>
              <strong>+<CountUp value={earnedXp} duration={1.2} /> XP</strong>
            </m.div>
            <m.div className="qz-stat" variants={item}>
              <span>Уақыт</span>
              <strong>{formatClock(time)}</strong>
            </m.div>
          </m.div>

          <div className="qz-actions">
            {wrong.length > 0 && (
              <button type="button" className="b-btn b-btn--pink" onClick={() => reset(wrong)}>
                <RotateCcw size={18} aria-hidden="true" /> Қателерді қайта шешу ({wrong.length})
              </button>
            )}
            <button type="button" className="b-btn b-btn--ghost" onClick={() => reset(questions)}>
              Басынан бастау
            </button>
            <button type="button" className="b-btn" onClick={onClose}>
              Дайын <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="qz-section-title">
            <h3>Жауаптарды талдау</h3>
            <span>Сұрақты ашып, түсіндірмені оқы</span>
          </div>
          <ol className="qz-review">
            {pool.map((question, i) => {
              const r = records[i];
              return (
                <QzReviewItem
                  key={`${question.id}-${i}`}
                  index={i + 1}
                  tone={!r ? 'empty' : r.correct ? 'right' : 'wrong'}
                  question={questionText(question)}
                  yourAnswer={optText(question, r?.optionId)}
                  rightAnswer={optText(question, correctId(question))}
                  explanation={question.explanation}
                />
              );
            })}
          </ol>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- play
  const diff = DIFFICULTY[String(q.difficulty || '')];
  const isBoss = q.difficulty === 'boss';
  const optionState = (id: string): OptionState => {
    if (rec) {
      if (rightKey ? sameId(id, rightKey) : id === rec.optionId && rec.correct) return 'right';
      if (id === rec.optionId) return 'wrong';
      return 'dim';
    }
    if (hidden.includes(id)) return 'hidden';
    return selected === id ? 'selected' : 'idle';
  };

  return (
    <div className="qz qz-overlay" ref={overlayRef} role="dialog" aria-modal="true" aria-labelledby="qz-question">
      <div className="qz-shell">
        {header}

        {infoMessage && pos === 0 && !answered && (
          <p className="qz-note">
            <Info aria-hidden="true" />
            <span>{infoMessage}</span>
          </p>
        )}

        <AnimatePresence>
          {fresh && rec && !rec.correct && (
            <m.div
              key={`flash-${qi}`}
              className="qz-flash"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={`${qi}-${pos}`}
          className="qz-stage"
          initial={{ opacity: 0, x: 48, rotate: 0.6 }}
          animate={{ opacity: 1, x: 0, rotate: 0 }}
          exit={{ opacity: 0, x: -48, rotate: -0.6, transition: { duration: 0.16, ease: 'easeIn' } }}
          transition={spring.soft}
          // The new heading mounts after the old card leaves; focus it once it is in.
          onAnimationComplete={() => { if (!answered) headingRef.current?.focus({ preventScroll: true }); }}
        >
        <QzPlate
          tab={isBoss ? '!' : '?'}
          shadow={isBoss ? 'var(--b-pink)' : undefined}
          meta={
            <>
              {diff && (
                <span className="qz-chip" data-tone={diff.tone}>
                  {diff.label}
                </span>
              )}
              {(q.topic || q.topicName) && <span className="qz-chip">{q.topic || q.topicName}</span>}
              {q.needsReview && <span className="qz-chip" data-tone="hard">Жауабы тексерілуде</span>}
              <ReportFlag className="qz-report-flag" context={{ itemType: 'question', itemId: q.id, subject: q.subjectId, topic: q.topic || q.topicName, text: questionText(q) }} />
            </>
          }
        >
          <h2 className="qz-question" id="qz-question" ref={headingRef} tabIndex={-1}>
            {questionText(q)}
          </h2>
          {q.diagram && <div className="qz-diagram">{q.diagram}</div>}
          {q.sourceFileName && (
            <p className="qz-source">
              Дереккөз: {q.sourceFileName}
              {q.sourceTopic ? ` · ${q.sourceTopic}` : ''}
            </p>
          )}
        </QzPlate>

        <m.div className="qz-options" role="radiogroup" aria-labelledby="qz-question" variants={list} initial="hidden" animate="show">
          {q.options.map((opt, i) => {
            const state = optionState(opt.id);
            return (
              <m.div key={opt.id} className="qz-option-slot" variants={item} whileTap={answered ? undefined : { scale: 0.97 }}>
                <QzOption
                  letter={LETTERS[i] ?? opt.id}
                  text={opt.text}
                  state={state}
                  fresh={fresh && (state === 'right' || state === 'wrong')}
                  disabled={answered || checking || state === 'hidden'}
                  onSelect={() => pick(i)}
                />
                {state === 'right' && <Burst fire={fresh && rec?.correct ? `${qi}-${pos}` : false} />}
              </m.div>
            );
          })}
        </m.div>
        </m.div>
        </AnimatePresence>

        {!answered && (
          <div className="qz-actions">
            <div className="qz-tools">
              <button type="button" className="qz-tool" onClick={halve} disabled={!canHalve}>
                <Wand2 aria-hidden="true" /> 50/50 <span className="qz-tool-count">{halves}</span>
              </button>
              <button type="button" className="qz-tool" onClick={skip} disabled={!canSkip}>
                <SkipForward aria-hidden="true" /> Кейін
              </button>
            </div>
            <p className="qz-kbd-hint">
              <kbd>1</kbd>–<kbd>5</kbd> немесе <kbd>A</kbd>–<kbd>E</kbd> таңдау · <kbd>Enter</kbd> тексеру
            </p>
          </div>
        )}

        {rec && (
          <m.div
            className="qz-feedback"
            ref={feedbackRef}
            data-tone={rec.correct ? 'right' : 'wrong'}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={spring.soft}
          >
            <div className="qz-feedback-head">
              <span className="qz-stamp" data-tone={rec.correct ? 'right' : 'wrong'} data-fresh={fresh || undefined}>
                {rec.correct ? (isBoss ? 'Boss жеңілді!' : 'Дұрыс!') : 'Қате'}
                {rec.correct && rec.xp > 0 && <FloatUp fire={fresh ? `${qi}-${pos}` : false} className="qz-xp-float">+{rec.xp} XP</FloatUp>}
              </span>
              <p>
                {rec.correct
                  ? `+${rec.xp} XP${streak >= 2 ? ` · комбо ×${streak}` : ''}`
                  : isBoss
                    ? 'Boss оңай берілмейді. Түсіндірмені оқып, келесі жолы жең.'
                    : 'Ештеңе етпейді — түсіндірмені оқы да, әрі қарай.'}
              </p>
            </div>
            {q.explanation && (
              <div className="qz-explain">
                <h4>
                  <Lightbulb aria-hidden="true" /> Неге?
                </h4>
                <p>{q.explanation}</p>
              </div>
            )}
            <AliTutor
              key={`${qi}-${pos}`}
              question={questionText(q)}
              options={q.options.map((o: { text?: string }) => o.text ?? '')}
              correct={q.options.find((o: { id: string }) => sameId(o.id, correctId(q)))?.text ?? correctId(q)}
              chosen={q.options.find((o: { id: string }) => sameId(o.id, rec.optionId))?.text ?? ''}
              explanation={q.explanation}
            />
            {social && <QuizSocial question={q} />}
          </m.div>
        )}

        <div className="qz-dock">
          {answered ? (
            <button type="button" className="b-btn" ref={nextRef} onClick={next}>
              {pos + 1 < queue.length ? 'Келесі сұрақ' : 'Нәтижені көру'} <ArrowRight size={18} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="b-btn" onClick={check} disabled={!selected || checking}>
              {checking ? 'Тексерілуде…' : 'Тексеру'} <Sparkles size={18} aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="qz-visually-hidden" aria-live="polite">
          {announce}
        </p>
      </div>
    </div>
  );
}

/** Discussion under a checked question, plus "send it to a friend". */
function QuizSocial({ question }: { question: Question }) {
  const { addQuestionComment, sendQuestionToFriend, friends } = useApp();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [friendOpen, setFriendOpen] = useState(false);
  const [friendId, setFriendId] = useState<string>(friends?.[0]?.id || '');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const comments: any[] = useMemo(() => question.comments || [], [question.comments]);

  const confused = () => {
    setOpen(true);
    setText((t) => t || 'Түсінбедім: ');
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const submitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addQuestionComment(question.id, text.trim());
    setText('');
  };

  const submitFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendId) return;
    sendQuestionToFriend(question.id, friendId, note);
    setSent(true);
    setNote('');
  };

  return (
    <div className="qz-social">
      <div className="qz-social-row">
        <button type="button" className="qz-tool" onClick={confused}>
          <MessageSquare aria-hidden="true" /> Түсінбедім
        </button>
        <button type="button" className="qz-tool" aria-pressed={open} onClick={() => setOpen((v) => !v)}>
          <MessageSquare aria-hidden="true" /> Талқылау ({comments.length})
        </button>
        {friends?.length > 0 && (
          <button type="button" className="qz-tool" aria-pressed={friendOpen} onClick={() => setFriendOpen((v) => !v)}>
            <Send aria-hidden="true" /> Досыңа жібер
          </button>
        )}
      </div>

      {friendOpen && friends?.length > 0 && (
        <form className="qz-social-row" onSubmit={submitFriend}>
          <select className="qz-select" value={friendId} onChange={(e) => setFriendId(e.target.value)} aria-label="Дос">
            {friends.map((f: any) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <input
            className="qz-input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ескертпе (міндетті емес)"
            aria-label="Ескертпе"
          />
          <button type="submit" className="b-btn b-btn--sm" disabled={sent}>
            {sent ? 'Жіберілді' : 'Жіберу'}
          </button>
        </form>
      )}

      {open && (
        <>
          {comments.length === 0 ? (
            <p className="qz-comment">Әзірге пікір жоқ. Бірінші болып сұрағыңды қалдыр.</p>
          ) : (
            comments.map((c) => (
              <div className="qz-comment" key={c.id}>
                <b>
                  <AvatarFace avatar={c.authorAvatar} /> {c.authorName}
                  <time>{c.timestamp}</time>
                </b>
                {c.text}
              </div>
            ))
          )}
          <form className="qz-social-row" onSubmit={submitComment}>
            <input
              ref={inputRef}
              className="qz-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Пікір немесе сұрақ жаз…"
              aria-label="Пікір"
            />
            <button type="submit" className="b-btn b-btn--sm b-btn--paper" disabled={!text.trim()}>
              Жіберу
            </button>
          </form>
        </>
      )}
    </div>
  );
}
