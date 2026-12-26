/**
 * Shared motion pieces (motion/react, loaded through LazyMotion so only the DOM
 * animation features ship). Every piece renders its final state at once when
 * the user prefers reduced motion.
 */
import React, { useEffect, useRef } from 'react';
import { AnimatePresence, LazyMotion, animate, domAnimation, m, useReducedMotion } from 'motion/react';
import './motion.css';

export { AnimatePresence, m, useReducedMotion };

export const spring = {
  pop: { type: 'spring', stiffness: 520, damping: 26 } as const,
  soft: { type: 'spring', stiffness: 260, damping: 26 } as const,
  bouncy: { type: 'spring', stiffness: 420, damping: 14 } as const,
};

export function MotionRoot({ children }: { children: React.ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}

/** Stagger helpers: give a list `initial="hidden" animate="show"` and each item `variants={item}`. */
export const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};
export const item = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring.soft },
};

/** A number that counts up to `value` (from `from`) once it is on screen. */
export function CountUp({ value, from = 0, duration = 0.9, format = (n: number) => String(Math.round(n)) }: { value: number; from?: number; duration?: number; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) { el.textContent = format(value); return; }
    const controls = animate(from, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { el.textContent = format(v); } });
    return () => controls.stop();
  }, [value, from, duration, reduce]);
  return <span ref={ref} className="mo-num">{format(reduce ? value : from)}</span>;
}

/** Sparks that fly out of the parent (position: relative) every time `fire` changes. */
export function Burst({ fire, colors = ['var(--b-yellow)', 'var(--b-green)', 'var(--b-pink)', 'var(--b-blue)'], count = 12 }: { fire: React.Key | null | false; colors?: string[]; count?: number }) {
  const reduce = useReducedMotion();
  if (!fire || reduce) return null;
  return (
    <span className="mo-burst" aria-hidden="true" key={String(fire)}>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + (i % 2 ? 0.2 : 0);
        const d = 46 + (i % 3) * 18;
        return (
          <m.i
            key={i}
            style={{ background: colors[i % colors.length] }}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
            animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d, scale: [0.4, 1.2, 0], opacity: [1, 1, 0], rotate: 180 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        );
      })}
    </span>
  );
}

/** "+10 XP"-style label that floats up and fades, replayed whenever `fire` changes. */
export function FloatUp({ fire, children, className = '' }: { fire: React.Key | null | false; children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {fire ? (
        <m.span
          key={String(fire)}
          className={`mo-float ${className}`}
          aria-hidden="true"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.8 }}
          animate={reduce ? { opacity: [0, 1, 0] } : { opacity: [0, 1, 1, 0], y: [8, -8, -26, -44], scale: [0.8, 1.15, 1, 1] }}
          transition={{ duration: 1.3, times: [0, 0.2, 0.7, 1] }}
        >
          {children}
        </m.span>
      ) : null}
    </AnimatePresence>
  );
}

/** Progress ring whose arc and number sweep in. */
export function SweepRing({ value, label, color = 'var(--b-green)', size = 168 }: { value: number; label: string; color?: string; size?: number }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const r = 42;
  const c = 2 * Math.PI * r;
  const reduce = useReducedMotion();
  return (
    <div className="mo-ring" role="img" aria-label={`${label}: ${v}%`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={r} className="mo-ring-track" />
        <m.circle
          cx="50"
          cy="50"
          r={r}
          className="mo-ring-arc"
          style={{ stroke: color, strokeDasharray: c }}
          initial={{ strokeDashoffset: reduce ? c * (1 - v / 100) : c }}
          animate={{ strokeDashoffset: c * (1 - v / 100) }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        />
      </svg>
      <div>
        <strong><CountUp value={v} duration={1.1} />%</strong>
        <small>{label}</small>
      </div>
    </div>
  );
}
