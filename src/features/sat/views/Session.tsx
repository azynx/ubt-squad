import React, { useEffect, useRef, useState } from 'react';
import { Calculator as CalculatorIcon, Flame, X } from 'lucide-react';
import { memeFinale, memeReaction } from '../../memes/memeBus';
import { getQuestion, grade } from '../bank';
import { SKILL_NAME } from '../blueprint';
import { MARGIN, type RexMood } from '../data/margins';
import { useSatText } from '../i18n';
import { pickNext, similar, type Wish } from '../practice';
import type { Attempt, MissReason, Mode, Question, SatProgress } from '../types';
import type { UpdateSat } from '../useSatProgress';
import { Calculator } from '../tools/Calculator';
import { Feedback } from '../ui/Feedback';
import { Layer } from '../ui/Layer';
import { AnswerArea, Stimulus, hasStimulus, useCrossOut } from '../ui/QuestionBody';
import { MarginNote, Rex } from '../ui/Rex';
import { Rich } from '../ui/RichText';

export interface SessionPlan {
  mode: Mode;
  /** A fixed list, or questions picked one by one from `wish`. */
  ids?: string[];
  wish?: Wish;
  /** 0 means no limit. */
  count: number;
}

interface Props {
  plan: SessionPlan;
  progress: SatProgress;
  update: UpdateSat;
  onClose: () => void;
  onAgain?: () => void;
  onAskHall: (questionId: string) => void;
  onDone?: (answers: Record<string, string>) => void;
}

const REST_AFTER = 25 * 60_000;
const SLOW_MS: Record<Question['section'], number> = { rw: 100_000, math: 130_000 };
const DOTS: Record<Question['difficulty'], 'easy' | 'medium' | 'hard'> = { 1: 'easy', 2: 'medium', 3: 'hard' };
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

interface Checked {
  ok: boolean;
  note: string;
  mood: RexMood;
}

