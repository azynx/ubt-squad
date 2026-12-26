import React, { useEffect, useRef } from 'react';
import { FS, type PulseEngine } from './engine';
import { usePulseText } from './i18n';
import { filter, findPeaks, makeSynth, resample, type Sample } from './signal';

const WINDOW_S = 4;

// Example trace for the idle screen, so the monitor never sits empty.
const PREVIEW: Sample[] = (() => {
  const s = makeSynth(), out: Sample[] = [];
  let t = 0;
  for (let i = 0; i < FS * (WINDOW_S + 3); i++) { t += 1000 / FS; out.push({ t, v: s.next(1000 / FS, 72, 30) }); }
  return out;
})();

/** ECG-paper monitor: 25 mm/s, one big square = 0.2 s, the live wave scrolling in from the right. */
export function PulseMonitor({ engine, onBeat, compact }: { engine: PulseEngine; onBeat?: () => void; compact?: boolean }) {
  const [t] = usePulseText();
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const beat = useRef(onBeat);
  beat.current = onBeat;

  useEffect(() => {
    const el = box.current, cv = canvas.current;
    if (!el || !cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const fit = () => {
      const r = el.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      el.style.setProperty('--pm-big', `${(r.width / WINDOW_S) * 0.2}px`);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el); fit();
    let raf = 0, scale = 1, lastFlash = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);
      const live = engine.state.source !== null && engine.buffer.length > FS;
      const src = live ? engine.buffer : PREVIEW;
      const end = src[src.length - 1].t;
      const seg = src.filter((s) => end - s.t <= (WINDOW_S + 2) * 1000);
      if (seg.length <= FS * 2) return;
      const x = filter(resample(seg, FS), FS);
      const n = Math.min(x.length, FS * WINDOW_S), off = x.length - n;
      let peak = 0;
      for (let i = off; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
      scale = scale * 0.9 + (peak || 1) * 0.1;
      const css = getComputedStyle(el);
      const dpr = window.devicePixelRatio || 1;
      const color = (live ? css.getPropertyValue('--pm-trace') : css.getPropertyValue('--pm-ghost')).trim() || '#888';
      const pts: [number, number][] = [];
      const startX = W - ((n - 1) / (FS * WINDOW_S - 1)) * W;
      for (let i = 0; i < n; i++) pts.push([startX + (i / (FS * WINDOW_S - 1)) * W, H / 2 - (x[off + i] / scale) * H * 0.36]);
      if (live) { // soft glow under the line
        ctx.strokeStyle = color; ctx.globalAlpha = 0.18; ctx.lineWidth = 7 * dpr; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2.4 * dpr; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke();
      if (live && pts.length) { // the pen
        const [px, py] = pts[pts.length - 1];
        ctx.fillStyle = color; ctx.beginPath(); ctx.arc(px - 4 * dpr, py, 4.5 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      if (live && engine.state.bpm) {
        const recent = x.slice(Math.max(0, x.length - FS));
        const pk = findPeaks(recent, FS, engine.state.bpm);
        if (pk.length) {
          const tp = end - ((recent.length - 1) * 1000) / FS + pk[pk.length - 1];
          if (tp > lastFlash + 300 && end - tp < 400) { lastFlash = tp; beat.current?.(); }
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [engine]);

  return (
    <div ref={box} className="pm-paper" data-compact={compact || undefined}>
      <canvas ref={canvas} aria-hidden="true" />
      <span className="pm-scale">{t.scale}</span>
    </div>
  );
}

/** A heart that jumps on every detected beat. */
export function useBeat(): [boolean, () => void] {
  const [on, setOn] = React.useState(false);
  const t = useRef<number | undefined>(undefined);
  const fire = React.useCallback(() => {
    setOn(true);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setOn(false), 140);
  }, []);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return [on, fire];
}
