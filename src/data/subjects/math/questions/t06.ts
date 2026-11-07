import { Bank, F, Frac, MINUS, num, piN, piStr, range, signed } from '../gen';
import { TABLE_VALUES, arc, plusN, type TrigFn } from '../trig';

// 06 Тригонометриялық теңдеулер. Иррационал теңдеулер.
const b = new Bank('math_t06', 'math@2026/topic/06');
const Z = ', n ∈ Z';

/** General solution of fn(kx) = v, or null for no solutions; also typical wrong forms. */
function solve(fn: TrigFn, v: string, k: number): { right: string; wrong: string[]; why: string } | null {
  const a = arc(fn, v);
  if (a === null) return null;
  const A = a.div(k), P1 = new Frac(1, k), P2 = new Frac(2, k);
  const x = (s: string) => `x = ${s}${Z}`;
  if (fn === 'sin') {
    let right: string;
    const special = v === '0' || v === '1' || v === MINUS + '1';
    if (v === '0') right = x(piN(P1));
    else if (special) right = x(plusN(A, P2));
    else right = x(`(−1)ⁿ·${a.n < 0 ? `(${piStr(A)})` : piStr(A)} + ${piN(P1)}`);
    const H = new Frac(1, 2 * k);
    const wrong = v === '0'
      ? [x(piN(P2)), x(plusN(H, P1)), x(plusN(H, P2)), x(`(−1)ⁿ·${piStr(H)} + ${piN(P1)}`)]
      : [x(`±${piStr(new Frac(Math.abs(a.n), a.d).div(k))} + ${piN(P2)}`), x(plusN(A, P1)), x(`(−1)ⁿ·${piStr(new Frac(1, 2).sub(a).div(k))} + ${piN(P2)}`), x(plusN(A.neg(), P2))];
    return { right, wrong, why: special ? `sin t = ${v} дербес жағдайы: t = ${plusN(a, v === '0' ? F(1) : F(2))}; t = ${k === 1 ? 'x' : k + 'x'}.` : `sin t = a ⇒ t = (−1)ⁿ·arcsin a + πn; arcsin(${v}) = ${piStr(a)}${k === 1 ? '' : `, содан кейін ${k}-ге бөлеміз`}.` };
  }
  if (fn === 'cos') {
    let right: string;
    const special = v === '0' || v === '1' || v === MINUS + '1';
    if (v === '0') right = x(plusN(A, P1));
    else if (special) right = x(plusN(A, P2));
    else right = x(`±${piStr(A)} + ${piN(P2)}`);
    const H = new Frac(1, 2 * k);
    const wrong = v === '0' ? [x(piN(P1)), x(plusN(A, P2)), x(`(−1)ⁿ·${piStr(A)} + ${piN(P1)}`), x(piN(P2))]
      : special ? [x(piN(P1)), x(plusN(A.add(P1), P2)), x(plusN(H, P1)), x(plusN(A, P1))]
      : [x(`(−1)ⁿ·${piStr(A)} + ${piN(P1)}`), x(`±${piStr(A)} + ${piN(P1)}`), x(`±${piStr(new Frac(1, 2).sub(a).div(k).n < 0 ? new Frac(1, 2).sub(a).div(k).neg() : new Frac(1, 2).sub(a).div(k))} + ${piN(P2)}`), x(plusN(A.add(P1), P2))];
    return { right, wrong, why: special ? `cos t = ${v} дербес жағдайы: t = ${plusN(a, v === '0' ? F(1) : F(2))}; t = ${k === 1 ? 'x' : k + 'x'}.` : `cos t = a ⇒ t = ±arccos a + 2πn; arccos(${v}) = ${piStr(a)}${k === 1 ? '' : `, содан кейін ${k}-ге бөлеміз`}.` };
  }
  const name = fn === 'tg' ? 'arctg' : 'arcctg';
  return {
    right: x(plusN(A, P1)),
    wrong: v === '0'
      ? [x(plusN(A, P2)), x(plusN(fn === 'tg' ? new Frac(1, 2 * k) : F(0), P1)), x(plusN(new Frac(1, 4 * k), P1)), x(plusN(new Frac(1, 4 * k), P2))]
      : [x(plusN(A, P2)), x(`±${piStr(A.n < 0 ? A.neg() : A)} + ${piN(P2)}`), x(plusN(A.add(new Frac(1, 2 * k)), P1)), x(plusN(A.neg(), P1))],
    why: `${fn} t = a ⇒ t = ${name} a + πn; ${name}(${v}) = ${piStr(a)}${k === 1 ? '' : `, содан кейін ${k}-ге бөлеміз`}.`,
  };
}

