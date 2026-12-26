// Checked chemistry data for the generators. Relative atomic masses are the rounded school
// values printed in the periodic table of the Kazakh textbooks (Оспанова, Аухадиева,
// Белоусова, «Мектеп»; Усманова и др., «Атамұра»): Cl = 35,5, Cu = 64, others to integers.

export interface Element {
  z: number; sym: string; name: string; ar: number; period: number; group: number;
  /** Pauling electronegativity (main-group elements only). */
  en?: number;
  metal: boolean;
}

// [Z, symbol, Kazakh name, Ar, period, group 1–18, EN, metal]
const RAW: [number, string, string, number, number, number, number | null, boolean][] = [
  [1, 'H', 'сутек', 1, 1, 1, 2.2, false], [2, 'He', 'гелий', 4, 1, 18, null, false],
  [3, 'Li', 'литий', 7, 2, 1, 0.98, true], [4, 'Be', 'бериллий', 9, 2, 2, 1.57, true],
  [5, 'B', 'бор', 11, 2, 13, 2.04, false], [6, 'C', 'көміртек', 12, 2, 14, 2.55, false],
  [7, 'N', 'азот', 14, 2, 15, 3.04, false], [8, 'O', 'оттек', 16, 2, 16, 3.44, false],
  [9, 'F', 'фтор', 19, 2, 17, 3.98, false], [10, 'Ne', 'неон', 20, 2, 18, null, false],
  [11, 'Na', 'натрий', 23, 3, 1, 0.93, true], [12, 'Mg', 'магний', 24, 3, 2, 1.31, true],
  [13, 'Al', 'алюминий', 27, 3, 13, 1.61, true], [14, 'Si', 'кремний', 28, 3, 14, 1.9, false],
  [15, 'P', 'фосфор', 31, 3, 15, 2.19, false], [16, 'S', 'күкірт', 32, 3, 16, 2.58, false],
  [17, 'Cl', 'хлор', 35.5, 3, 17, 3.16, false], [18, 'Ar', 'аргон', 40, 3, 18, null, false],
  [19, 'K', 'калий', 39, 4, 1, 0.82, true], [20, 'Ca', 'кальций', 40, 4, 2, 1.0, true],
  [21, 'Sc', 'скандий', 45, 4, 3, null, true], [22, 'Ti', 'титан', 48, 4, 4, null, true],
  [23, 'V', 'ванадий', 51, 4, 5, null, true], [24, 'Cr', 'хром', 52, 4, 6, null, true],
  [25, 'Mn', 'марганец', 55, 4, 7, null, true], [26, 'Fe', 'темір', 56, 4, 8, null, true],
  [27, 'Co', 'кобальт', 59, 4, 9, null, true], [28, 'Ni', 'никель', 59, 4, 10, null, true],
  [29, 'Cu', 'мыс', 64, 4, 11, null, true], [30, 'Zn', 'мырыш', 65, 4, 12, null, true],
  [31, 'Ga', 'галлий', 70, 4, 13, 1.81, true], [32, 'Ge', 'германий', 73, 4, 14, 2.01, true],
  [33, 'As', 'мышьяк', 75, 4, 15, 2.18, false], [34, 'Se', 'селен', 79, 4, 16, 2.55, false],
  [35, 'Br', 'бром', 80, 4, 17, 2.96, false], [36, 'Kr', 'криптон', 84, 4, 18, null, false],
  [37, 'Rb', 'рубидий', 85.5, 5, 1, 0.82, true], [38, 'Sr', 'стронций', 88, 5, 2, 0.95, true],
  [47, 'Ag', 'күміс', 108, 5, 11, null, true], [50, 'Sn', 'қалайы', 119, 5, 14, null, true],
  [53, 'I', 'йод', 127, 5, 17, 2.66, false], [55, 'Cs', 'цезий', 133, 6, 1, 0.79, true],
  [56, 'Ba', 'барий', 137, 6, 2, 0.89, true], [74, 'W', 'вольфрам', 184, 6, 6, null, true],
  [78, 'Pt', 'платина', 195, 6, 10, null, true], [79, 'Au', 'алтын', 197, 6, 11, null, true],
  [80, 'Hg', 'сынап', 201, 6, 12, null, true], [82, 'Pb', 'қорғасын', 207, 6, 14, null, true],
];

