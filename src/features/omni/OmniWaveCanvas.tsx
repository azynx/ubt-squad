import React, { useEffect, useRef } from 'react';
import type { OmniWaveState } from './types';

interface Props {
  state: OmniWaveState;
}

const STRANDS = [
  { color: '#4da6ff', glow: 'rgba(77, 166, 255, 0.55)', phase: 0, amp: 24, freq: 0.012 },
  { color: '#f0f9ff', glow: 'rgba(240, 249, 255, 0.5)', phase: 1.6, amp: 18, freq: 0.015 },
  { color: '#fde68a', glow: 'rgba(253, 230, 138, 0.45)', phase: 3.1, amp: 22, freq: 0.013 },
  { color: '#fda4af', glow: 'rgba(253, 164, 175, 0.48)', phase: 4.5, amp: 26, freq: 0.011 },
];

export const OmniWaveCanvas: React.FC<Props> = ({ state }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<OmniWaveState>(state);
  stateRef.current = state;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const W = 900;
    const H = 120;
    let time = 0;
    let raf = 0;
    let visible = true;

    const draw = (animate: boolean) => {
      const mode = stateRef.current;
      const speed =
        mode === 'thinking' ? 0.09 : mode === 'speaking' ? 0.075 : mode === 'listening' ? 0.065 : mode === 'navigating' ? 0.11 : 0.028;
      const ampScale =
        mode === 'thinking' ? 1.35 : mode === 'speaking' ? 1.5 : mode === 'listening' ? 1.25 : 0.92;

      if (animate) time += speed;
      ctx.clearRect(0, 0, W, H);

      const midY = H / 2;

      for (const s of STRANDS) {
        ctx.save();
        ctx.beginPath();
        for (let x = 0; x <= W; x += 6) {
          // Envelope tightens gently across edges and braids in the center
          const normX = (x - W / 2) / (W / 2);
          const centerBraid = Math.exp(-normX * normX * 2.4);
          const outerFlow = 1 - centerBraid * 0.45;
          const wave =
            Math.sin(x * s.freq + time + s.phase) * s.amp * ampScale * (0.45 + 0.75 * centerBraid) +
            Math.cos(x * 0.006 - time * 0.7 + s.phase) * 7 * outerFlow;
          const y = midY + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = s.color;
        ctx.lineWidth = mode === 'thinking' || mode === 'speaking' ? 2.2 : 1.7;
        ctx.shadowColor = s.glow;
        ctx.shadowBlur = mode === 'idle' ? 8 : 14;
        ctx.stroke();
        ctx.restore();
      }

      if (animate && visible) {
        raf = requestAnimationFrame(() => draw(true));
      }
    };

    if (reduced) {
      draw(false);
      return;
    }

    const obs = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(() => draw(true));
      else if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    obs.observe(canvas);
    raf = requestAnimationFrame(() => draw(true));

    return () => {
      obs.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="omni-wave-wrap" aria-hidden="true">
      <canvas ref={canvasRef} width={900} height={120} className="omni-wave-canvas" />
    </div>
  );
};
// source of truth: main (squad-omni-1.0)
