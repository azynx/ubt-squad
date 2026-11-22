import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import type { Tri } from '../../data/playbook';
import { useSatText } from '../../i18n';
import { Rich } from '../../ui/RichText';
import { L } from '../copy';

export interface Step {
  text: Tri;
  /** Moves the drawing while the line is being written. */
  run?: () => void;
}

/** A solution written line by line, the drawing moving with each line. */
export function Explainer({ steps, autoPlay = false }: { steps: Step[]; autoPlay?: boolean }) {
  const { tri } = useSatText();
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const latest = useRef(steps);
  latest.current = steps;
  const ended = shown >= steps.length;

  useEffect(() => {
    if (!playing) return;
    if (ended) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      latest.current[shown].run?.();
      setShown(shown + 1);
    }, shown === 0 ? 250 : 2700);
    return () => window.clearTimeout(timer);
  }, [playing, shown, ended]);

  const next = () => {
    if (ended) return;
    setPlaying(false);
    steps[shown].run?.();
    setShown(shown + 1);
  };

  const toggle = () => {
    if (ended) setShown(0);
    setPlaying(!playing);
  };

  return (
    <div className="lab-explain">
      <div className="lab-explain-bar">
        <button type="button" className="st-btn" onClick={toggle}>
          {playing ? <Pause aria-hidden="true" /> : ended ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
          {tri(playing ? L.pause : ended ? L.replay : L.play)}
        </button>
        {!ended && (
          <button type="button" className="st-link" onClick={next}>
            <StepForward aria-hidden="true" />
            {tri(L.nextStep)}
          </button>
        )}
      </div>
      <ol aria-live="polite">
        {steps.slice(0, shown).map((step, i) => (
          <li key={i} data-now={i === shown - 1}><Rich text={tri(step.text)} /></li>
        ))}
      </ol>
    </div>
  );
}

interface SliderProps {
  label: string;
  symbol?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
}

export function Slider({ label, symbol, value, min, max, step, unit, onChange }: SliderProps) {
  return (
    <label className="lab-slider">
      <span>{symbol && <i>{symbol}</i>} {label}</span>
      <output>{Math.round(value * 100) / 100}{unit && ` ${unit}`}</output>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}
