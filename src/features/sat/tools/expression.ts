// A small expression reader for the calculator. A hand-written parser, so typed text is never run as code.

export interface Angle {
  degrees: boolean;
}
export type Fn = (x: number, angle: Angle) => number;

type Token = { kind: 'number'; value: number } | { kind: 'name'; value: string } | { kind: 'op'; value: string };

const NAMES = ['sqrt', 'asin', 'acos', 'atan', 'sin', 'cos', 'tan', 'abs', 'log', 'ln', 'exp', 'pi', 'π', '√', 'e', 'x'];
const MAX_LENGTH = 120;

function tokens(source: string): Token[] | null {
  const text = source.toLowerCase().replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  const out: Token[] = [];
  for (let i = 0; i < text.length;) {
    const number = /^(\d+(\.\d*)?|\.\d+)/.exec(text.slice(i));
    if (number) {
      out.push({ kind: 'number', value: Number(number[0]) });
      i += number[0].length;
      continue;
    }
    const name = NAMES.find((item) => text.startsWith(item, i));
    if (name) {
      out.push({ kind: 'name', value: name === 'π' ? 'pi' : name === '√' ? 'sqrt' : name });
      i += name.length;
    } else if ('+-*/^()'.includes(text[i])) {
      out.push({ kind: 'op', value: text[i] });
      i++;
    } else {
      return null;
    }
  }
  return out;
}

const turn = (angle: Angle) => (angle.degrees ? Math.PI / 180 : 1);

const CALLS: Record<string, (value: number, angle: Angle) => number> = {
  sqrt: Math.sqrt,
  abs: Math.abs,
  ln: Math.log,
  log: Math.log10,
  exp: Math.exp,
  sin: (value, angle) => Math.sin(value * turn(angle)),
  cos: (value, angle) => Math.cos(value * turn(angle)),
  tan: (value, angle) => Math.tan(value * turn(angle)),
  asin: (value, angle) => Math.asin(value) / turn(angle),
  acos: (value, angle) => Math.acos(value) / turn(angle),
  atan: (value, angle) => Math.atan(value) / turn(angle),
};

/** null when the text is not an expression. A leading "y=" is allowed. */
export function compile(source: string): { fn: Fn; usesX: boolean } | null {
  if (source.length > MAX_LENGTH) return null;
  const list = tokens(source.replace(/^\s*y\s*=/i, ''));
  if (!list?.length) return null;
  let at = 0;
  let usesX = false;

  const isOp = (...values: string[]) => at < list.length && list[at].kind === 'op' && values.includes(list[at].value as string);
  // "2x", "3(x+1)" and "xsin(x)" multiply without a sign.
  const startsValue = () => at < list.length && (list[at].kind !== 'op' || list[at].value === '(');

  const sum = (): Fn => {
    let left = product();
    while (isOp('+', '-')) {
      const plus = list[at++].value === '+';
      const a = left;
      const b = product();
      left = plus ? (x, g) => a(x, g) + b(x, g) : (x, g) => a(x, g) - b(x, g);
    }
    return left;
  };

  const product = (): Fn => {
    let left = signed();
    for (;;) {
      let divide = false;
      if (isOp('*', '/')) divide = list[at++].value === '/';
      else if (!startsValue()) break;
      const a = left;
      const b = signed();
      left = divide ? (x, g) => a(x, g) / b(x, g) : (x, g) => a(x, g) * b(x, g);
    }
    return left;
  };

  const signed = (): Fn => {
    if (isOp('-')) {
      at++;
      const inner = signed();
      return (x, g) => -inner(x, g);
    }
    if (isOp('+')) {
      at++;
      return signed();
    }
    return power();
  };

  const power = (): Fn => {
    const base = atom();
    if (!isOp('^')) return base;
    at++;
    const exponent = signed();
    return (x, g) => base(x, g) ** exponent(x, g);
  };

  const atom = (): Fn => {
    const token = list[at++];
    if (!token) throw new Error('end');
    if (token.kind === 'number') {
      const value = token.value;
      return () => value;
    }
    if (token.kind === 'op') {
      if (token.value !== '(') throw new Error('operator');
      const inner = sum();
      if (isOp(')')) at++;
      else if (at < list.length) throw new Error('bracket');
      return inner;
    }
    if (token.value === 'x') {
      usesX = true;
      return (x) => x;
    }
    if (token.value === 'pi') return () => Math.PI;
    if (token.value === 'e') return () => Math.E;
    const call = CALLS[token.value];
    const argument = power();
    return (x, g) => call(argument(x, g), g);
  };

  try {
    const fn = sum();
    return at === list.length ? { fn, usesX } : null;
  } catch {
    return null;
  }
}

export interface KeyPoint {
  x: number;
  y: number;
}

const round = (value: number) => Math.round(value * 1000) / 1000 || 0;

/** Zeros, y-intercepts and crossings inside the window: what a student taps a graph for. */
export function keyPoints(fns: Fn[], angle: Angle, from: number, to: number): KeyPoint[] {
  const found = new Map<string, KeyPoint>();
  const add = (x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y) || found.size >= 10) return;
    const point = { x: round(x), y: round(y) };
    found.set(`${point.x},${point.y}`, point);
  };

  const steps = 600;
  const solve = (g: (x: number) => number, valueAt: (x: number) => number) => {
    const size = (to - from) / steps;
    for (let i = 0; i < steps; i++) {
      let a = from + i * size;
      let b = a + size;
      const ga = g(a);
      const gb = g(b);
      if (Math.abs(ga) < 1e-10) {
        add(a, valueAt(a));
        continue;
      }
      if (Number.isFinite(ga) && Number.isFinite(gb) && ga * gb < 0) {
        let low = ga;
        for (let k = 0; k < 50; k++) {
          const middle = (a + b) / 2;
          const value = g(middle);
          if (low * value <= 0) b = middle;
          else {
            a = middle;
            low = value;
          }
        }
        const root = (a + b) / 2;
        // A sign change at an asymptote is not a root.
        if (Math.abs(g(root)) < 1e-4) add(root, valueAt(root));
      }
    }
  };

  for (let i = 0; i < fns.length; i++) {
    for (let j = i + 1; j < fns.length; j++) solve((x) => fns[i](x, angle) - fns[j](x, angle), (x) => fns[i](x, angle));
  }
  for (const fn of fns) {
    solve((x) => fn(x, angle), () => 0);
    if (from <= 0 && to >= 0) add(0, fn(0, angle));
  }
  return [...found.values()];
}
