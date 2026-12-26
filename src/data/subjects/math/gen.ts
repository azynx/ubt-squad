import type { SubjectQuestion } from '../types';

// Shared helpers for the math and math_literacy question generators.
// Every key is computed in code, so each generated item is right by construction.
// Distractors are typical mistakes; options that look the same after normalisation are dropped.

export type Diff = SubjectQuestion['difficulty'];

/** Same normalisation as scripts/check-subjects.ts, so options and texts we keep pass the check. */
export const norm = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[«»"'.,!?:;()\-–—_\s]+/g, ' ').trim();

export const MINUS = '−';

/** Number with a decimal comma and a real minus sign; rounded to 4 places. */
export function num(n: number): string {
  const r = Math.round(n * 10000) / 10000;
  if (Object.is(r, -0) || r === 0) return '0';
  const s = String(Math.abs(r)).replace('.', ',');
  return r < 0 ? MINUS + s : s;
}

/** Negative numbers in brackets: −3 → "(−3)". */
export const par = (n: number) => (n < 0 ? `(${num(n)})` : num(n));

export const gcd = (a: number, b: number): number => {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
};

/** Exact fraction. */
export class Frac {
  readonly n: number;
  readonly d: number;
  constructor(n: number, d = 1) {
    if (d === 0) throw new Error('zero denominator');
    const g = gcd(n, d) * (d < 0 ? -1 : 1);
    this.n = n / g;
    this.d = d / g;
  }
  add(o: Frac | number) { const f = F(o); return new Frac(this.n * f.d + f.n * this.d, this.d * f.d); }
  sub(o: Frac | number) { const f = F(o); return new Frac(this.n * f.d - f.n * this.d, this.d * f.d); }
  mul(o: Frac | number) { const f = F(o); return new Frac(this.n * f.n, this.d * f.d); }
  div(o: Frac | number) { const f = F(o); return new Frac(this.n * f.d, this.d * f.n); }
  neg() { return new Frac(-this.n, this.d); }
  eq(o: Frac | number) { const f = F(o); return this.n === f.n && this.d === f.d; }
  get value() { return this.n / this.d; }
  get isInt() { return this.d === 1; }
  toString() { return this.d === 1 ? num(this.n) : `${num(this.n)}/${this.d}`; }
}
export const F = (x: Frac | number, d = 1) => (x instanceof Frac ? x : new Frac(x, d));

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', [MINUS]: '⁻' };
export const sup = (n: number | string) => String(n).split('').map((c) => SUP[c] ?? c).join('');

/** Polynomial from coefficients, highest power first: [3, -2, 0, 5] → "3x³ − 2x² + 5". */
export function poly(cs: number[], v = 'x'): string {
  const deg = cs.length - 1;
  const parts: string[] = [];
  cs.forEach((c, i) => {
    if (c === 0) return;
    const p = deg - i;
    const abs = Math.abs(c);
    const coef = p > 0 && abs === 1 ? '' : num(abs);
    const body = p === 0 ? num(abs) : `${coef}${v}${p > 1 ? sup(p) : ''}`;
    if (!parts.length) parts.push(c < 0 ? MINUS + body : body);
    else parts.push(c < 0 ? `${MINUS} ${body}` : `+ ${body}`);
  });
  return parts.length ? parts.join(' ') : '0';
}

/** "+ 3" / "− 3" for writing a term after another. */
export const signed = (n: number | Frac) => {
  const v = n instanceof Frac ? n.value : n;
  const abs = n instanceof Frac ? new Frac(Math.abs(n.n), n.d).toString() : num(Math.abs(n));
  return v < 0 ? `${MINUS} ${abs}` : `+ ${abs}`;
};

/** A rational multiple of π: 1/6 → "π/6", −2/3 → "−2π/3", 0 → "0". */
export function piStr(k: Frac | number): string {
  const f = F(k);
  if (f.n === 0) return '0';
  const sign = f.n < 0 ? MINUS : '';
  const a = Math.abs(f.n);
  return `${sign}${a === 1 ? '' : a}π${f.d === 1 ? '' : '/' + f.d}`;
}
/** Period term with n: 2 → "2πn", 1/2 → "πn/2". */
export function piN(k: Frac | number): string {
  const f = F(k);
  return `${f.n === 1 ? '' : f.n}πn${f.d === 1 ? '' : '/' + f.d}`;
}

/** Small seeded generator, so builds are reproducible. */
export function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: <T,>(xs: readonly T[]) => xs[Math.floor(next() * xs.length)],
  };
}

export const range = (lo: number, hi: number, step = 1) => {
  const out: number[] = [];
  for (let i = lo; i <= hi; i += step) out.push(i);
  return out;
};

type Opt = string | number | Frac;
const show = (o: Opt, unit: string) => {
  const s = typeof o === 'number' ? num(o) : o.toString();
  return unit ? (unit === '°' || unit === '%' ? `${s}${unit}` : `${s} ${unit}`) : s;
};

/** Collects the questions of one topic. */
export class Bank {
  readonly out: SubjectQuestion[] = [];
  private n = 0;
  private texts = new Set<string>();
  constructor(private prefix: string, private topicId: string) {}

  /** Single-choice item: 4 options, the key first in the input; rotated so it is not always A. */
  add(text: string, answer: Opt, wrong: Opt[], explanation: string, difficulty: Diff, unit = ''): boolean {
    const t = norm(text);
    if (this.texts.has(t)) return false;
    const seen = new Set<string>();
    const opts: string[] = [];
    const cand: Opt[] = [answer, ...wrong];
    if (typeof answer === 'number') cand.push(answer + 1, answer - 1, answer + 2, answer * 2, answer + 10);
    for (const o of cand) {
      if (typeof o === 'number' && !Number.isFinite(o)) continue;
      const s = show(o, unit);
      const k = norm(s);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      opts.push(s);
      if (opts.length === 4) break;
    }
    if (opts.length < 4) return false;
    this.texts.add(t);
    const shift = this.n % 4;
    const rotated = [...opts.slice(shift), ...opts.slice(0, shift)];
    this.out.push({
      id: `${this.prefix}_${String(++this.n).padStart(4, '0')}`, topicId: this.topicId, text, options: rotated,
      answer: (4 - shift) % 4, explanation, difficulty,
    });
    return true;
  }

  /** Multiple-answer item: 2+ right options among 5. */
  multi(text: string, right: Opt[], wrong: Opt[], explanation: string, difficulty: Diff, unit = ''): boolean {
    const t = norm(text);
    if (this.texts.has(t) || right.length < 2) return false;
    const seen = new Set<string>();
    const tagged: { s: string; ok: boolean }[] = [];
    for (const [o, ok] of [...right.map((r) => [r, true] as const), ...wrong.map((w) => [w, false] as const)]) {
      const s = show(o, unit);
      const k = norm(s);
      if (!k || seen.has(k)) { if (ok) return false; continue; }
      seen.add(k);
      tagged.push({ s, ok });
      if (tagged.length === 5) break;
    }
    if (tagged.length < 5 || tagged.filter((x) => x.ok).length !== right.length) return false;
    // Deterministic interleave so keys are spread over positions.
    const shift = this.n % 5;
    const order = [...tagged.slice(shift), ...tagged.slice(0, shift)];
    this.texts.add(t);
    this.out.push({
      id: `${this.prefix}_${String(++this.n).padStart(4, '0')}`, topicId: this.topicId, text,
      options: order.map((x) => x.s), answer: order.flatMap((x, i) => (x.ok ? [i] : [])), explanation, difficulty,
    });
    return true;
  }

  get size() { return this.out.length; }
}
