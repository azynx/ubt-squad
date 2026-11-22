import React, { useEffect, useRef } from 'react';
import '../styles/logo.css';

/*
 * The notebook's own emblem: three foil tags hung on the binding rail, each a real pendulum.
 * It sways a little, reacts to a pass of the pointer and can be grabbed and thrown.
 * Deliberately unlike College Board's SAT mark (no blue square, no slab-serif wordmark).
 */

const TAGS = [
  { letter: 'S', foil: 'gold', rope: 34, rest: 3, filled: 1 },
  { letter: 'A', foil: 'pearl', rope: 58, rest: -2, filled: 2 },
  { letter: 'T', foil: 'rose', rope: 42, rest: 4, filled: 3 },
] as const;

const DEG = Math.PI / 180;
const LIMIT = 62 * DEG;

interface Swing {
  angle: number;
  speed: number;
  held: boolean;
}

export function HangingLogo() {
  const host = useRef<HTMLDivElement>(null);
  const tags = useRef<Array<HTMLDivElement | null>>([]);
  const state = useRef<Swing[]>(TAGS.map((tag, i) => ({ angle: (i % 2 ? -22 : 26) * DEG + tag.rest * DEG, speed: 0, held: false })));
  const still = useRef(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    still.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still.current) {
      TAGS.forEach((tag, i) => tags.current[i]?.style.setProperty('--swing', `${tag.rest}deg`));
      return;
    }

    let frame = 0;
    let visible = true;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      state.current.forEach((swing, i) => {
        const tag = TAGS[i];
        if (!swing.held) {
          // A pendulum with drag, plus a draught that keeps it barely alive.
          const pull = (2200 / (tag.rope + 60)) * Math.sin(swing.angle - tag.rest * DEG);
          const draught = Math.sin(now / 1700 + i * 2.1) * 0.22;
          swing.speed += (-pull - 1.25 * swing.speed + draught) * dt;
          swing.angle = Math.max(-LIMIT, Math.min(LIMIT, swing.angle + swing.speed * dt));
        }
        const style = tags.current[i]?.style;
        style?.setProperty('--swing', `${swing.angle / DEG}deg`);
        // The card turns into its swing, and the foil catches the light as it does.
        style?.setProperty('--turn', `${Math.max(-26, Math.min(26, swing.speed * 14))}deg`);
        style?.setProperty('--shine', `${50 + swing.angle * 120 + swing.speed * 10}%`);
      });
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    seen.observe(el);
    frame = requestAnimationFrame(tick);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const nudge = (i: number, event: React.PointerEvent) => {
    const swing = state.current[i];
    if (still.current || swing.held || event.pointerType !== 'mouse') return;
    swing.speed += Math.max(-1.6, Math.min(1.6, -event.movementX * 0.12));
  };

  const grab = (i: number, event: React.PointerEvent<HTMLDivElement>) => {
    if (still.current) return;
    const card = event.currentTarget;
    const pivot = tags.current[i]!.getBoundingClientRect();
    // The hanger is a zero-size point at the ring, so its box is the pivot.
    const px = pivot.left;
    const py = pivot.top;
    const angleAt = (x: number, y: number) => Math.max(-LIMIT, Math.min(LIMIT, Math.atan2(px - x, Math.max(20, y - py))));
    const offset = state.current[i].angle - angleAt(event.clientX, event.clientY);
    const swing = state.current[i];
    let previous = { angle: swing.angle, at: performance.now() };
    swing.held = true;
    swing.speed = 0;
    card.setPointerCapture(event.pointerId);

    const move = (e: PointerEvent) => {
      const next = Math.max(-LIMIT, Math.min(LIMIT, angleAt(e.clientX, e.clientY) + offset));
      const now = performance.now();
      swing.speed = Math.max(-9, Math.min(9, (next - previous.angle) / Math.max(0.008, (now - previous.at) / 1000)));
      previous = { angle: next, at: now };
      swing.angle = next;
    };
    const release = () => {
      swing.held = false;
      // A plain tap still gives it a kick.
      if (Math.abs(swing.speed) < 0.2) swing.speed = i % 2 ? -3 : 3;
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerup', release);
      card.removeEventListener('pointercancel', release);
    };
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerup', release);
    card.addEventListener('pointercancel', release);
  };

  return (
    <div className="st-logo" ref={host} aria-hidden="true">
      <div className="st-logo-rail">
        {Array.from({ length: 15 }, (_, i) => <i key={i} />)}
      </div>
      <div className="st-logo-row">
        {TAGS.map((tag, i) => (
          <div className="st-logo-slot" key={tag.letter}>
            <div className="st-hanger" ref={(el) => { tags.current[i] = el; }} style={{ '--rope': `${tag.rope}px` } as React.CSSProperties}>
              <div className="st-hanger-swing">
                <span className="st-rope" />
                <div className="st-foil" data-foil={tag.foil} onPointerEnter={(event) => nudge(i, event)} onPointerDown={(event) => grab(i, event)}>
                  <span className="st-foil-hole" />
                  <span className="st-foil-letter">{tag.letter}</span>
                  <span className="st-foil-bubbles">
                    {[0, 1, 2, 3].map((n) => <i key={n} data-on={n === tag.filled} style={{ animationDelay: `${0.9 + i * 0.45}s` }} />)}
                  </span>
                  <span className="st-foil-shine" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
