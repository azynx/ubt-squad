import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

/*
 * Hand-drawn marks for the ДӘПТЕР language. The wobble technique (seeded
 * random, marks drawn in the text's own pixels, pathLength-based draw-in) is
 * adapted from the 21st.dev "Annotated Text" component by iamtoribryan,
 * rewritten without cva/motion so it needs no extra dependencies.
 */

type Mark = 'underline' | 'double' | 'wavy' | 'circle' | 'box' | 'strike' | 'arrow';

function seeded(seed: string) {
  let hash = 2166136261;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  let state = hash >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return (state / 2 ** 32) * 2 - 1;
  };
}

const fmt = (n: number) => Math.round(n * 10) / 10;
const line = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${fmt(x)} ${fmt(y)}`).join(' ');

function bowed([x1, y1]: [number, number], [x2, y2]: [number, number], bow: number, rand: () => number) {
  const cx = (x1 + x2) / 2 + rand() * bow;
  const cy = (y1 + y2) / 2 + rand() * bow;
  return `M${fmt(x1)} ${fmt(y1)} Q${fmt(cx)} ${fmt(cy)} ${fmt(x2)} ${fmt(y2)}`;
}

function markPaths(mark: Mark, w: number, h: number, rand: () => number): string[] {
  const j = h * 0.06;
  const base = h * 1.0;
  switch (mark) {
    case 'underline':
      return [bowed([-j, base + rand() * j], [w + j, base + rand() * j], j * 1.5, rand)];
    case 'double':
      return [
        bowed([-j, base], [w + j, base + rand() * j], j, rand),
        bowed([j * 2, base + h * 0.16], [w - j, base + h * 0.16 + rand() * j], j, rand),
      ];
    case 'wavy': {
      const wave = h * 0.34;
      const amp = h * 0.07;
      const count = Math.max(2, Math.round(w / wave));
      const step = w / count;
      let d = `M0 ${fmt(base)}`;
      for (let i = 0; i < count; i++) {
        const x = i * step;
        const up = i % 2 ? amp : -amp;
        d += ` Q${fmt(x + step / 2)} ${fmt(base + up * 2)} ${fmt(x + step)} ${fmt(base)}`;
      }
      return [d];
    }
    case 'strike':
      return [bowed([-j, h * 0.56 + rand() * j], [w + j, h * 0.5], j, rand)];
    case 'circle': {
      const cx = w / 2;
      const cy = h / 2;
      const rx = w / 2 + h * 0.26;
      const ry = h / 2 + h * 0.16;
      const tilt = rand() * 0.05;
      const start = -Math.PI * 0.62;
      const points: [number, number][] = [];
      const steps = 52;
      for (let i = 0; i <= steps; i++) {
        const t = start + (i / steps) * Math.PI * 2.1;
        const drift = 0.95 + (i / steps) * 0.12 + Math.sin(t * 3) * 0.015;
        const x = cx + Math.cos(t) * rx * drift;
        const y = cy + Math.sin(t) * ry * drift;
        points.push([x, y + (x - cx) * tilt]);
      }
      return [line(points)];
    }
    case 'box': {
      const p = h * 0.24;
      const o = p * 0.5;
      return [
        line([
          [-p + rand() * j, -p * 0.6 - o * 0.3],
          [w + p + o, -p * 0.6 + rand() * j],
          [w + p + rand() * j, h + p * 0.6 + o * 0.6],
          [-p - o * 0.4, h + p * 0.6 + rand() * j],
          [-p + rand() * j, -p * 0.6 - o],
        ]),
      ];
    }
    case 'arrow': {
      const end: [number, number] = [w + h * 0.6, base - h * 0.1];
      const head = h * 0.3;
      return [
        bowed([-j, base + h * 0.06], end, j * 2, rand),
        line([[end[0] - head, end[1] - head * 0.7], end, [end[0] - head * 0.9, end[1] + head * 0.6]]),
      ];
    }
  }
}

/** Draw-in when the element first enters the viewport. */
function useDrawIn<T extends Element>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<'out' | 'in'>('out');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setState('in');
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setState('in');
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, state] as const;
}

/** A word with a hand-drawn mark (circle, underline, arrow…). */
export function Annot({
  mark = 'underline',
  color = 'var(--b-yellow)',
  delay = 0,
  className = '',
  children,
}: {
  mark?: Mark;
  color?: string;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const [ref, drawn] = useDrawIn<HTMLSpanElement>();
  const [size, setSize] = useState<{ w: number; h: number; y: number } | null>(null);
  const [text, setText] = useState('');

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const h = Math.min(el.offsetHeight, parseFloat(getComputedStyle(el).fontSize) * 1.1);
      setSize({ w: el.offsetWidth, h, y: (el.offsetHeight - h) / 2 });
      setText(el.textContent ?? '');
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  const paths = useMemo(
    () => (size && size.w > 0 ? markPaths(mark, size.w, size.h, seeded(`${mark}:${text}`)) : []),
    [mark, size, text],
  );
  const stroke = size ? Math.max(2.5, size.h * 0.085) : 3;

  return (
    <span ref={ref} className={`b-annot ${className}`} data-mark={mark}>
      {children}
      {size && (
        <svg
          className="b-doodle"
          data-draw={drawn}
          aria-hidden="true"
          width={size.w}
          height={size.h}
          style={{ top: size.y, color, ['--b-doodle-delay' as string]: `${delay}ms` }}
        >
          {paths.map((d, i) => (
            <path key={i} d={d} pathLength={1} strokeWidth={stroke} style={{ ['--i' as string]: i }} />
          ))}
        </svg>
      )}
    </span>
  );
}

/** Standalone doodles: arrows, sparks and squiggles around headlines and buttons. */
const SHAPES = {
  'arrow-right': ['M6 34 C 40 6, 86 6, 122 28', 'M104 16 L123 28 L102 38'],
  'arrow-down': ['M30 6 C 8 40, 10 78, 34 112', 'M20 96 L34 113 L46 94'],
  'arrow-curl': ['M8 58 C 20 10, 70 6, 70 36 C 70 58, 40 60, 46 36 C 54 10, 96 12, 116 30', 'M100 22 L117 31 L102 42'],
  spark: ['M30 4 L30 20', 'M56 30 L40 30', 'M30 56 L30 40', 'M4 30 L20 30', 'M48 12 L38 22', 'M12 12 L22 22'],
  rays: ['M8 10 L28 24', 'M4 34 L26 36', 'M10 58 L28 48'],
  squiggle: ['M4 20 Q 14 4 24 20 T 44 20 T 64 20 T 84 20 T 104 20'],
  star: ['M30 4 L37 22 L56 22 L41 34 L47 53 L30 42 L13 53 L19 34 L4 22 L23 22 Z'],
  crown: ['M6 46 L10 14 L26 32 L36 8 L46 32 L62 14 L66 46 Z'],
  burst: ['M30 2 L34 22 L52 8 L40 26 L60 30 L40 34 L52 52 L34 38 L30 58 L26 38 L8 52 L20 34 L0 30 L20 26 L8 8 L26 22 Z'],
} as const;

const VIEWBOX: Record<keyof typeof SHAPES, string> = {
  'arrow-right': '0 0 128 44',
  'arrow-down': '0 0 52 118',
  'arrow-curl': '0 0 124 70',
  spark: '0 0 60 60',
  rays: '0 0 32 64',
  squiggle: '0 0 108 28',
  star: '0 0 60 58',
  crown: '0 0 72 52',
  burst: '0 0 60 60',
};

export function Doodle({
  shape,
  size = 60,
  color = 'currentColor',
  strokeWidth = 3,
  fill = false,
  delay = 0,
  className = '',
  style,
}: {
  shape: keyof typeof SHAPES;
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: boolean;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [ref, drawn] = useDrawIn<SVGSVGElement>();
  const [, , vw, vh] = VIEWBOX[shape].split(' ').map(Number);
  return (
    <svg
      ref={ref}
      className={`b-doodle ${className}`}
      data-draw={fill ? undefined : drawn}
      viewBox={VIEWBOX[shape]}
      width={size}
      height={(size * vh) / vw}
      aria-hidden="true"
      style={{ color, ['--b-doodle-delay' as string]: `${delay}ms`, ...style }}
    >
      {SHAPES[shape].map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          strokeWidth={strokeWidth}
          style={{ ['--i' as string]: i, ...(fill ? { fill: color, stroke: 'var(--b-on-paper)' } : null) }}
        />
      ))}
    </svg>
  );
}

/** Infinite ticker strip. Duplicated content keeps the loop seamless; reduced motion stops it. */
export function Marquee({
  items,
  tone = 'yellow',
  separator = '✦',
  label,
}: {
  items: string[];
  tone?: 'yellow' | 'pink' | 'green' | 'ink';
  separator?: string;
  label?: string;
}) {
  const row = (
    <>
      {items.map((item, i) => (
        <span key={i}>
          {item}
          <span aria-hidden="true">{separator}</span>
        </span>
      ))}
    </>
  );
  // Only animate while on screen.
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      data-visible={visible || undefined}
      className={`b-marquee ${tone === 'yellow' ? '' : `b-marquee--${tone}`}`}
      role="marquee"
      aria-label={label || items.join(', ')}
    >
      <div className="b-marquee-track" aria-hidden="true">
        {row}
      </div>
      <div className="b-marquee-track" aria-hidden="true">
        {row}
      </div>
    </div>
  );
}
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