export const ELEMENTS: Element[] = RAW.map(([z, sym, name, ar, period, group, en, metal]) => ({ z, sym, name, ar, period, group, en: en ?? undefined, metal }));
export const EL: Record<string, Element> = Object.fromEntries(ELEMENTS.map((e) => [e.sym, e]));
export const byZ = (z: number) => ELEMENTS.find((e) => e.z === z)!;
export const isMain = (e: Element) => e.group <= 2 || e.group >= 13;
/** Roman group number of the short table (main subgroup "A" for s- and p-elements). */
export const roman = (g: number) => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][(g <= 2 ? g : g >= 13 ? g - 10 : Math.min(g, 8)) - 1];
export const groupLabel = (e: Element) => `${e.group} (${isMain(e) ? roman(e.group) + 'A' : e.group === 11 ? 'IB' : e.group === 12 ? 'IIB' : roman(e.group) + 'B'})`;

const SUB: Record<string, string> = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const SUP: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' };
/** "Al2(SO4)3" → "Al₂(SO₄)₃". Digits after a letter or ")" become subscripts; a leading coefficient stays. */
export const sub = (f: string) => f.replace(/(?<=[A-Za-z)\]])(\d+)/g, (d) => [...d].map((c) => SUB[c]).join(''));
export const sup = (s: string) => [...s].map((c) => SUP[c] ?? c).join('');

/** Parses a formula with parentheses and hydrate dots, e.g. "CuSO4·5H2O", "(CH3COO)2Mg". */
export function parse(formula: string): Record<string, number> {
  const total: Record<string, number> = {};
  for (const part of formula.split('·')) {
    const m = /^(\d+)(.*)$/.exec(part);
    const k = m ? Number(m[1]) : 1;
    const body = m ? m[2] : part;
    const counts = parseBody(body);
    for (const [s, c] of Object.entries(counts)) total[s] = (total[s] ?? 0) + c * k;
  }
  return total;
}
function parseBody(f: string): Record<string, number> {
  const stack: Record<string, number>[] = [{}];
  const re = /([A-Z][a-z]?)(\d*)|([(\[])|([)\]])(\d*)/g;
  let m: RegExpExecArray | null;
  let consumed = 0;
  while ((m = re.exec(f))) {
    if (m.index !== consumed) throw new Error(`bad formula ${f}`);
    consumed = re.lastIndex;
    if (m[1]) {
      if (!EL[m[1]]) throw new Error(`unknown element ${m[1]} in ${f}`);
      const top = stack[stack.length - 1];
      top[m[1]] = (top[m[1]] ?? 0) + (m[2] ? Number(m[2]) : 1);
    } else if (m[3]) stack.push({});
    else {
      const inner = stack.pop()!;
      const k = m[5] ? Number(m[5]) : 1;
      const top = stack[stack.length - 1];
      for (const [s, c] of Object.entries(inner)) top[s] = (top[s] ?? 0) + c * k;
    }
  }
  if (consumed !== f.length || stack.length !== 1) throw new Error(`bad formula ${f}`);
  return stack[0];
}

export const molar = (formula: string) => Math.round(Object.entries(parse(formula)).reduce((s, [el, c]) => s + EL[el].ar * c, 0) * 100) / 100;

/** Mass fraction (%) of an element in a compound. */
export const omega = (formula: string, el: string) => (EL[el].ar * (parse(formula)[el] ?? 0) * 100) / molar(formula);

// ---------- electron configurations (Z ≤ 36), Klechkowski order with the Cr and Cu exceptions

