// Helpers for the generated Math questions.
// Inside backticks is math: `x^{2}`, `\f{top}{bottom}`, `\r{under the root}` (see ui/RichText.tsx).
import type { Rng } from '../rng';
import type { Difficulty, Draft, MathSkill } from '../types';

export interface Template {
  id: string;
  skill: MathSkill;
  level: Difficulty;
  /** The answer is a number, so it can also be asked as a typed response. */
  spr: boolean;
  make: (r: Rng) => Draft;
}

export const define = (skill: MathSkill, level: Difficulty, spr: boolean, make: Template['make']): Template => ({
  id: `${skill}${level}`, skill, level, spr, make,
});

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

export const tidy = (n: number) => {
  const value = Math.round(n * 1e6) / 1e6;
  return Object.is(value, -0) ? 0 : value;
};

/** A plain number as text, with a real minus sign left to the renderer. */
export const num = (n: number) => String(tidy(n));

/** A reduced fraction as a value: "5/3", "-2". */
export function ratio(top: number, bottom: number): string {
  const sign = top * bottom < 0 ? '-' : '';
  const d = gcd(top, bottom);
  const a = Math.abs(top) / d;
  const b = Math.abs(bottom) / d;
  return b === 1 ? `${sign}${a}` : `${sign}${a}/${b}`;
}

export const thousands = (n: number) => String(tidy(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** "3x^{2} - x + 4" from [[3, 'x^{2}'], [-1, 'x'], [4, '']]. */
export function sum(terms: Array<[number, string]>): string {
  let out = '';
  for (const [k, v] of terms) {
    if (!k) continue;
    const size = Math.abs(k);
    const body = v && size === 1 ? v : `${num(size)}${v}`;
    if (!out) out = k < 0 ? `-${body}` : body;
    else out += k < 0 ? ` - ${body}` : ` + ${body}`;
  }
  return out || '0';
}

export const line = (m: number, b: number, v = 'x') => sum([[m, v], [b, '']]);

/** (x - 3) for a root of 3, (x + 2) for a root of -2. */
export const factor = (root: number, v = 'x') => (root === 0 ? v : `(${line(1, -root, v)})`);

/** Wraps math for the renderer. */
export const m = (text: string | number) => `\`${text}\``;

const valueOf = (text: string): number => {
  const clean = text.replace(/`/g, '');
  const parts = /^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/.exec(clean);
  if (!parts) return NaN;
  return Number(parts[1]) / (parts[2] ? Number(parts[2]) : 1);
};

/**
 * Three distinct distractors. Candidates that collide with the answer or with each other are
 * dropped; numeric answers are topped up with nearby slips so there are always three.
 */
export function wrongs(answer: string, candidates: Array<[string | number, string]>): Array<[string, string]> {
  const key = valueOf(answer);
  const same = (a: string, b: string) => a === b || Math.abs(valueOf(a) - valueOf(b)) < 1e-9;
  const out: Array<[string, string]> = [];
  const add = (text: string, why: string) => {
    if (out.length >= 3 || same(text, answer) || out.some(([seen]) => same(seen, text))) return;
    out.push([text, why]);
  };
  for (const [value, why] of candidates) add(typeof value === 'number' ? num(value) : value, why);

  if (Number.isFinite(key)) {
    const step = Number.isInteger(key) ? 1 : Math.abs(key) < 1 ? 0.1 : 0.5;
    for (let k = 1; out.length < 3 && k < 12; k++) {
      add(num(key + step * k), 'A small arithmetic slip lands here. Substitute it back to see that it fails.');
      if (key - step * k >= 0 || key < 0) add(num(key - step * k), 'A small arithmetic slip lands here. Substitute it back to see that it fails.');
    }
  }
  return out;
}

export const close = (a: number, b: number) => Math.abs(a - b) < 1e-7;
