import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, Calculator as CalculatorIcon, Highlighter, Sigma, StickyNote, X } from 'lucide-react';
import { recordMistakeIntoFsrsLocal } from '../../../lib/fsrsEngine';
import { getQuestion, grade, keyText } from '../bank';
import { SECTION_NAME } from '../blueprint';
import { endBreak, endModule, type ExamModule, type ExamState } from '../exam';
import { useSatText } from '../i18n';
import type { SatProgress } from '../types';
import { Calculator } from '../tools/Calculator';
import { Reference } from '../tools/Reference';
import { canHighlight, useHighlighter } from '../tools/useHighlighter';
import { Layer } from '../ui/Layer';
import { AnswerArea, Stimulus, hasStimulus } from '../ui/QuestionBody';
import { Rex } from '../ui/Rex';
import { Rich } from '../ui/RichText';

const FIVE_MINUTES = 300;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

interface Props {
  initial: ExamState;
  progress: SatProgress;
  save: (state: ExamState) => void;
  onFinish: (state: ExamState) => void;
  onClose: () => void;
}

export function MockRunner({ initial, progress, save, onFinish, onClose }: Props) {
  const { t } = useSatText();
  const [state, setState] = useState<ExamState>(initial);
  const [index, setIndex] = useState(0);
  const [checking, setChecking] = useState(false);
  const [timerHidden, setTimerHidden] = useState(false);
  const [panel, setPanel] = useState<'calc' | 'reference' | null>(null);
  const [marker, setMarker] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [confidenceByQ, setConfidenceByQ] = useState<Record<string, 1 | 2 | 3 | 4 | 5>>({});
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const finished = useRef(false);
  const lastTick = useRef(Date.now());
  const sheet = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const module = state.modules[state.modules.length - 1];
  const id = module.ids[Math.min(index, module.ids.length - 1)];
  const question = getQuestion(id)!;
  const inQuestion = state.phase === 'module' && !checking;
  useHighlighter(sheet, inQuestion ? id : '', marker && inQuestion);

  useEffect(() => save(state), [save, state]);

  // One tick a second. The clock stops while the test is closed: this is practice.
  useEffect(() => {
    if (state.phase === 'done') return;
    // The reference survives moving between questions, so no part of a second is lost.
    const timer = window.setInterval(() => {
      const seconds = Math.floor((Date.now() - lastTick.current) / 1000);
      if (seconds <= 0) return;
      lastTick.current += seconds * 1000;
      setState((current) => {
        const left = Math.max(0, current.left - seconds);
        if (current.phase !== 'module' || checking) return { ...current, left, at: Date.now() };
        const at = current.modules.length - 1;
        const running = current.modules[at];
        const key = running.ids[Math.min(index, running.ids.length - 1)];
        const timed = { ...running, spent: { ...running.spent, [key]: (running.spent[key] ?? 0) + seconds } };
        return { ...current, left, at: Date.now(), modules: current.modules.map((item, i) => (i === at ? timed : item)) };
      });
    }, 500);
    return () => window.clearInterval(timer);
  }, [state.phase, checking, index]);

  const resetView = () => {
    setIndex(0);
    setChecking(false);
    setPanel(null);
    setNoteOpen(false);
    setMarker(false);
  };

  const closeModule = () => {
    const count = state.modules.length;
    // A second tap or a timer firing alongside must not skip a module.
    setState((current) => (current.modules.length === count && current.phase === 'module' && state.phase === 'module' ? endModule(current, progressRef.current) : current));
    resetView();
  };

  const startMath = () => {
    setState((current) => endBreak(current, progressRef.current));
    resetView();
  };

  // Time up moves on by itself.
  useEffect(() => {
    if (state.left > 0) return;
    if (state.phase === 'module') closeModule();
    else if (state.phase === 'break') startMath();
  }, [state.left, state.phase]);

  useEffect(() => {
    if (state.phase !== 'done' || finished.current) return;
    finished.current = true;
    // Automatically push missed Digital SAT questions into the student's FSRS Weakness Hunter
    try {
      for (const mod of state.modules) {
        for (const qid of mod.ids) {
          const q = getQuestion(qid);
          const ans = mod.answers[qid] ?? '';
          if (q && !grade(q, ans)) {
            recordMistakeIntoFsrsLocal('guest', {
              id: `sat-${q.id}`,
              exam: 'sat',
              subjectId: `sat_${q.section}`,
              subjectLabel: `Digital SAT (${q.section === 'math' ? 'Math' : 'Reading & Writing'})`,
              topic: q.skill,
              prompt: q.stem,
              answer: keyText(q),
              explanation: q.explain,
              confidence: confidenceByQ[qid] ?? 2,
              responseTimeMs: (mod.spent[qid] ?? 30) * 1000,
            });
          }
        }
      }
    } catch { /* non-blocking */ }
    onFinish(state);
  }, [state, onFinish, confidenceByQ]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [index, checking, state.modules.length]);

  const patch = (change: (current: ExamModule) => Partial<ExamModule>) =>
    setState((current) => ({
      ...current,
      modules: current.modules.map((item, i) => (i === current.modules.length - 1 ? { ...item, ...change(item) } : item)),
    }));

  const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter((value) => value !== item) : [...list, item]);
  const flagged = module.flags.includes(id);
  const empty = module.ids.filter((key) => !module.answers[key]).length;
  const number = state.modules.length % 2 ? 1 : 2;
  const title = `${SECTION_NAME[module.section]}, ${t('module')} ${number}`;

  return (
    <Layer label={title} onClose={onClose}>
      {(close) => (
        <>
          <header className="st-bar st-bar--exam">
            <p className="st-exam-title">{state.phase === 'break' ? t('breakTitle') : title}</p>
            {state.phase === 'module' && (
              <div className="st-timer" data-low={state.left <= FIVE_MINUTES}>
                <b role="timer">{timerHidden && state.left > FIVE_MINUTES ? '--:--' : clock(state.left)}</b>
                {state.left > FIVE_MINUTES && (
                  <button type="button" onClick={() => setTimerHidden(!timerHidden)}>{timerHidden ? t('showTimer') : t('hideTimer')}</button>
                )}
              </div>
            )}
            <button type="button" className="st-link" onClick={close}>
              <X aria-hidden="true" />
              <span className="st-wide">{t('saveExit')}</span>
              <span className="st-sr">{t('saveExit')}</span>
            </button>
          </header>

          {inQuestion && (
            <div className="st-tools">
              <button type="button" aria-pressed={flagged} onClick={() => patch((current) => ({ flags: toggle(current.flags, id) }))}>
                <Bookmark aria-hidden="true" /><span>{t('flag')}</span>
              </button>
              {canHighlight() && (
                <button type="button" aria-pressed={marker} title={t('highlightHint')} onClick={() => setMarker(!marker)}>
                  <Highlighter aria-hidden="true" /><span>{t('highlight')}</span>
                </button>
              )}
              <button type="button" aria-pressed={noteOpen} onClick={() => setNoteOpen(!noteOpen)}>
                <StickyNote aria-hidden="true" /><span>{t('note')}</span>
              </button>
              {module.section === 'math' && (
                <>
                  <button type="button" aria-pressed={panel === 'calc'} onClick={() => setPanel(panel === 'calc' ? null : 'calc')}>
                    <CalculatorIcon aria-hidden="true" /><span>{t('calculator')}</span>
                  </button>
                  <button type="button" aria-pressed={panel === 'reference'} onClick={() => setPanel(panel === 'reference' ? null : 'reference')}>
                    <Sigma aria-hidden="true" /><span>{t('reference')}</span>
                  </button>
                </>
              )}
            </div>
          )}

          {state.phase === 'module' && state.left <= FIVE_MINUTES && state.left > FIVE_MINUTES - 8 && (
            <p className="st-alert" role="alert">{t('fiveLeft')}</p>
          )}

          <div className="st-scroll" ref={scroller}>
            {state.phase === 'break' && (
              <div className="st-centre">
                <Rex mood="sleep" size={180} />
                <p className="st-break-clock">{clock(state.left)}</p>
                <p>{t('breakText')}</p>
                <button type="button" className="st-btn" onClick={startMath}>{t('endBreak')}</button>
              </div>
            )}

            {inQuestion && (
              <article className="st-sheet" ref={sheet} data-split={hasStimulus(question)} data-marker={marker}>
                <Stimulus question={question} />
                <div className="st-work">
                  <p className="st-qnum">{index + 1}</p>
                  <p className="st-stem" lang="en"><Rich text={question.stem} /></p>
                  <AnswerArea
                    question={question}
                    value={module.answers[id] ?? ''}
                    onChange={(value) => patch((current) => ({ answers: { ...current.answers, [id]: value } }))}
                    crossed={module.crossed[id] ?? []}
                    onCross={(choice) => patch((current) => ({ crossed: { ...current.crossed, [id]: toggle(current.crossed[id] ?? [], choice) } }))}
                  />
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 10, fontSize: 12, color: '#475569' }}>
                    <span style={{ fontWeight: 700 }}>Confidence:</span>
                    {([
                      [1, 'Guess'],
                      [3, 'Unsure'],
                      [5, 'Sure'],
                    ] as const).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setConfidenceByQ((prev) => ({ ...prev, [id]: val }))}
                        style={{
                          padding: '3px 9px',
                          borderRadius: 999,
                          border: '1px solid #cbd5e1',
                          background: (confidenceByQ[id] ?? 3) === val ? '#0f172a' : '#fff',
                          color: (confidenceByQ[id] ?? 3) === val ? '#fff' : '#334155',
                          fontWeight: 700,
                          fontSize: 11.5,
                          cursor: 'pointer',
                        }}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  {noteOpen && (
                    <textarea
                      className="st-note"
                      maxLength={300}
                      aria-label={t('note')}
                      placeholder={t('notePlaceholder')}
                      value={module.notes[id] ?? ''}
                      onChange={(event) => {
                        const text = event.target.value;
                        patch((current) => ({ notes: { ...current.notes, [id]: text } }));
                      }}
                    />
                  )}
                </div>
              </article>
            )}

            {state.phase === 'module' && checking && (
              <div className="st-centre st-check">
                <h2>{t('checkWork')}</h2>
                <p>{t('checkWorkText')}</p>
                <p className="st-muted">{empty} {t('unanswered')}, {module.flags.length} {t('flagged')}</p>
                <div className="st-map">
                  {module.ids.map((key, i) => (
                    <button
                      key={key}
                      type="button"
                      data-answered={!!module.answers[key]}
                      data-flag={module.flags.includes(key)}
                      aria-label={`${t('questionOf')} ${i + 1}`}
                      onClick={() => {
                        setIndex(i);
                        setChecking(false);
                      }}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                {empty > 0 && <p className="st-hand">{t('guessNote')}</p>}
                <button type="button" className="st-btn" onClick={closeModule}>{t('submitModule')}</button>
              </div>
            )}
          </div>

          {inQuestion && panel === 'calc' && <Calculator onClose={() => setPanel(null)} />}
          {inQuestion && panel === 'reference' && <Reference onClose={() => setPanel(null)} />}

          {state.phase === 'module' && (
            <footer className="st-foot st-foot--exam">
              <button type="button" className="st-counter" aria-pressed={checking} onClick={() => setChecking(!checking)}>
                {index + 1} / {module.ids.length}
              </button>
              <button
                type="button"
                className="st-btn st-btn--plain"
                disabled={index === 0 && !checking}
                onClick={() => (checking ? setChecking(false) : setIndex(index - 1))}
              >
                {t('back')}
              </button>
              {!checking && (
                <button type="button" className="st-btn" onClick={() => (index + 1 < module.ids.length ? setIndex(index + 1) : setChecking(true))}>
                  {t('forward')}
                </button>
              )}
            </footer>
          )}
        </>
      )}
    </Layer>
  );
}
