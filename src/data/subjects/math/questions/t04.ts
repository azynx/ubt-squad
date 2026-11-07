import { Bank, MINUS, gcd, num, par, poly, range, sup } from '../gen';

// 04 Алгебралық өрнектер, қысқаша көбейту формулалары, көпмүшені жіктеу, ықшамдау.
const b = new Bank('math_t04', 'math@2026/topic/04');
const lin = (a: number, c: number) => poly([a, c]);
const fac = (p: number) => (p > 0 ? `(x + ${p})` : `(x ${MINUS} ${-p})`);
const NZ = range(-7, 7).filter((x) => x !== 0);

// (ax + c)²
for (const a of range(1, 5)) for (const c of NZ) {
  b.add(`(${lin(a, c)})² өрнегін көпмүше түрінде жазыңыз.`, poly([a * a, 2 * a * c, c * c]),
    [poly([a * a, 0, c * c]), poly([a * a, a * c, c * c]), poly([a * a, -2 * a * c, c * c]), poly([a, 2 * a * c, c * c])],
    `(a ± b)² = a² ± 2ab + b²: (${a === 1 ? '' : a}x)² ${c > 0 ? '+' : MINUS} 2·${a === 1 ? '' : a}x·${Math.abs(c)} + ${c * c} = ${poly([a * a, 2 * a * c, c * c])}.`, a === 1 ? 'easy' : 'medium');
}
// (ax + c)(ax − c)
for (const a of range(1, 6)) for (const c of range(1, 9)) {
  b.add(`(${lin(a, c)})(${lin(a, -c)}) көбейтіндісін көпмүше түрінде жазыңыз.`, poly([a * a, 0, -c * c]),
    [poly([a * a, 0, c * c]), poly([a * a, -2 * a * c, -c * c]), poly([a, 0, -c * c])],
    `Квадраттар айырымы: (a + b)(a − b) = a² − b², сондықтан нәтиже ${poly([a * a, 0, -c * c])}.`, 'easy');
}
// Factor x² − k² and a²x² − k²
for (const a of range(1, 4)) for (const k of range(1, 12)) {
  if (gcd(a, k) !== 1) continue;
  const A = a === 1 ? 'x' : `${a}x`;
  b.add(`${poly([a * a, 0, -k * k])} көпмүшесін көбейткіштерге жіктеңіз.`, `(${A} − ${k})(${A} + ${k})`,
    [`(${A} − ${k})²`, `(${A} + ${k})²`, `(${A} − ${k * k})(${A} + 1)`, `(${k} − ${A})(${k} − ${A})`],
    `${poly([a * a, 0, -k * k])} = (${A})² − ${k}² = (${A} − ${k})(${A} + ${k}).`, 'easy');
}
// Factor x² + (p+q)x + pq
for (const p of NZ) for (const q of NZ) {
  if (q <= p || p + q === 0) continue;
  const ans = `${fac(p)}${fac(q)}`;
  b.add(`${poly([1, p + q, p * q])} үшмүшесін көбейткіштерге жіктеңіз.`, ans, [`${fac(-p)}${fac(-q)}`, `${fac(p)}${fac(-q)}`, `${fac(-p)}${fac(q)}`],
    `Виет теоремасы бойынша түбірлері ${num(-p)} және ${num(-q)}: қосындысы ${num(-(p + q))}, көбейтіндісі ${num(p * q)}. Сондықтан ${ans}.`, Math.abs(p) + Math.abs(q) > 8 ? 'medium' : 'easy');
}
// Simplify fractions
for (const a of range(1, 12)) {
  b.add(`(x² − ${a * a})/(x − ${a}) бөлшегін қысқартыңыз.`, `x + ${a}`, [`x − ${a}`, `x + ${a * a}`, `(x + ${a})²`, `1/(x + ${a})`],
    `x² − ${a * a} = (x − ${a})(x + ${a}), сондықтан бөлшек x + ${a}-ке тең (x ≠ ${a}).`, 'easy');
  b.add(`(x² + ${2 * a}x + ${a * a})/(x + ${a}) бөлшегін қысқартыңыз.`, `x + ${a}`, [`x − ${a}`, `x + ${2 * a}`, `x² + ${a}`, `(x + ${a})/2`],
    `x² + ${2 * a}x + ${a * a} = (x + ${a})², сондықтан бөлшек x + ${a}-ке тең.`, 'easy');
  b.add(`(x² − ${a * a})/(x² + ${2 * a}x + ${a * a}) бөлшегін қысқартыңыз.`, `(x − ${a})/(x + ${a})`, [`(x + ${a})/(x − ${a})`, `x − ${a}`, `1/(x + ${a})`, `−1`],
    `Алымы (x − ${a})(x + ${a}), бөлімі (x + ${a})²; ортақ көбейткіш x + ${a}-ке қысқартамыз: (x − ${a})/(x + ${a}).`, 'medium');
  b.add(`(x³ − ${a ** 3})/(x² + ${a}x + ${a * a}) бөлшегін қысқартыңыз.`, `x − ${a}`, [`x + ${a}`, `x² − ${a}`, `(x − ${a})²`, `x − ${a ** 3}`],
    `Кубтар айырымы: x³ − ${a ** 3} = (x − ${a})(x² + ${a}x + ${a * a}), сондықтан бөлшек x − ${a}.`, 'hard');
}
// Mental calculation with m² − n²
for (const s of [20, 40, 50, 60, 80, 100, 120, 150, 200]) for (const d of [2, 4, 6, 8, 10, 14, 16, 22, 30]) {
  if ((s + d) % 2 || d >= s) continue;
  const m = (s + d) / 2, n = (s - d) / 2;
  b.add(`${m}² − ${n}² өрнегінің мәнін табыңыз.`, s * d, [(m - n) ** 2, s * d / 2, s * s - d],
    `${m}² − ${n}² = (${m} − ${n})(${m} + ${n}) = ${d}·${s} = ${s * d}.`, 'medium');
}
// Symmetric expressions from a + b and ab
for (const s of range(1, 9)) for (const p of range(-6, 8)) {
  if (p === 0) continue;
  b.add(`a + b = ${s}, ab = ${num(p)} болса, a² + b² мәнін табыңыз.`, s * s - 2 * p, [s * s + 2 * p, s * s - p, s * s],
    `a² + b² = (a + b)² − 2ab = ${s * s} − ${par(2 * p)} = ${num(s * s - 2 * p)}.`, 'medium');
  if (p < 0 || s * s - 4 * p >= 0) b.add(`a + b = ${s}, ab = ${num(p)} болса, (a − b)² мәнін табыңыз.`, s * s - 4 * p, [s * s - 2 * p, s * s + 4 * p, s * s - p],
    `(a − b)² = (a + b)² − 4ab = ${s * s} − ${par(4 * p)} = ${num(s * s - 4 * p)}.`, 'hard');
  if (p > 0 && s <= 6) b.add(`a + b = ${s}, ab = ${p} болса, a³ + b³ мәнін табыңыз.`, s ** 3 - 3 * p * s, [s ** 3 - p * s, s ** 3, s ** 3 + 3 * p * s],
    `a³ + b³ = (a + b)³ − 3ab(a + b) = ${s ** 3} − 3·${p}·${s} = ${num(s ** 3 - 3 * p * s)}.`, 'hard');
}
// Sum/difference of cubes
for (const k of range(1, 6)) {
  b.add(`x³ − ${k ** 3} көпмүшесін көбейткіштерге жіктеңіз.`, `(x − ${k})(x² + ${k === 1 ? '' : k}x + ${k * k})`,
    [`(x − ${k})(x² − ${k === 1 ? '' : k}x + ${k * k})`, `(x − ${k})(x² + ${k * k})`, `(x − ${k})³`, `(x + ${k})(x² − ${k === 1 ? '' : k}x + ${k * k})`],
    `a³ − b³ = (a − b)(a² + ab + b²), мұнда a = x, b = ${k}.`, 'medium');
  b.add(`x³ + ${k ** 3} көпмүшесін көбейткіштерге жіктеңіз.`, `(x + ${k})(x² − ${k === 1 ? '' : k}x + ${k * k})`,
    [`(x + ${k})(x² + ${k === 1 ? '' : k}x + ${k * k})`, `(x + ${k})(x² + ${k * k})`, `(x + ${k})³`, `(x − ${k})(x² + ${k === 1 ? '' : k}x + ${k * k})`],
    `a³ + b³ = (a + b)(a² − ab + b²), мұнда a = x, b = ${k}.`, 'medium');
}
// (px/q)^n
for (const p of range(1, 5)) for (const q of range(2, 7)) for (const n of [2, 3]) {
  if (gcd(p, q) !== 1) continue;
  const top = `${p ** n === 1 ? '' : p ** n}x${sup(n)}`;
  b.add(`(${p === 1 ? '' : p}x/${q})${sup(n)} өрнегін ықшамдаңыз.`, `${top}/${q ** n}`,
    [`${p * n === 1 ? '' : p * n}x${sup(n)}/${q * n}`, `${top}/${q}`, `${p === 1 ? '' : p}x${sup(n)}/${q ** n}`],
    `Бөлшекті дәрежеге шығарғанда алымы да, бөлімі де дәрежеге шығарылады: ${top}/${q ** n}.`, n === 2 ? 'easy' : 'medium');
}
// Common factor
for (const a of [2, 3, 4, 6, 8, 9, 10, 12]) for (const c of [3, 4, 5, 6, 9, 15]) {
  const g = gcd(a, c);
  if (g === 1 || a === c) continue;
  const g1 = g === 1 ? '' : g;
  b.add(`${a}x²y − ${c}xy² өрнегінде ортақ көбейткішті жақша сыртына шығарыңыз.`, `${g1}xy(${a / g === 1 ? '' : a / g}x − ${c / g === 1 ? '' : c / g}y)`,
    [`${g1}xy(${a / g === 1 ? '' : a / g}x + ${c / g === 1 ? '' : c / g}y)`, `${g1}x²y²(${a / g === 1 ? '' : a / g} − ${c / g === 1 ? '' : c / g})`, `${g1}xy(${a / g === 1 ? '' : a / g}y − ${c / g === 1 ? '' : c / g}x)`],
    `Коэффициенттердің ЕҮОБ-ы ${g}, айнымалылардың ортақ бөлігі xy: ${g1}xy(${a / g === 1 ? '' : a / g}x − ${c / g === 1 ? '' : c / g}y).`, 'medium');
}
// Value after simplifying: (a + b)² − (a − b)² = 4ab
for (const a of [13, 17, 25, 37, 45, 0.5, 1.5, 2.5]) for (const c of [0.2, 0.25, 0.4, 2, 3, 4, 8]) {
  const v = 4 * a * c;
  b.add(`a = ${num(a)}, b = ${num(c)} болғанда (a + b)² − (a − b)² өрнегінің мәнін табыңыз.`, v, [2 * a * c, 2 * a * a + 2 * c * c, 4 * c * c],
    `(a + b)² − (a − b)² = 4ab = 4·${num(a)}·${num(c)} = ${num(v)}.`, 'medium');
}

export const questions = b.out;
