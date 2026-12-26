// GPU-light 3-layer 3D parallax snowfall + warm festive garland bokeh for data-theme="newyear".
import React, { useEffect, useRef } from 'react';
import { useAppearance } from './theme';

interface Flake {
  x: number;
  y: number;
  z: number; // 0.35 (far) .. 1.35 (near)
  r: number;
  vy: number;
  vx: number;
  phase: number;
  sparkle: boolean;
}

const GARLAND_COLORS = ['#ffe074', '#5ef2c6', '#ff8dc4', '#7cd4ff', '#ffab66'];

export const FestiveSnowCanvas: React.FC = () => {
  const { resolved } = useAppearance();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (resolved !== 'newyear') return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = Math.min(95, Math.max(48, Math.floor(width / 16)));
    const flakes: Flake[] = Array.from({ length: count }, (_, i) => {
      const z = 0.35 + (i % 10) * 0.1;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        r: 1.1 + z * 2.4,
        vy: 0.38 + z * 1.05,
        vx: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        sparkle: i % 9 === 0,
      };
    });

    let raf = 0;
    let t = 0;
    let mouseOffsetX = 0;

    const onMove = (e: PointerEvent) => {
      mouseOffsetX = ((e.clientX / Math.max(1, width)) - 0.5) * 1.1;
    };

    const draw = () => {
      if (document.hidden) {
        raf = window.requestAnimationFrame(draw);
        return;
      }
      t += 0.014;
      ctx.clearRect(0, 0, width, height);

      // Subtle warm festive garland lights along the top chrome edge
      const bulbs = Math.max(12, Math.floor(width / 74));
      for (let i = 0; i < bulbs; i++) {
        const bx = ((i + 0.5) / bulbs) * width;
        const by = 4 + Math.sin(i * 0.9) * 3;
        const pulse = 0.45 + 0.45 * Math.sin(t * 2.4 + i * 0.85);
        const col = GARLAND_COLORS[i % GARLAND_COLORS.length];
        ctx.save();
        ctx.globalAlpha = pulse * 0.55;
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, 16);
        g.addColorStop(0, col);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3-layer parallax snowflakes
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t + f.phase) * 0.45 * f.z + mouseOffsetX * f.z * 0.6;
        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (f.sparkle) {
          const glow = 0.45 + 0.45 * Math.sin(t * 3 + f.phase);
          ctx.fillStyle = `rgba(255, 232, 152, ${glow.toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(232, 246, 255, ${(0.28 + f.z * 0.42).toFixed(2)})`;
        }
        ctx.fill();
      }

      raf = window.requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [resolved]);

  if (resolved !== 'newyear') return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 42,
      }}
    />
  );
};
