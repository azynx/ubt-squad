import { parse } from './chem';

// Homologous series used by the organic generators (names as in Химия 10–11, Оспанова т.б.).
export interface Member { series: string; n: number; name: string; formula: string; molecular: string; general: string }

const ROOT = ['', 'мет', 'эт', 'проп', 'бут', 'пент', 'гекс', 'гепт', 'окт', 'нон', 'дек'];
const R = (n: number) => (n === 0 ? 'H' : n === 1 ? 'CH3' : `C${n}H${2 * n + 1}`);
const mol = (c: number, h: number, o = 0, nN = 0) => `C${c === 1 ? '' : c}H${h}${nN ? 'N' + (nN > 1 ? nN : '') : ''}${o ? 'O' + (o > 1 ? o : '') : ''}`.replace(/^C(?=H)/, 'C');

export const SERIES: Record<string, { label: string; general: string; members: Member[] }> = {};
function add(series: string, label: string, general: string, list: [number, string, string, string][]) {
  SERIES[series] = { label, general, members: list.map(([n, name, formula, molecular]) => ({ series, n, name, formula, molecular, general })) };
}
add('alkane', 'алкандар', 'CₙH₂ₙ₊₂', Array.from({ length: 10 }, (_, i) => i + 1).map((n) => [n, ROOT[n] + 'ан', mol(n, 2 * n + 2), mol(n, 2 * n + 2)]));
add('alkene', 'алкендер', 'CₙH₂ₙ', Array.from({ length: 7 }, (_, i) => i + 2).map((n) => [n, n === 2 ? 'этен (этилен)' : ROOT[n] + 'ен', mol(n, 2 * n), mol(n, 2 * n)]));
add('alkyne', 'алкиндер', 'CₙH₂ₙ₋₂', Array.from({ length: 7 }, (_, i) => i + 2).map((n) => [n, n === 2 ? 'этин (ацетилен)' : ROOT[n] + 'ин', mol(n, 2 * n - 2), mol(n, 2 * n - 2)]));
add('cyclo', 'циклоалкандар', 'CₙH₂ₙ', [3, 4, 5, 6].map((n) => [n, 'цикло' + ROOT[n] + 'ан', mol(n, 2 * n), mol(n, 2 * n)]));
add('arene', 'арендер', 'CₙH₂ₙ₋₆', [[6, 'бензол', 'C6H6', 'C6H6'], [7, 'толуол (метилбензол)', 'C6H5CH3', 'C7H8']]);
add('alcohol', 'бір атомды қаныққан спирттер', 'CₙH₂ₙ₊₁OH', Array.from({ length: 6 }, (_, i) => i + 1).map((n) => [n, ROOT[n] + 'анол', R(n) + 'OH', mol(n, 2 * n + 2, 1)]));
add('aldehyde', 'альдегидтер', 'CₙH₂ₙO', Array.from({ length: 5 }, (_, i) => i + 1).map((n) => [n, n === 1 ? 'метаналь (формальдегид)' : n === 2 ? 'этаналь (сірке альдегиді)' : ROOT[n] + 'аналь', n === 1 ? 'HCHO' : R(n - 1) + 'CHO', mol(n, 2 * n, 1)]));
add('acid', 'бір негізді қаныққан карбон қышқылдары', 'CₙH₂ₙO₂', Array.from({ length: 5 }, (_, i) => i + 1).map((n) => [n, n === 1 ? 'метан (құмырсқа) қышқылы' : n === 2 ? 'этан (сірке) қышқылы' : n === 4 ? 'бутан (май) қышқылы' : ROOT[n] + 'ан қышқылы', R(n - 1) + 'COOH', mol(n, 2 * n, 2)]));
add('amine', 'бірінші реттік қаныққан аминдер', 'CₙH₂ₙ₊₃N', Array.from({ length: 4 }, (_, i) => i + 1).map((n) => [n, ROOT[n] + 'иламин', R(n) + 'NH2', mol(n, 2 * n + 3, 0, 1)]));

export const ALL: Member[] = Object.values(SERIES).flatMap((s) => s.members);
/** Moles of O2 to burn 1 mol of CxHyOzNw completely to CO2, H2O and N2. */
export function o2For(molecular: string): number {
  const a = parse(molecular);
  return (a.C ?? 0) + (a.H ?? 0) / 4 - (a.O ?? 0) / 2;
}
export const atoms = (molecular: string) => parse(molecular);
/** Structural isomer counts of alkanes (Химия 10). */
export const ALKANE_ISOMERS: Record<number, number> = { 4: 2, 5: 3, 6: 5, 7: 9, 8: 18, 9: 35, 10: 75 };
