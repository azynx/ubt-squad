import React, { useEffect, useMemo, useState } from 'react';
import { Camera, HeartPulse, RotateCcw, Zap } from 'lucide-react';
import { BreakCard } from './BreakCard';
import { loadBaseline, pulseLevel, type PulseLevel } from './calm';
import { PulseEngine, statusText, type CameraError, type LiveState } from './engine';
import { usePulseText } from './i18n';
import { PulseMonitor, useBeat } from './PulseMonitor';
import './pulse.css';

const MEASURE_S = 12; // seconds of steady signal before the reading counts
const GIVE_UP_S = 35;

type Step = 'intro' | 'measure' | 'result' | 'break' | 'failed';
export interface PulseCheck { bpm: number; level: PulseLevel }

/**
 * Pulse check inside a mock ҰБТ: a 12-second reading compared with the student's resting pulse.
 * A high pulse opens a one-minute break with a meme and paced breathing. The exam timer keeps running, as on the real day.
 */
export function ExamPulse({ onResult, onClose }: { onResult: (r: PulseCheck) => void; onClose: () => void }) {
  const [t] = usePulseText();
  const engine = useMemo(() => new PulseEngine(), []);
  const baseline = useMemo(loadBaseline, []);
  const [live, setLive] = useState<LiveState>(engine.state);
  const [beat, fireBeat] = useBeat();
  const [step, setStep] = useState<Step>('intro');
  const [result, setResult] = useState<PulseCheck | null>(null);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [demo, setDemo] = useState(false);
  const [failReason, setFailReason] = useState<CameraError | null>(null);
  const [cheerIndex] = useState(() => Math.floor(Math.random() * t.cheers.length));

  useEffect(() => engine.subscribe(setLive), [engine]);
  useEffect(() => () => engine.stop(), [engine]);

  const begin = (useDemo: boolean) => {
    setResult(null); setFailReason(null); setDemo(useDemo); setStep('measure'); setStartedAt(performance.now());
    if (useDemo) { engine.demoHeart = () => ({ bpm: 104, jitter: 10 }); engine.startDemo(); }
    else void engine.startCamera();
  };

  useEffect(() => {
    if (step !== 'measure') return;
    const timer = window.setInterval(() => {
      setNow(performance.now());
      const s = engine.state;
      if (s.bpm && s.collected >= MEASURE_S) {
        const r = engine.readLast(10000);
        if (r) {
          const check = { bpm: Math.round(r.bpm), level: pulseLevel(r.bpm, baseline) };
          engine.stop();
          setResult(check); onResult(check);
          setStep(check.level === 'high' ? 'break' : 'result');
          return;
        }
      }
      if ((performance.now() - startedAt) / 1000 > GIVE_UP_S || s.error) { setFailReason(s.error); engine.stop(); setStep('failed'); }
    }, 300);
    return () => window.clearInterval(timer);
  }, [step, engine, baseline, startedAt, onResult]);

  const pct = step === 'measure' ? Math.min(1, live.bpm ? live.collected / MEASURE_S : live.collected / (MEASURE_S * 2)) : 0;
  const waited = Math.max(0, (now - startedAt) / 1000);

  return (
    <div className="xp">
      {step === 'intro' && (
        <div className="xp-intro">
          <div className="xp-hero" aria-hidden="true"><HeartPulse size={34} /></div>
          <p><b>{t.exam.introStrong}</b> {t.exam.intro}</p>
          <p className="xp-muted">{baseline ? t.exam.baseline(baseline) : t.exam.noBaseline} {t.exam.timer}</p>
          <div className="xp-actions">
            <button type="button" className="xp-btn" data-main onClick={() => begin(false)}><Camera size={18} aria-hidden="true" /> {t.exam.measure}</button>
            <button type="button" className="xp-btn" onClick={() => begin(true)} title={t.exam.demoTitle}><Zap size={18} aria-hidden="true" /> {t.exam.demo}</button>
          </div>
        </div>
      )}

      {step === 'measure' && (
        <div className="xp-measure">
          <PulseMonitor engine={engine} onBeat={fireBeat} compact />
          <div className="xp-live">
            <div className="xp-ring" style={{ '--p': pct } as React.CSSProperties}>
              <HeartPulse size={18} aria-hidden="true" data-beat={beat || undefined} />
              <strong>{live.bpm ? Math.round(live.bpm) : '–'}</strong>
            </div>
            <p aria-live="polite">{live.source === 'demo' ? t.exam.demoLive : statusText(live, t)}{waited > 20 && !live.bpm ? t.exam.moveHint : ''}</p>
          </div>
          <button type="button" className="xp-btn" onClick={() => { engine.stop(); setStep('intro'); }}>{t.exam.cancel}</button>
        </div>
      )}

      {step === 'result' && result && (
        <div className="xp-result" data-level={result.level}>
          <div className="xp-big"><strong>{result.bpm}</strong><small>{t.unit}{baseline ? t.exam.atRest(baseline) : ''}</small></div>
          <h4>{t.levels[result.level].title}</h4>
          <p>{result.level === 'calm' ? t.cheers[cheerIndex] : t.levels[result.level].text}</p>
          <div className="xp-actions">
            {result.level === 'tense' && <button type="button" className="xp-btn" onClick={() => setStep('break')}>{t.exam.breathe}</button>}
            <button type="button" className="xp-btn" data-main onClick={onClose}>{t.exam.back}</button>
          </div>
        </div>
      )}

      {step === 'break' && result && (
        <div className="xp-break" data-level={result.level}>
          <p className="xp-break-head"><b>{result.bpm} {t.unit}.</b> {t.levels[result.level].text}</p>
          <BreakCard onDone={onClose} doneLabel={t.exam.back} />
          <button type="button" className="xp-link" onClick={() => begin(demo)}><RotateCcw size={14} aria-hidden="true" /> {t.exam.remeasure}</button>
        </div>
      )}

      {step === 'failed' && (
        <div className="xp-intro">
          <p><b>{t.exam.failStrong}</b> {failReason ? t.errors[failReason] : t.exam.failDefault}</p>
          <div className="xp-actions">
            <button type="button" className="xp-btn" data-main onClick={() => begin(false)}><RotateCcw size={18} aria-hidden="true" /> {t.exam.retry}</button>
            <button type="button" className="xp-btn" onClick={onClose}>{t.exam.back}</button>
          </div>
        </div>
      )}
    </div>
  );
}