const ORDER: [string, number][] = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2], ['3d', 10], ['4p', 6]];
export function config(z: number): [string, number][] {
  let left = z;
  const out: [string, number][] = [];
  for (const [o, cap] of ORDER) {
    if (!left) break;
    const n = Math.min(cap, left);
    out.push([o, n]);
    left -= n;
  }
  const fix = (d: number) => { out.find((x) => x[0] === '4s')![1] = 1; out.find((x) => x[0] === '3d')![1] = d; };
  if (z === 24) fix(5);
  if (z === 29) fix(10);
  // written in the order of levels: 3d before 4s
  return out.sort((a, b) => key(a[0]) - key(b[0]));
}
const key = (o: string) => Number(o[0]) * 10 + 'spdf'.indexOf(o[1]);
/** s, p or d: the sublevel filled last in the Klechkowski order. */
export function blockOf(z: number): string {
  const c = config(z);
  let last = '1s';
  for (const [o] of ORDER) if (c.some((x) => x[0] === o && x[1] > 0)) last = o;
  return last[1];
}
export const configText = (z: number) => config(z).map(([o, n]) => o + sup(String(n))).join('');
/** Electrons on each energy level, e.g. Na → [2, 8, 1]. */
export function levels(z: number): number[] {
  const l = [0, 0, 0, 0];
  for (const [o, n] of config(z)) l[Number(o[0]) - 1] += n;
  return l.filter((x, i) => x > 0 || i === 0);
}

// ---------- reactions: every equation is checked for atom balance when the module loads

export interface Reaction {
  /** "2Na + 2H2O = 2NaOH + H2" (formulas in plain digits). */
  eq: string;
  /** Free-text conditions shown with the equation, e.g. "t°". */
  note?: string;
}
export interface Species { k: number; f: string; gas: boolean }

/** Gases at normal conditions (н.ж.) among the formulas used in the equations. */
export const GASES = new Set(['H2', 'O2', 'N2', 'Cl2', 'F2', 'CO2', 'CO', 'SO2', 'NH3', 'NO', 'NO2', 'H2S', 'HCl', 'CH4', 'C2H6', 'C2H4', 'C2H2', 'C3H8', 'C3H6', 'C4H10', 'HBr', 'HF', 'CH3NH2', 'N2O', 'SO3g', 'PH3', 'SiH4']);

export function sides(eq: string): [Species[], Species[]] {
  const side = (s: string) => s.split(' + ').map((t) => {
    const m = /^(\d*)(.+)$/.exec(t.trim())!;
    return { k: m[1] ? Number(m[1]) : 1, f: m[2], gas: GASES.has(m[2]) };
  });
  const [l, r] = eq.split(' = ');
  return [side(l), side(r)];
}
export function balanced(eq: string): boolean {
  const [l, r] = sides(eq);
  const sum = (xs: Species[]) => {
    const t: Record<string, number> = {};
    for (const x of xs) for (const [el, c] of Object.entries(parse(x.f))) t[el] = (t[el] ?? 0) + c * x.k;
    return t;
  };
  const a = sum(l), b = sum(r);
  return Object.keys({ ...a, ...b }).every((el) => a[el] === b[el]);
}
export const eqText = (eq: string) => sides(eq).map((s) => s.map((x) => (x.k > 1 ? x.k : '') + sub(x.f)).join(' + ')).join(' → ');

export function checkReactions(list: string[]) {
  for (const eq of list) if (!balanced(eq)) throw new Error(`Unbalanced equation: ${eq}`);
  return list;
}

/** Oxidation state of `target` in a formula, given fixed states of the other elements. */
const FIXED: Record<string, number> = { H: 1, O: -2, Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Mg: 2, Ca: 2, Ba: 2, Sr: 2, Al: 3, Zn: 2, Ag: 1, F: -1 };
export function oxState(formula: string, target: string, fixed: Record<string, number> = {}, charge = 0): number {
  const atoms = parse(formula);
  let s = charge;
  for (const [el, c] of Object.entries(atoms)) {
    if (el === target) continue;
    const v = fixed[el] ?? FIXED[el];
    if (v === undefined) throw new Error(`no fixed state for ${el} in ${formula}`);
    s -= v * c;
  }
  return s / atoms[target];
}
export const signed = (n: number) => (n > 0 ? '+' + n : n < 0 ? '−' + -n : '0');
