import { useCallback, useEffect, useRef, useState } from 'react';

export const prefersStill = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Numbers that glide to new values. `jump` follows a finger at once. */
export function useTween<T extends object>(initial: T) {
  const [value, setValue] = useState(initial);
  const now = useRef(initial);
  const frame = useRef(0);

  const jump = useCallback((patch: Partial<T>) => {
    cancelAnimationFrame(frame.current);
    now.current = { ...now.current, ...patch };
    setValue(now.current);
  }, []);

  const glide = useCallback((patch: Partial<T>, ms = 900) => {
    cancelAnimationFrame(frame.current);
    if (prefersStill()) return jump(patch);
    const from = { ...now.current };
    const started = performance.now();
    const tick = (time: number) => {
      const p = Math.min(1, Math.max(0, (time - started) / ms));
      const eased = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
      const next = { ...from };
      for (const key of Object.keys(patch) as Array<keyof T>) {
        const start = from[key] as number;
        next[key] = (start + ((patch[key] as number) - start) * eased) as T[keyof T];
      }
      now.current = next;
      setValue(next);
      if (p < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [jump]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return [value, glide, jump] as const;
}

/** A frame loop that runs while `on`, with capped time steps. */
export function useFrames(on: boolean, tick: (dt: number) => void) {
  const latest = useRef(tick);
  latest.current = tick;
  useEffect(() => {
    if (!on) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function run(time: number) {
      latest.current(Math.min(0.05, Math.max(0, (time - last) / 1000)));
      last = time;
      frame = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(frame);
  }, [on]);
}

/** A pointer position in the units of an SVG's viewBox. */
export function pointIn(svg: SVGSVGElement, clientX: number, clientY: number): [number, number] {
  const matrix = svg.getScreenCTM();
  if (!matrix) return [0, 0];
  const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  return [point.x, point.y];
}

/** Follows one pointer from press to release, capturing it on the pressed element. */
export function dragPointer(
  event: React.PointerEvent<Element>,
  move: (event: PointerEvent) => void,
  release?: () => void,
) {
  const target = event.currentTarget;
  event.stopPropagation();
  target.setPointerCapture(event.pointerId);
  const onMove = (e: Event) => move(e as PointerEvent);
  const onEnd = () => {
    target.removeEventListener('pointermove', onMove);
    target.removeEventListener('pointerup', onEnd);
    target.removeEventListener('pointercancel', onEnd);
    release?.();
  };
  target.addEventListener('pointermove', onMove);
  target.addEventListener('pointerup', onEnd);
  target.addEventListener('pointercancel', onEnd);
}