export function Session({ plan, progress, update, onClose, onAgain, onAskHall, onDone }: Props) {
  const { t } = useSatText();
  const used = useRef(new Set<string>());
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const [question, setQuestion] = useState<Question>(() =>
    (plan.ids?.length ? getQuestion(plan.ids[0]) : null) ?? pickNext(progress, plan.wish ?? {}, used.current));
  const [value, setValue] = useState('');
  const [sure, setSure] = useState(false);
  const [checked, setChecked] = useState<Checked | null>(null);
  const [done, setDone] = useState<Attempt[]>([]);
  const [combo, setCombo] = useState(0);
  const [phase, setPhase] = useState<'question' | 'rest' | 'summary'>('question');
  const [tool, setTool] = useState(false);
  const [crossed, cross] = useCrossOut(question.id);
  const startedAt = useRef(Date.now());
  const shownAt = useRef(Date.now());
  const rested = useRef(false);
  const scroller = useRef<HTMLDivElement>(null);
  const feedback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    used.current.add(question.id);
    shownAt.current = Date.now();
    scroller.current?.scrollTo({ top: 0 });
  }, [question]);

  useEffect(() => {
    if (checked) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [checked]);

  const total = plan.ids?.length ?? plan.count;
  const last = total > 0 && done.length >= total;
  // A placement or the daily five is a measurement: no jokes and no answers until the end.
  const silent = plan.mode === 'placement' || plan.mode === 'daily';

  const finish = (all: Attempt[]) => {
    setPhase('summary');
    if (all.length >= 5) memeFinale(all.filter((attempt) => attempt.ok).length / all.length);
    onDone?.(Object.fromEntries(all.map((attempt) => [attempt.q, attempt.a])));
  };

  const show = (next: Question) => {
    setQuestion(next);
    setValue('');
    setSure(false);
    setChecked(null);
  };

  const advance = (all: Attempt[]) => {
    if (total > 0 && all.length >= total) return finish(all);
    if (!total && !rested.current && Date.now() - startedAt.current >= REST_AFTER) {
      rested.current = true;
      setPhase('rest');
      return;
    }
    const planned = plan.ids ? getQuestion(plan.ids[all.length]) : null;
    show(planned ?? pickNext(progressRef.current, plan.wish ?? {}, used.current));
  };

  const check = () => {
    if (!value || checked) return;
    const ok = grade(question, value);
    const ms = Math.min(3_600_000, Date.now() - shownAt.current);
    const attempt: Attempt = { q: question.id, at: Date.now(), ok, a: value, ms, mode: plan.mode, ...(sure ? { sure: true } : {}) };
    const all = [...done, attempt];
    setDone(all);
    update((current) => ({ ...current, attempts: [...current.attempts, attempt] }));
    if (silent) return advance(all);

    const run = ok ? combo + 1 : 0;
    setCombo(run);
    const kind = !ok && sure ? 'blind' : !ok ? 'wrong' : run >= 3 && run % 3 === 0 ? 'streak' : ms > SLOW_MS[question.section] ? 'slow' : 'right';
    const mood: RexMood = !ok ? 'shock' : kind === 'streak' ? 'proud' : kind === 'slow' ? 'sleep' : 'calm';
    setChecked({ ok, note: pick(MARGIN[kind]), mood });
    // The explanation is the point, so memes stay in the corner except on a streak.
    memeReaction(ok ? 'right' : 'wrong', ok && run > 0 && run % 5 === 0 ? 'full' : 'toast');
  };

  // Letters or digits pick, Enter checks and moves on.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (phase !== 'question' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement;
      const typing = target.closest('input, textarea, select, .st-calc');
      if (event.key === 'Enter') {
        const otherButton = target.closest('button') && !target.closest('.st-option-pick');
        if (otherButton || target.closest('.st-calc, textarea')) return;
        event.preventDefault();
        if (checked) advance(done);
        else check();
      } else if (!typing && !checked && question.options) {
        const index = Math.max('abcd'.indexOf(event.key.toLowerCase()), '1234'.indexOf(event.key));
        if (event.key.length === 1 && index >= 0) setValue(question.options[index].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const setReason = (reason: MissReason) =>
    update((current) => ({ ...current, reasons: { ...current.reasons, [question.id]: { reason, at: Date.now() } } }));

  const right = done.filter((attempt) => attempt.ok).length;

  return (
    <Layer label={SKILL_NAME[question.skill]} onClose={onClose}>
      {(close) => (
        <>
          <header className="st-bar">
            <button type="button" className="st-icon" onClick={close} aria-label={t('exit')}><X aria-hidden="true" /></button>
            <div className="st-bar-progress">
              {total > 0 ? (
                <div className="st-dots" role="img" aria-label={`${done.length} / ${total}`}>
                  {Array.from({ length: total }, (_, i) => {
                    const state = i < done.length ? (silent ? 'done' : done[i].ok ? 'right' : 'wrong') : i === done.length && phase === 'question' ? 'now' : 'todo';
                    return <span key={i} data-state={state} />;
                  })}
                </div>
              ) : (
                <p className="st-bar-count"><b>{right}</b> / {done.length}</p>
              )}
            </div>
            {combo >= 2 && (
              <p className="st-combo" key={combo}>
                <Flame aria-hidden="true" />
                <b>{combo}</b> <span>{t('combo')}</span>
              </p>
            )}
            {question.section === 'math' && phase === 'question' && (
              <button type="button" className="st-icon" aria-pressed={tool} onClick={() => setTool(!tool)} aria-label={t('calculator')}>
                <CalculatorIcon aria-hidden="true" />
              </button>
            )}
          </header>

          <div className="st-scroll" ref={scroller}>
            {phase === 'question' && (
              <article className="st-sheet" data-split={hasStimulus(question)}>
                <Stimulus question={question} />
                <div className="st-work">
                  <p className="st-skill">
                    <span lang="en">{SKILL_NAME[question.skill]}</span>
                    <span className="st-level" data-level={question.difficulty}>{t(DOTS[question.difficulty])}</span>
                  </p>
                  <p className="st-stem" lang="en"><Rich text={question.stem} /></p>
                  <AnswerArea
                    question={question}
                    value={value}
                    onChange={setValue}
                    crossed={crossed}
                    onCross={cross}
                    verdict={checked ? { ok: checked.ok } : undefined}
                  />
                  {!checked && !silent && (
                    <label className="st-sure">
                      <input type="checkbox" checked={sure} onChange={(event) => setSure(event.target.checked)} />
                      <span>{t('sure')}<small>{t('sureHint')}</small></span>
                    </label>
                  )}
                  {checked && (
                    <div ref={feedback}>
                      <Feedback
                        key={question.id}
                        question={question}
                        answer={value}
                        ok={checked.ok}
                        note={checked.note}
                        mood={checked.mood}
                        reason={progress.reasons[question.id]?.reason}
                        onReason={setReason}
                        onSimilar={total === 0 ? () => show(similar(progressRef.current, question, used.current)) : undefined}
                        onAskHall={() => onAskHall(question.id)}
                      />
                    </div>
                  )}
                </div>
              </article>
            )}

            {phase === 'rest' && (
              <div className="st-centre">
                <Rex mood="sleep" size={190} />
                <h2>{t('restTitle')}</h2>
                <p className="st-hand" lang="en">{pick(MARGIN.rest)}</p>
                <div className="st-actions">
                  <button type="button" className="st-btn" onClick={() => finish(done)}>{t('restStop')}</button>
                  <button
                    type="button"
                    className="st-btn st-btn--plain"
                    onClick={() => {
                      setPhase('question');
                      show(pickNext(progressRef.current, plan.wish ?? {}, used.current));
                    }}
                  >
                    {t('restGo')}
                  </button>
                </div>
              </div>
            )}

            {phase === 'summary' && <Summary done={done} onAgain={onAgain} close={close} />}
          </div>

          {tool && question.section === 'math' && phase === 'question' && <Calculator onClose={() => setTool(false)} />}

          {phase === 'question' && (
            <footer className="st-foot">
              {!total && done.length > 0 && (
                <button type="button" className="st-btn st-btn--plain" onClick={() => finish(done)}>{t('finishSet')}</button>
              )}
              {!checked && !total && (
                <button type="button" className="st-btn st-btn--plain" onClick={() => show(pickNext(progressRef.current, plan.wish ?? {}, used.current))}>
                  {t('skip')}
                </button>
              )}
              {checked ? (
                <button type="button" className="st-btn" onClick={() => advance(done)}>{last ? t('finishSet') : t('next')}</button>
              ) : (
                <button type="button" className="st-btn" disabled={!value} onClick={check}>{silent ? t('forward') : t('check')}</button>
              )}
            </footer>
          )}
        </>
      )}
    </Layer>
  );
}

function Summary({ done, onAgain, close }: { done: Attempt[]; onAgain?: () => void; close: () => void }) {
  const { t } = useSatText();
  if (!done.length) return <div className="st-centre"><p>{t('nothingHere')}</p></div>;
  const right = done.filter((attempt) => attempt.ok).length;
  const seconds = Math.round(done.reduce((sum, attempt) => sum + attempt.ms, 0) / done.length / 1000);
  const blind = done.filter((attempt) => attempt.sure && !attempt.ok).length;
  const strong = right / done.length >= 0.7;
  return (
    <div className="st-centre st-summary">
      <h2>{t('resultTitle')}</h2>
      <p className="st-summary-score"><b>{right}</b><span>/ {done.length} {t('resultOf')}</span></p>
      <div className="st-summary-sheet" aria-hidden="true">
        {done.map((attempt, i) => <span key={`${attempt.q}-${i}`} data-state={attempt.ok ? 'right' : 'wrong'}>{i + 1}</span>)}
      </div>
      <p className="st-muted">
        {seconds} {t('resultPerQ')}
        {blind > 0 && <>, {blind} {t('resultBlind')}</>}
      </p>
      <MarginNote text={pick(strong ? MARGIN.streak : MARGIN.idle)} mood={strong ? 'proud' : 'focus'} size={120} />
      <ol className="st-summary-list">
        {done.map((attempt, i) => {
          const question = getQuestion(attempt.q)!;
          return (
            <li key={`${attempt.q}-${i}`}>
              <details>
                <summary>
                  <span className="st-tick" data-ok={attempt.ok} aria-hidden="true" />
                  <span lang="en">{SKILL_NAME[question.skill]}</span>
                </summary>
                <p className="st-stem" lang="en"><Rich text={question.stem} /></p>
                <p lang="en"><b>{question.answer}.</b> <Rich text={question.explain} /></p>
              </details>
            </li>
          );
        })}
      </ol>
      <div className="st-actions">
        {onAgain && <button type="button" className="st-btn" onClick={onAgain}>{t('again')}</button>}
        <button type="button" className="st-btn st-btn--plain" onClick={close}>{t('backHome')}</button>
      </div>
    </div>
  );
}