const VALS: Record<TrigFn, string[]> = {
  sin: ['0', '1', MINUS + '1', '1/2', MINUS + '1/2', '√2/2', MINUS + '√2/2', '√3/2', MINUS + '√3/2'],
  cos: ['0', '1', MINUS + '1', '1/2', MINUS + '1/2', '√2/2', MINUS + '√2/2', '√3/2', MINUS + '√3/2'],
  tg: ['0', '1', MINUS + '1', '√3', MINUS + '√3', '√3/3', MINUS + '√3/3'],
  ctg: ['1', MINUS + '1', '√3', MINUS + '√3', '√3/3', MINUS + '√3/3', '0'],
};
for (const fn of ['sin', 'cos', 'tg', 'ctg'] as TrigFn[]) for (const v of VALS[fn]) for (const k of [1, 2, 3, 4]) {
  const s = solve(fn, v, k);
  if (!s) continue;
  const lhs = `${fn} ${k === 1 ? 'x' : k + 'x'}`;
  b.add(`${lhs} = ${v} теңдеуін шешіңіз.`, s.right, s.wrong.filter((w) => !/[·±]0 /.test(w)), s.why, k === 1 ? (v.length <= 2 ? 'easy' : 'medium') : 'hard');
}
// No solutions
for (const fn of ['sin', 'cos'] as TrigFn[]) for (const v of ['2', MINUS + '3', '3/2', '√3', MINUS + '5/4', '1,2']) {
  b.add(`${fn} x = ${v} теңдеуін шешіңіз.`, 'Шешімі жоқ', [`x = ${fn === 'sin' ? '(−1)ⁿ·arcsin' : '±arccos'} ${v} + ${fn === 'sin' ? 'πn' : '2πn'}${Z}`, `x = ${piN(F(1))}${Z}`, `x = π/2 + ${piN(F(2))}${Z}`],
    `|${fn} x| ≤ 1, ал |${v}| > 1, сондықтан теңдеудің шешімі жоқ.`, 'easy');
}
// Roots of fn x = v on [0; 2π) — how many and their sum
for (const fn of ['sin', 'cos'] as TrigFn[]) for (const v of TABLE_VALUES.filter((t) => !t.includes('√3') || t.includes('/2'))) {
  const a = arc(fn, v);
  if (!a) continue;
  const roots = new Set<string>();
  const vals: Frac[] = [];
  const addRoot = (f: Frac) => { let g = f; while (g.value < 0) g = g.add(2); while (g.value >= 2) g = g.sub(2); if (!roots.has(g.toString())) { roots.add(g.toString()); vals.push(g); } };
  if (fn === 'sin') { addRoot(a); addRoot(F(1).sub(a)); } else { addRoot(a); addRoot(a.neg()); }
  const sum = vals.reduce((s, x) => s.add(x), F(0));
  b.add(`${fn} x = ${v} теңдеуінің [0; 2π) аралығындағы түбірлерінің қосындысын табыңыз.`, piStr(sum), [piStr(sum.add(1)), piStr(vals[0]), piStr(sum.mul(2).add(sum.n === 0 ? 1 : 0))],
    `[0; 2π) аралығындағы түбірлері: ${vals.map(piStr).join('; ')}. Қосындысы ${piStr(sum)}.`, 'hard');
}
// Quadratic in sin/cos: sin²x − (1 + p)sinx + p = 0 style, ask the value of sin x
for (const fn of ['sin', 'cos'] as TrigFn[]) for (const [good, bad] of [[1, 2], [1, 3], [-1, 2], [-1, -3], [new Frac(1, 2), 2], [new Frac(-1, 2), 3], [0, 2], [0, -2]] as [Frac | number, number][]) {
  const g = F(good), s = g.add(bad), p = g.mul(bad);
  const t = `${fn} x`;
  const eqStr = `2${t.replace(' ', '²')} ${signed(s.mul(-2))}${t} ${signed(p.mul(2))} = 0`.replace(/ \+ 0(?= =)/, '');
  b.add(`${eqStr} теңдеуі берілген. ${t} мәнін табыңыз.`, g, [F(bad), g.neg(), s, s.neg(), p.add(1)],
    `t = ${t} деп белгілейміз: 2t² ${signed(s.mul(-2))}t ${signed(p.mul(2))} = 0, t = ${g} немесе t = ${num(bad)}. |${t}| ≤ 1, сондықтан ${t} = ${g}.`, 'hard');
}
// √(ax + c) = d
for (const a of [1, 2, 3, 4, 5]) for (const d of range(1, 8)) for (const x0 of [-2, 0, 1, 3, 4, 6, 10]) {
  const c = d * d - a * x0;
  b.add(`√(${a === 1 ? '' : a}x ${signed(c)}) = ${d} теңдеуін шешіңіз.`.replace(' + 0)', ')'), x0, [new Frac(d - c, a), new Frac(d * d + c, a), x0 + d],
    `Екі жағын квадраттаймыз: ${a === 1 ? '' : a}x ${signed(c)} = ${d * d}, x = ${num(x0)}. Тексеру: түбір астындағы өрнек ${d * d} ≥ 0.`, a === 1 ? 'easy' : 'medium');
}
for (const d of range(1, 7)) for (const a of [1, 2, 3]) {
  b.add(`√(${a === 1 ? '' : a}x + ${d * d}) = −${d} теңдеуін шешіңіз.`, 'Түбірі жоқ', [0, d, MINUS + d, 2 * d],
    `Арифметикалық квадрат түбір теріс бола алмайды, сондықтан теңдеудің түбірі жоқ.`, 'medium');
}
// √(x + a) = x + c — extraneous roots
for (const c of range(-4, 3)) for (const root of range(-2, 8)) {
  if (root + c < 0) continue;
  const a = (root + c) ** 2 - root;
  // x + a = x² + 2cx + c²  ⇒ x² + (2c − 1)x + (c² − a) = 0
  const other = 1 - 2 * c - root;
  const valid = [root, other].filter((x, i, arr) => arr.indexOf(x) === i && x + c >= 0 && x + a >= 0).sort((u, v) => u - v);
  const text = `√(x ${signed(a)}) = x ${signed(c)} теңдеуін шешіңіз.`.replace(' + 0)', ')').replace(' + 0 ', ' ');
  const ans = valid.map(num).join('; ');
  const rawBoth = [root, other].sort((u, v) => u - v).map(num).join('; ');
  b.add(text, ans, [rawBoth === ans ? `${num(-root)}` : rawBoth, `${num(other === root ? root + 1 : other)}`, `${num(-other)}`, 'Түбірі жоқ'],
    `Квадраттаймыз: x ${signed(a)} = (x ${signed(c)})², бұдан x = ${num(root)}${other !== root ? ` немесе x = ${num(other)}` : ''}. Шарт x ${signed(c)} ≥ 0 бойынша түбір${valid.length > 1 ? 'лері' : 'і'}: ${ans}.`, 'hard');
}

export const questions = b.out;
