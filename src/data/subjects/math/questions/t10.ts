import { Bank, F, Frac, MINUS, num, piStr, poly, range, rng, signed } from '../gen';
import { arc, plusN, type TrigFn } from '../trig';

// 10 Сызықтық, квадрат, рационал, қарапайым тригонометриялық, иррационал, көрсеткіштік, логарифмдік теңсіздіктер.
const b = new Bank('math_t10', 'math@2026/topic/10');
const r = rng(1010);
type End = number | Frac | null;
const e = (x: End, lo: boolean) => (x === null ? (lo ? `${MINUS}∞` : '+∞') : typeof x === 'number' ? num(x) : x.toString());
/** Interval string; null end = infinity. */
const iv = (lo: End, hi: End, lc = false, hc = false) => `${lo === null || !lc ? '(' : '['}${e(lo, true)}; ${e(hi, false)}${hi === null || !hc ? ')' : ']'}`;
const U = (a: string, c: string) => `${a} ∪ ${c}`;
const SIGN: Record<string, string> = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' };

// Linear: ax + c ▷ d
for (let i = 0; i < 160; i++) {
  const a = r.pick([2, 3, 4, 5, -2, -3, -4, -5]), x0 = r.int(-6, 9), c = r.int(-12, 12), op = r.pick(['>', '<', '≥', '≤']);
  const d = a * x0 + c;
  const real = a < 0 ? SIGN[op] : op;
  const closed = real === '≥' || real === '≤';
  const sol = real === '>' || real === '≥' ? iv(x0, null, closed) : iv(null, x0, false, closed);
  const flipped = real === '>' || real === '≥' ? iv(null, x0, false, closed) : iv(x0, null, closed);
  const bracket = real === '>' || real === '≥' ? iv(x0, null, !closed) : iv(null, x0, false, !closed);
  b.add(`${poly([a, c])} ${op} ${num(d)} теңсіздігін шешіңіз.`, sol, [flipped, bracket, real === '>' || real === '≥' ? iv(-x0, null, closed) : iv(null, -x0, false, closed)],
    `${poly([a, 0])} ${op} ${num(d - c)}; ${a < 0 ? `теріс санға (${num(a)}) бөлгенде таңба кері бұрылады: ` : ''}x ${real} ${num(x0)}.`, a < 0 ? 'medium' : 'easy');
}
// Quadratic (x − r1)(x − r2) ▷ 0
for (const r1 of range(-6, 5)) for (const r2 of range(r1 + 1, 8)) {
  const q = poly([1, -(r1 + r2), r1 * r2]);
  const inside = (c: boolean) => iv(r1, r2, c, c);
  const outside = (c: boolean) => U(iv(null, r1, false, c), iv(r2, null, c));
  const pick = (r1 + r2 + 20) % 4;
  const op = ['<', '≤', '>', '≥'][pick];
  const closed = op === '≤' || op === '≥';
  const ans = op === '<' || op === '≤' ? inside(closed) : outside(closed);
  const wrongs = [inside(!closed), outside(!closed), op === '<' || op === '≤' ? outside(closed) : inside(closed)];
  b.add(`${q} ${op} 0 теңсіздігін шешіңіз.`, ans, wrongs,
    `Түбірлері ${num(r1)} және ${num(r2)}. Парабола тармақтары жоғары, сондықтан ${op === '<' || op === '≤' ? 'теріс мәндер түбірлердің арасында' : 'оң мәндер түбірлерден тыс'}.`, 'medium');
  if (r2 - r1 >= 2) b.add(`${q} < 0 теңсіздігінің бүтін шешімдерінің санын табыңыз.`, r2 - r1 - 1, [r2 - r1 + 1, r2 - r1, r2 - r1 - 2 || r2 + r1 + 9],
    `Шешімі (${num(r1)}; ${num(r2)}), ішіндегі бүтін сандар: ${range(r1 + 1, r2 - 1).map(num).join(', ')} — барлығы ${r2 - r1 - 1}.`, 'easy');
}
// Rational (x − a)/(x − c) ≤ 0
for (const a of range(-5, 5)) for (const c of [-4, -1, 2, 3, 6]) {
  if (a === c) continue;
  const lo = Math.min(a, c), hi = Math.max(a, c);
  const ans = iv(lo, hi, lo === a, hi === a);
  b.add(`(x ${signed(-a)})/(x ${signed(-c)}) ≤ 0 теңсіздігін шешіңіз.`.replace('x + 0', 'x'), ans, [iv(lo, hi, true, true), iv(lo, hi), U(iv(null, lo, false, lo === a), iv(hi, null, hi === a))],
    `Интервалдар әдісі: алымның нөлі ${num(a)} (шешімге кіреді), бөлімнің нөлі ${num(c)} (кірмейді). Бөлшек ${num(lo)} мен ${num(hi)} арасында теріс: ${ans}.`, 'hard');
}
// Exponential: a^(x + m) ▷ a^n, bases > 1 and < 1
for (const [a, name] of [[2, '2'], [3, '3'], [5, '5'], [0.5, '(1/2)'], [1 / 3, '(1/3)']] as [number, string][]) for (const n of range(-2, 4)) for (const m of [-1, 0, 2]) {
  const val = a ** n;
  const valStr = val >= 1 ? num(Math.round(val)) : `1/${Math.round(1 / val)}`;
  const x0 = n - m;
  const grow = a > 1;
  const ans = grow ? iv(x0, null) : iv(null, x0);
  b.add(`${name}^(x${m ? ` ${signed(m)}` : ''}) > ${valStr} теңсіздігін шешіңіз.`, ans, [grow ? iv(null, x0) : iv(x0, null), grow ? iv(x0 + 2 * m || x0 + 1, null) : iv(null, x0 + 2 * m || x0 + 1), grow ? iv(x0, null, true) : iv(null, x0, false, true)],
    `${valStr} = ${name}^${num(n)}. Негіз ${grow ? '1-ден үлкен, функция өседі — таңба сақталады' : '0 мен 1 арасында, функция кемиді — таңба кері бұрылады'}: x ${signed(m)} ${grow ? '>' : '<'} ${num(n)}, x ${grow ? '>' : '<'} ${num(x0)}.`.replace(' + 0 ', ' '), grow ? 'easy' : 'medium');
}
// Logarithmic: log_a(x − m) < n
for (const [a, name] of [[2, 'log₂'], [3, 'log₃'], [5, 'log₅'], [0.5, 'log₁/₂']] as [number, string][]) for (const n of range(1, 3)) for (const m of [0, 1, -2, 3]) {
  const lim = a ** n + m;
  const ans = a > 1 ? iv(m, lim) : iv(lim, null);
  const arg = m === 0 ? 'x' : `(x ${signed(-m)})`;
  b.add(`${name}${m === 0 ? ' ' : ''}${arg} < ${n} теңсіздігін шешіңіз.`, ans, [a > 1 ? iv(null, lim) : iv(m, lim), a > 1 ? iv(m, lim, false, true) : iv(lim, null, true), a > 1 ? iv(lim, null) : iv(null, lim)],
    `Анықталу облысы: x > ${num(m)}. ${a > 1 ? `Негіз > 1: x ${signed(-m)} < ${num(a ** n)}` : `Негіз < 1, таңба бұрылады: x ${signed(-m)} > ${num(a ** n)}`}. Жауабы ${ans}.`.replace('x + 0', 'x'), a > 1 ? 'medium' : 'hard');
}
// Irrational: √(x − a) < c, √(x − a) ≥ c
for (const a of range(-3, 5)) for (const c of range(1, 4)) {
  const arg = a === 0 ? 'x' : `x ${signed(-a)}`;
  b.add(`√(${arg}) < ${c} теңсіздігін шешіңіз.`, iv(a, a + c * c, true), [iv(null, a + c * c), iv(a, a + c * c), iv(a, a + c, true)],
    `Шарттар: ${arg} ≥ 0 және ${arg} < ${c * c}, яғни ${num(a)} ≤ x < ${num(a + c * c)}.`, 'medium');
  b.add(`√(${arg}) ≥ ${c} теңсіздігін шешіңіз.`, iv(a + c * c, null, true), [iv(a + c, null, true), iv(a, null, true), iv(a + c * c, null)],
    `Екі жағын квадраттаймыз: ${arg} ≥ ${c * c}, x ≥ ${num(a + c * c)}.`, 'medium');
}
// Simple trig inequalities
const tri = (lo: Frac, hi: Frac, per: number, c: boolean) => `${c ? '[' : '('}${plusN(lo, F(per))}; ${plusN(hi, F(per))}${c ? ']' : ')'}`;
for (const fn of ['sin', 'cos'] as TrigFn[]) for (const v of ['1/2', '√2/2', '√3/2', '−1/2', '−√2/2', '−√3/2', '0']) for (const op of ['>', '<', '≥', '≤']) {
  const a = arc(fn, v)!;
  const c = op === '≥' || op === '≤';
  const big = op === '>' || op === '≥';
  let lo: Frac, hi: Frac;
  if (fn === 'sin') [lo, hi] = big ? [a, F(1).sub(a)] : [F(-1).sub(a), a];
  else [lo, hi] = big ? [a.neg(), a] : [a, F(2).sub(a)];
  const ans = tri(lo, hi, 2, c);
  const wrongs = [tri(lo, hi, 1, c), tri(lo, hi, 2, !c), fn === 'sin' ? (big ? tri(F(-1).sub(a), a, 2, c) : tri(a, F(1).sub(a), 2, c)) : (big ? tri(a, F(2).sub(a), 2, c) : tri(a.neg(), a, 2, c))];
  b.add(`${fn} x ${op} ${v} теңсіздігін шешіңіз.`, ans, wrongs.filter((w) => w !== ans),
    `Бірлік шеңберден ${fn === 'sin' ? 'ординатасы' : 'абсциссасы'} ${v} ${big ? 'үлкен' : 'кіші'} нүктелер доғасын аламыз: ${ans}, n ∈ Z.`, 'hard');
}
for (const v of ['0', '1', '√3', '√3/3', '−1', '−√3', '−√3/3']) for (const op of ['>', '<']) {
  const a = arc('tg', v)!;
  const ans = op === '>' ? `(${piStr(a)} + πn; π/2 + πn)` : `(−π/2 + πn; ${piStr(a)} + πn)`;
  const wr = op === '>' ? [`(−π/2 + πn; ${piStr(a)} + πn)`, `(${piStr(a)} + 2πn; π/2 + 2πn)`, `[${piStr(a)} + πn; π/2 + πn]`] : [`(${piStr(a)} + πn; π/2 + πn)`, `(−π/2 + 2πn; ${piStr(a)} + 2πn)`, `(−π/2 + πn; ${piStr(a)} + πn]`];
  b.add(`tg x ${op} ${v} теңсіздігін шешіңіз.`, ans, wr,
    `tg x функциясы (−π/2; π/2) аралығында өседі, периоды π. arctg(${v}) = ${piStr(a)}, сондықтан жауабы ${ans}, n ∈ Z.`, 'hard');
}

export const questions = b.out;
