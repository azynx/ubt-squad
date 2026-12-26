import { Bank, F, Frac, num, par, poly, range, rng } from '../gen';

// 13 Математикалық анализ бастамалары. Математикалық модельдеу арқылы есеп шығару.
const b = new Bank('math_t13', 'math@2026/topic/13');
const r = rng(1313);
const evalP = (cs: number[], x: number) => cs.reduce((s, c) => s * x + c, 0);
const deriv = (cs: number[]) => cs.slice(0, -1).map((c, i) => c * (cs.length - 1 - i));

// Derivative formula of a polynomial
for (let i = 0; i < 120; i++) {
  const deg = r.pick([2, 3, 3, 4]);
  const cs = range(0, deg).map((j) => (j === 0 ? r.pick([1, 2, 3, -1, -2, 4, 5]) : r.int(-6, 6)));
  const d = deriv(cs);
  const noPow = cs.slice(0, -1).map((c) => c); // forgot to multiply by the power
  b.add(`f(x) = ${poly(cs)} функциясының туындысын табыңыз.`, poly(d), [poly(noPow), poly([...d.slice(0, -1), d[d.length - 1] + (cs[cs.length - 1] || 1)]), poly(d.map((c, j) => (j === 0 ? c / (deg) : c)))],
    `(xⁿ)' = n·xⁿ⁻¹, тұрақтының туындысы 0: f'(x) = ${poly(d)}.`, deg <= 2 ? 'easy' : 'medium');
}
// f'(x0)
for (let i = 0; i < 120; i++) {
  const cs = [r.pick([1, 2, -1, 3]), r.int(-5, 5), r.int(-6, 6), r.int(-9, 9)];
  const x0 = r.int(-3, 3);
  const d = deriv(cs);
  const v = evalP(d, x0);
  b.add(`f(x) = ${poly(cs)} болса, f'(${num(x0)}) мәнін табыңыз.`, v, [evalP(cs, x0), evalP(d, -x0), v + cs[2]],
    `f'(x) = ${poly(d)}; f'(${num(x0)}) = ${num(v)}.`, 'medium');
}
// Tangent slope / angle
for (const a of [1, 2, -1]) for (const c of [-4, -2, 0, 2]) for (const x0 of [-1, 0, 1, 2]) {
  const k = 2 * a * x0 + c;
  b.add(`y = ${poly([a, c, 1])} параболасына абсциссасы x₀ = ${num(x0)} нүктесінде жүргізілген жанаманың бұрыштық коэффициентін табыңыз.`, k, [a * x0 * x0 + c * x0 + 1, a * x0 + c, -k],
    `Бұрыштық коэффициент k = y'(x₀); y' = ${poly([2 * a, c])}, k = ${num(k)}.`, 'medium');
}
// Tangent line equation
for (const a of [1, 2, -1]) for (const x0 of [-2, -1, 1, 2, 3]) {
  const cs = [a, 0, 0];
  const y0 = a * x0 * x0, k = 2 * a * x0, m = y0 - k * x0;
  b.add(`y = ${poly(cs)} функциясының графигіне x₀ = ${num(x0)} нүктесінде жүргізілген жанаманың теңдеуі:`, `y = ${poly([k, m])}`, [`y = ${poly([k, y0])}`, `y = ${poly([y0, m])}`, `y = ${poly([-k, m])}`],
    `y = f(x₀) + f'(x₀)(x − x₀): f(${num(x0)}) = ${num(y0)}, f'(${num(x0)}) = ${num(k)}; y = ${poly([k, m])}.`, 'hard');
}
// Vertex / extreme values of quadratic
for (const a of [1, 2, -1, -2, 3]) for (const x0 of range(-4, 4)) for (const y0 of [-5, 0, 3]) {
  const B = -2 * a * x0, C = a * x0 * x0 + y0;
  b.add(`f(x) = ${poly([a, B, C])} функциясының ${a > 0 ? 'ең кіші' : 'ең үлкен'} мәнін табыңыз.`, y0, [x0, C, y0 + a],
    `f'(x) = ${poly([2 * a, B])} = 0 ⇒ x = ${num(x0)}; f(${num(x0)}) = ${num(y0)}.`, Math.abs(a) === 1 ? 'easy' : 'medium');
}
// Extremum points of cubic x³ − 3k²x
for (const k of range(1, 6)) for (const m of [0, 2, -5]) {
  const cs = [1, 0, -3 * k * k, m];
  b.add(`f(x) = ${poly(cs)} функциясының максимум нүктесін табыңыз.`, -k, [k, 0, 3 * k * k],
    `f'(x) = 3x² − ${3 * k * k} = 0 ⇒ x = ±${k}. x = −${k} нүктесінде туынды таңбасы «+»-тен «−»-ке ауысады — максимум.`, 'hard');
  b.add(`f(x) = ${poly(cs)} функциясының минимум нүктесін табыңыз.`, k, [-k, 0, k * k],
    `f'(x) = 3x² − ${3 * k * k} = 0 ⇒ x = ±${k}. x = ${k} нүктесінде туынды «−»-тен «+»-ке ауысады — минимум.`, 'hard');
}
// Monotonicity of quadratic
for (const a of [1, -1, 2]) for (const x0 of range(-3, 4)) {
  const B = -2 * a * x0;
  const inc = a > 0 ? `[${num(x0)}; +∞)` : `(−∞; ${num(x0)}]`;
  const dec = a > 0 ? `(−∞; ${num(x0)}]` : `[${num(x0)}; +∞)`;
  b.add(`f(x) = ${poly([a, B, 1])} функциясының өсу аралығын табыңыз.`, inc, [dec, `[${num(-x0)}; +∞)`, `(−∞; ${num(-x0)}]`],
    `f'(x) = ${poly([2 * a, B])} ≥ 0 ⇒ x ${a > 0 ? '≥' : '≤'} ${num(x0)}.`, 'medium');
}
// Motion: s(t) → v(t), a(t)
for (const p of [1, 2]) for (const q of [2, 3, 4, 5]) for (const t of [2, 3, 4]) {
  const v = 3 * p * t * t + 2 * q * t, acc = 6 * p * t + 2 * q;
  b.add(`Нүкте s(t) = ${poly([p, q, 0, 0], 't')} (м) заңы бойынша қозғалады. t = ${t} с кездегі жылдамдығын табыңыз.`, v, [p * t ** 3 + q * t * t, acc, 3 * p * t + 2 * q],
    `v(t) = s'(t) = ${poly([3 * p, 2 * q, 0], 't')}; v(${t}) = ${v} м/с.`, 'medium', 'м/с');
  b.add(`Нүкте s(t) = ${poly([p, q, 0, 0], 't')} (м) заңы бойынша қозғалады. t = ${t} с кездегі үдеуін табыңыз.`, acc, [v, 6 * p + 2 * q, 3 * p * t + q],
    `a(t) = v'(t) = s''(t) = ${poly([6 * p, 2 * q], 't')}; a(${t}) = ${acc} м/с².`, 'hard', 'м/с²');
}
// Antiderivative and definite integrals
for (const k of [1, 2, 3, 4, 6]) for (const n of [1, 2, 3]) {
  const top = `${k * (n + 1) === n + 1 ? '' : k}x${'²³⁴'[n - 1]}`;
  const F1 = new Frac(k, n + 1);
  const ans = F1.d === 1 ? `${F1.n === 1 ? '' : F1.n}x${'²³⁴'[n - 1]} + C` : `${F1.n === 1 ? '' : F1.n}x${'²³⁴'[n - 1]}/${F1.d} + C`;
  b.add(`f(x) = ${poly([k * (n + 1) / (n + 1), ...Array(n).fill(0)])} функциясының алғашқы функцияларының жалпы түрі:`, ans, [`${k * n === 1 ? '' : k * n}x${n > 1 ? '¹²³'[n - 2] : ''} + C`.replace('x¹', 'x'), `${top} + C`, `${k}x${'²³⁴'[n - 1]} + C`],
    `∫xⁿdx = xⁿ⁺¹/(n + 1) + C, сондықтан алғашқы функция ${ans}.`, 'medium');
}
for (const k of [1, 2, 3, 4]) for (const m of [-2, 0, 1, 3]) for (const [lo, hi] of [[0, 2], [1, 3], [0, 3], [-1, 1], [2, 4]]) {
  const prim = (x: number) => (k * x * x) / 2 + m * x;
  const v = prim(hi) - prim(lo);
  b.add(`∫ ${lo}-ден ${hi}-ге дейін (${poly([k, m])}) dx интегралын есептеңіз.`, v, [k * (hi - lo) + m, prim(hi), v * 2],
    `Ньютон–Лейбниц формуласы: F(x) = ${k === 2 ? '' : num(k / 2)}x² ${m ? (m > 0 ? '+ ' : '− ') + num(Math.abs(m)) + 'x' : ''}; F(${hi}) − F(${par(lo)}) = ${num(prim(hi))} − ${par(prim(lo))} = ${num(v)}.`.replace('  ', ' '), 'hard');
}
for (const c of [1, 2, 3, 4, 5, 6]) {
  b.add(`y = x², y = 0 және x = ${c} сызықтарымен шектелген фигураның ауданын табыңыз.`, new Frac(c ** 3, 3), [F(c * c), new Frac(c * c, 2), F(c ** 3)],
    `S = ∫₀^${c} x² dx = ${c}³/3 = ${new Frac(c ** 3, 3)}.`, 'hard');
}
// Optimisation models
for (const P of [12, 16, 20, 24, 28, 36, 40, 48, 60, 100]) {
  b.add(`Периметрі ${P} м тіктөртбұрыштардың ішінде ауданы ең үлкенінің ауданы қанша?`, (P / 4) ** 2, [(P / 2) ** 2, P * P / 8, (P / 4) * (P / 4 + 1)],
    `Қабырғалары x және ${P / 2} − x; S(x) = x(${P / 2} − x), S'(x) = ${P / 2} − 2x = 0 ⇒ x = ${num(P / 4)}. Ең үлкен аудан ${num((P / 4) ** 2)} м².`, 'hard', 'м²');
}
for (const s of [10, 12, 16, 20, 30]) {
  b.add(`Қосындысы ${s} болатын екі оң санның көбейтіндісі ең үлкен болуы үшін, сол сандардың көбейтіндісі неге тең?`, (s / 2) ** 2, [s * s, s * s / 2, s / 2 * (s / 2 - 1)],
    `x(${s} − x) функциясының туындысы ${s} − 2x = 0 ⇒ x = ${s / 2}. Көбейтінді ${num((s / 2) ** 2)}.`, 'medium');
}

export const questions = b.out;
