import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, HeartPulse, Play, RotateCcw, Square, Zap } from 'lucide-react';
import { BreakCard } from './BreakCard';
import { loadLogs, pick, saveLog, type PulseLog } from './calm';
import { PulseEngine, statusText, type LiveState } from './engine';
import { usePulseText } from './i18n';
import { PulseMonitor, useBeat } from './PulseMonitor';
import { analyze, compareStress, isTrusted, type PulseReading, type Sample } from './signal';
import './pulse.css';

const REST_S = 30;
const TASK_S = 30;
type Phase = 'idle' | 'rest' | 'task' | 'done';
type Failure = 'fingerLost' | 'noisy';
interface Outcome { rest: PulseReading; task: PulseReading; deltaBpm: number; deltaRmssd: number | null; stressed: boolean }

const fmt = (v: number | null | undefined, d = 0) => (v == null ? '–' : v.toFixed(d).replace('.', ','));
const problem = () => `${12 + Math.floor(Math.random() * 28)} × ${3 + Math.floor(Math.random() * 7)} = ?`;

/** ҰБТ tab: live pulse from the camera and a 60-second stress test (rest, then mental arithmetic). */
export function PulseLab() {
  const [t] = usePulseText();
  const engine = useMemo(() => new PulseEngine(), []);
  const [live, setLive] = useState<LiveState>(engine.state);
  const [beat, fireBeat] = useBeat();
  const [phase, setPhase] = useState<Phase>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [task, setTask] = useState('');
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [failed, setFailed] = useState<Failure | null>(null);
  const [logs, setLogs] = useState<PulseLog[]>(loadLogs);
  const [breakOpen, setBreakOpen] = useState(false);
  const [cheerIndex, setCheerIndex] = useState(0);
  const phaseRef = useRef<Phase>('idle');
  const started = useRef(0);
  const samples = useRef<{ rest: Sample[]; task: Sample[] }>({ rest: [], task: [] });

  const goPhase = (p: Phase) => { phaseRef.current = p; setPhase(p); started.current = performance.now(); setElapsed(0); };

  useEffect(() => engine.subscribe(setLive), [engine]);
  useEffect(() => {
    // The demo heart follows the test: calm and variable at rest, faster and steadier under load.
    engine.demoHeart = (now) => {
      if (phaseRef.current === 'rest') return { bpm: 70, jitter: 40 };
      if (phaseRef.current === 'task') return { bpm: 70 + 20 * Math.min(1, (now - started.current) / 6000), jitter: 12 };
      return { bpm: 72, jitter: 35 };
    };
    engine.onSample = (s) => { const p = phaseRef.current; if (p === 'rest' || p === 'task') samples.current[p].push(s); };
    engine.onFingerLost = () => {
      if (phaseRef.current === 'rest' || phaseRef.current === 'task') { goPhase('idle'); setFailed('fingerLost'); }
    };
    return () => engine.stop();
  }, [engine]);

  useEffect(() => {
    if (phase !== 'rest' && phase !== 'task') return;
    const tick = window.setInterval(() => {
      const s = (performance.now() - started.current) / 1000;
      setElapsed(s);
      if (phaseRef.current === 'rest' && s >= REST_S) { goPhase('task'); setTask(problem()); }
      else if (phaseRef.current === 'task' && s >= TASK_S) finish();
    }, 200);
    const tasks = phase === 'task' ? window.setInterval(() => setTask(problem()), 4000) : 0;
    return () => { window.clearInterval(tick); window.clearInterval(tasks); };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    setFailed(null); setOutcome(null); setBreakOpen(false);
    samples.current = { rest: [], task: [] };
    goPhase('rest');
  };
  const skipFirst = (list: Sample[], ms: number) => (list.length ? list.filter((s) => s.t - list[0].t >= ms) : list);
  const finish = () => {
    const rest = analyze(skipFirst(samples.current.rest, 3000));
    const tsk = analyze(skipFirst(samples.current.task, 2000));
    if (!isTrusted(rest, 0.3) || !isTrusted(tsk, 0.3)) { goPhase('idle'); setFailed('noisy'); return; }
    const cmp = compareStress(rest, tsk);
    setOutcome({ rest, task: tsk, ...cmp });
    setBreakOpen(cmp.stressed);
    setCheerIndex(Math.floor(Math.random() * t.cheers.length));
    setLogs(saveLog({ at: new Date().toISOString(), rest: Math.round(rest.bpm), task: Math.round(tsk.bpm), restRmssd: rest.rmssd, taskRmssd: tsk.rmssd }));
    goPhase('done');
  };

  const running = phase === 'rest' || phase === 'task';
  const ready = !!live.source && !!live.bpm;
  const progress = running ? Math.min(1, elapsed / (phase === 'rest' ? REST_S : TASK_S)) : 0;
  const chip = live.source === 'demo' ? 'demo' : live.quality === 'good' ? 'good' : live.quality === 'medium' || live.quality === 'checking' || live.quality === 'collecting' ? 'mid' : live.source ? 'low' : 'idle';
  const day = (iso: string, opts?: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleDateString(t.dateLocale, opts);

  return (
    <section className="pl" aria-label={t.lab.aria}>
      <article className="ln-card pl-live">
        <header className="pl-head">
          <span className="pl-eyebrow"><HeartPulse size={14} aria-hidden="true" /> {t.lab.eyebrow}</span>
          <h2>{t.lab.title}</h2>
          <p>{t.lab.lead}</p>
        </header>

        <div className="pl-monitor">
          <PulseMonitor engine={engine} onBeat={fireBeat} />
          {!live.source && <span className="pl-sample">{t.lab.sample}</span>}
        </div>

        <div className="pl-readout">
          <div className="pl-bpm">
            <HeartPulse size={26} aria-hidden="true" className="pl-heart" data-beat={beat || undefined} />
            <strong>{live.bpm ? Math.round(live.bpm) : '–'}</strong>
            <small>{t.unit}</small>
          </div>
          <div className="pl-status" aria-live="polite">
            <span className="pl-chip" data-tone={chip}>{live.source === 'demo' ? t.demoChip : t.quality[live.quality]}{live.source === 'camera' && live.torch ? t.torch : ''}</span>
            <p data-error={live.error ? true : undefined}>{statusText(live, t)}</p>
          </div>
        </div>

        <div className="pl-actions">
          <button type="button" className="ln-btn" onClick={() => { setFailed(null); void engine.startCamera(); }} disabled={running}>
            <Camera size={18} aria-hidden="true" /> {live.source === 'camera' ? t.lab.camRestart : t.lab.camOn}
          </button>
          <button type="button" className="ln-btn ln-btn--ghost" onClick={() => { setFailed(null); engine.startDemo(); }} disabled={running}>
            <Zap size={18} aria-hidden="true" /> {t.lab.demo}
          </button>
          {live.source && (
            <button type="button" className="ln-btn ln-btn--ghost" onClick={() => { goPhase('idle'); engine.stop(); }}>
              <Square size={16} aria-hidden="true" /> {t.lab.stop}
            </button>
          )}
        </div>
      </article>

      <article className="ln-card pl-test" data-phase={phase}>
        <div className="pl-test-head">
          <h3>{t.lab.testTitle}</h3>
          <ol className="pl-steps" aria-label={t.lab.stepsAria}>
            <li data-on={phase === 'rest' || undefined} data-past={phase === 'task' || phase === 'done' || undefined}><b>1</b> {t.lab.step1}</li>
            <li data-on={phase === 'task' || undefined} data-past={phase === 'done' || undefined}><b>2</b> {t.lab.step2}</li>
          </ol>
        </div>

        {phase === 'idle' && (
          <div className="pl-intro">
            <p>{t.lab.intro}</p>
            {failed && <p className="pl-warn">{t.lab[failed]}</p>}
            <button type="button" className="ln-btn ln-btn--wide" onClick={start} disabled={!ready}>
              <Play size={18} aria-hidden="true" /> {t.lab.start}
            </button>
            <small className="pl-hint">{ready ? t.lab.hintReady : t.lab.hintWait}</small>
          </div>
        )}

        {running && (
          <div className="pl-run">
            <div className="pl-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}><i style={{ width: `${progress * 100}%` }} /></div>
            <div className="pl-stage">
              {phase === 'rest'
                ? <><div className="pl-calm-orb" aria-hidden="true" /><p>{t.lab.restCue}</p></>
                : <><output className="pl-task">{task}</output><p>{t.lab.taskCue}</p></>}
            </div>
            <div className="pl-run-foot">
              <span>{t.lab.left(Math.max(0, Math.ceil((phase === 'rest' ? REST_S : TASK_S) - elapsed)))}</span>
              <button type="button" className="ln-btn ln-btn--ghost" onClick={() => goPhase('idle')}>{t.lab.cancel}</button>
            </div>
          </div>
        )}

        {phase === 'done' && outcome && (
          <div className="pl-result">
            <div className="pl-compare">
              <div><small>{t.lab.rest}</small><strong>{fmt(outcome.rest.bpm)}</strong></div>
              <span className="pl-delta" data-up={outcome.deltaBpm >= 5 || undefined}>{outcome.deltaBpm >= 0 ? '+' : '−'}{fmt(Math.abs(outcome.deltaBpm))}</span>
              <div><small>{t.lab.load}</small><strong>{fmt(outcome.task.bpm)}</strong></div>
            </div>
            <p className="pl-hrv">{t.lab.hrv} <b>{fmt(outcome.rest.rmssd)} → {fmt(outcome.task.rmssd)} мс</b>
              {outcome.deltaRmssd != null && Math.abs(outcome.deltaRmssd) >= 25 && <> · {outcome.deltaRmssd < 0 ? t.lab.hrvDown : t.lab.hrvUp} ~{fmt(Math.abs(outcome.deltaRmssd))}%</>}
            </p>
            <p className="pl-verdict">{outcome.stressed ? t.lab.stressed(fmt(outcome.deltaBpm)) : t.lab.calm(t.cheers[cheerIndex] ?? pick(t.cheers))}</p>
            {breakOpen && <BreakCard onDone={() => setBreakOpen(false)} doneLabel={t.lab.ok} />}
            {!breakOpen && outcome.stressed && (
              <button type="button" className="ln-btn ln-btn--ghost" onClick={() => setBreakOpen(true)}>{t.lab.breathe}</button>
            )}
            <button type="button" className="ln-btn" onClick={start} disabled={!ready}><RotateCcw size={18} aria-hidden="true" /> {t.lab.again}</button>
          </div>
        )}
      </article>

      <article className="ln-card pl-history">
        <h3>{t.lab.historyTitle}</h3>
        {logs.length ? (
          <>
            <div className="pl-bars" role="img" aria-label={`${t.lab.historyAria}: ${logs.slice(0, 8).map((l) => `${l.rest}→${l.task}`).join(', ')}`}>
              {logs.slice(0, 8).reverse().map((l) => (
                <div key={l.at} className="pl-barcol" title={day(l.at)}>
                  <b>+{Math.max(0, l.task - l.rest)}</b>
                  <div className="pl-barpair">
                    <i data-k="rest" style={{ height: `${Math.max(8, ((l.rest - 45) / 95) * 100)}%` }} />
                    <i data-k="task" style={{ height: `${Math.max(8, ((l.task - 45) / 95) * 100)}%` }} />
                  </div>
                  <small>{day(l.at, { day: 'numeric', month: 'short' })}</small>
                </div>
              ))}
            </div>
            <p className="pl-legend"><span data-k="rest">{t.lab.legendRest}</span><span data-k="task">{t.lab.legendTask}</span></p>
            <p className="pl-muted">{t.lab.historyNote(logs[0].rest)}</p>
          </>
        ) : (
          <p className="pl-muted">{t.lab.historyEmpty}</p>
        )}
      </article>

      <details className="ln-card pl-how">
        <summary>{t.lab.howTitle}</summary>
        <ol>
          {t.lab.how.map(([head, body]) => <li key={head}><b>{head}</b> {body}</li>)}
        </ol>
        <p className="pl-muted">{t.lab.limits}</p>
      </details>
    </section>
  );
}
