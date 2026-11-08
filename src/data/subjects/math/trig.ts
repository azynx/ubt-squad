import { F, Frac, MINUS, piN, piStr } from './gen';

// Exact trigonometric values for angles that are multiples of 30° and 45°,
// and the arc functions of table values. Used by the trigonometry generators.

export const neg = (s: string) => (s === '0' ? '0' : s.startsWith(MINUS) ? s.slice(1) : MINUS + s);
const SIN_REF: Record<number, string> = { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1' };
const TG_REF: Record<number, string | null> = { 0: '0', 30: '√3/3', 45: '1', 60: '√3', 90: null };
const CTG_REF: Record<number, string | null> = { 0: null, 30: '√3', 45: '1', 60: '√3/3', 90: '0' };

export type TrigFn = 'sin' | 'cos' | 'tg' | 'ctg';
const mod = (a: number, m: number) => ((a % m) + m) % m;

export function trigVal(fn: TrigFn, deg: number): string | null {
  if (fn === 'cos') return trigVal('sin', deg + 90);
  if (fn === 'sin') {
    const s = mod(deg, 360);
    if (s <= 90) return SIN_REF[s] ?? null;
    if (s <= 180) return SIN_REF[180 - s] ?? null;
    const r = SIN_REF[s <= 270 ? s - 180 : 360 - s];
    return r === undefined ? null : neg(r);
  }
  const t = mod(deg, 180);
  const ref = t <= 90 ? t : 180 - t;
  const tbl = fn === 'tg' ? TG_REF : CTG_REF;
  const v = tbl[ref];
  if (v === undefined || v === null) return null;
  return t <= 90 ? v : neg(v);
}

export const TABLE_VALUES = ['0', '1/2', '√2/2', '√3/2', '1', '√3', '√3/3'].flatMap((v) => (v === '0' ? [v] : [v, neg(v)]));

/** Degrees → radians as a π fraction string. */
export const rad = (deg: number) => piStr(new Frac(deg, 180));

/** arcsin / arccos / arctg / arcctg of a table value as a multiple of π, or null. */
const ARCSIN: Record<string, Frac> = { '0': F(0), '1/2': new Frac(1, 6), '√2/2': new Frac(1, 4), '√3/2': new Frac(1, 3), '1': new Frac(1, 2) };
const ARCTG: Record<string, Frac> = { '0': F(0), '√3/3': new Frac(1, 6), '1': new Frac(1, 4), '√3': new Frac(1, 3) };
export function arc(fn: TrigFn, v: string): Frac | null {
  const negv = v.startsWith(MINUS);
  const a = negv ? v.slice(1) : v;
  if (fn === 'sin') { const r = ARCSIN[a]; return r ? (negv ? r.neg() : r) : null; }
  if (fn === 'tg') { const r = ARCTG[a]; return r ? (negv ? r.neg() : r) : null; }
  if (fn === 'cos') { const r = ARCSIN[a]; return r ? new Frac(1, 2).sub(negv ? r.neg() : r) : null; }
  const r = ARCTG[a];
  return r ? new Frac(1, 2).sub(negv ? r.neg() : r) : null;
}

/** "a + b" with π fractions, e.g. "π/6 + 2πn" or "−π/6 + πn/2". */
export const plusN = (a: Frac, per: Frac) => (a.n === 0 ? piN(per) : `${piStr(a)} + ${piN(per)}`);
