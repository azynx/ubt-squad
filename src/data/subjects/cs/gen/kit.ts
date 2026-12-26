import type { SubjectQuestion } from '../../types';

/**
 * Question-bank helpers for CS generators. Keys are computed in code, so a generated item is
 * right by construction. Distractors are typical mistakes (wrong formula, forgotten square, ×10).
 * Lives outside questions/ so the registry does not load it as a question file.
 */
export type Diff = SubjectQuestion['difficulty'];

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

/** Rounds to what fmt shows: 3 significant digits, or whole numbers from 1000 up to 10⁵. */
export function round3(x: number): number {
  const a = Math.abs(x);
  if (a === 0) return 0;
  if (a >= 1000 && a < 1e5) return Math.round(x);
  return Number(x.toPrecision(3));
}

/** 12,5 · 1,5·10⁵ · 2·10⁻⁶ — decimal comma, powers of ten for very large or small numbers. */
export function fmt(x: number): string {
  if (x === 0) return '0';
  const neg = x < 0;
  const a = Math.abs(x);
  let s: string;
  if (a >= 0.01 && a < 1e5) s = String(round3(a));
  else {
    let e = Math.floor(Math.log10(a));
    let m = Number((a / 10 ** e).toPrecision(3));
    if (m >= 10) { m = Number((m / 10).toPrecision(3)); e += 1; }
    s = `${m}·10${String(e).split('').map((c) => SUP[c]).join('')}`;
  }
  return (neg ? '−' : '') + s.replace('.', ',');
}

/** "= 12" or "≈ 12,3" depending on whether fmt rounded the value. */
export function eq(x: number): string {
  const exact = Math.abs(round3(x) - x) <= Math.abs(x) * 1e-9;
  return `${exact ? '=' : '≈'} ${fmt(x)}`;
}

/** All combinations of the given number lists. */
export function cart(...lists: number[][]): number[][] {
  let acc: number[][] = [[]];
  for (const l of lists) acc = acc.flatMap((a) => l.map((v) => [...a, v]));
  return acc;
}

const norm = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[«»"'.,!?:;()\-–—_\s]+/g, ' ').trim();
const seen = new Set<string>();

export function bank(prefix: string, topicId: string) {
  const out: SubjectQuestion[] = [];
  let n = 0;

  function push(text: string, opts: string[], key: number | number[], explanation: string, difficulty: Diff) {
    const sig = norm(text) + '|' + opts.map(norm).sort().join('|');
    if (seen.has(sig) || new Set(opts.map(norm)).size !== opts.length) return;
    seen.add(sig);
    const len = opts.length;
    const shift = n % len;
    const options = [...opts.slice(shift), ...opts.slice(0, shift)];
    const move = (k: number) => (k - shift + len) % len;
    out.push({
      id: `${prefix}_${String(++n).padStart(4, '0')}`, topicId, text, options,
      answer: Array.isArray(key) ? key.map(move).sort((a, b) => a - b) : move(key), explanation, difficulty,
    });
  }

  return {
    out,
    /** Numeric item: key first, distractors from typical mistakes, generic ones if too few remain. */
    num(text: string, ans: number, wrong: number[], unit: string, explanation: string, d: Diff) {
      if (!Number.isFinite(ans) || ans <= 0) return;
      const u = unit ? ' ' + unit : '';
      const shown = new Set<string>([fmt(ans)]);
      const opts = [fmt(ans) + u];
      for (const v of [...wrong, ans * 2, ans / 2, ans * 10, ans / 10, ans * 4, ans / 4, ans * 3]) {
        if (opts.length === 4) break;
        if (!Number.isFinite(v) || v <= 0 || Math.abs(v - ans) < Math.abs(ans) * 0.02) continue;
        const s = fmt(v);
        if (shown.has(s)) continue;
        shown.add(s);
        opts.push(s + u);
      }
      push(text, opts, 0, explanation, d);
    },
    /** Text item: right option plus the first distinct wrong ones (3 by default). */
    pick(text: string, right: string, wrong: string[], explanation: string, d: Diff, count = 4) {
      const opts = [right];
      for (const w of wrong) if (opts.length < count && !opts.some((o) => norm(o) === norm(w))) opts.push(w);
      if (opts.length >= 3) push(text, opts, 0, explanation, d);
    },
    /** Multiple-answer item: every right option is a key. */
    multi(text: string, rights: string[], wrong: string[], explanation: string, d: Diff) {
      push(text, [...rights, ...wrong], rights.map((_, i) => i), explanation, d);
    },
  };
}

export type Bank = ReturnType<typeof bank>;

/**
 * Asks about each pair both ways ("what is the unit of X" / "which quantity has unit Y").
 * Wrong options are the other pairs' sides, picked by fixed offsets.
 */
export function pairs(b: Bank, list: [string, string][], ask: (l: string) => string, back: ((r: string) => string) | null, why: (l: string, r: string) => string, d: Diff) {
  const L = list.length;
  list.forEach(([l, r], i) => {
    const offs = [1, 2, 3, 5, 7].map((k) => list[(i + k) % L]);
    b.pick(ask(l), r, offs.map((p) => p[1]).filter((x) => x !== r), why(l, r), d);
    if (back) b.pick(back(r), l, offs.map((p) => p[0]).filter((x) => x !== l), why(l, r), d);
  });
}

/** Hand-written conceptual items: [text, right, wrong[], explanation, difficulty]. */
export function items(b: Bank, list: [string, string, string[], string, Diff][]) {
  for (const [t, r, w, e, d] of list) b.pick(t, r, w, e, d);
}

/** Seeded PRNG (mulberry32), so generated items stay the same between builds. */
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
    pick: <T,>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)],
  };
}

/** Distinct wrong options for an integer answer: typical slips first, then neighbours. */
export function nearInts(ans: number, extra: number[] = []): string[] {
  const out: string[] = [];
  for (const v of [...extra, ans + 1, ans - 1, ans + 2, ans - 2, ans * 2, ans + 10])
    if (Number.isInteger(v) && v >= 0 && v !== ans && !out.includes(String(v))) out.push(String(v));
  return out;
}
