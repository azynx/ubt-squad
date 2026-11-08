import { Bank, Frac, gcd, num, range, sup } from '../gen';

// 02 Дәрежелерге амалдар қолдану.
const b = new Bank('math_t02', 'math@2026/topic/02');
const pw = (base: string, e: number) => (e === 1 ? base : `${base}${sup(e)}`);

// a^m · a^n, a^m : a^n, (a^m)^n with letters
for (const v of ['a', 'x', 'y']) for (const m of range(2, 9)) for (const n of range(2, 7)) {
  b.add(`${pw(v, m)} · ${pw(v, n)} көбейтіндісін дәреже түрінде жазыңыз.`, pw(v, m + n), [pw(v, m * n), pw(v, Math.abs(m - n) || 1), pw(v, m + n + 1)],
    `Негіздері бірдей дәрежелерді көбейткенде көрсеткіштер қосылады: ${m} + ${n} = ${m + n}.`, 'easy');
  if (m > n) b.add(`${pw(v, m)} : ${pw(v, n)} бөліндісін дәреже түрінде жазыңыз.`, pw(v, m - n), [pw(v, m + n), pw(v, m * n), pw(v, m - n + 1)],
    `Бөлгенде көрсеткіштер азайтылады: ${m} − ${n} = ${m - n}.`, 'easy');
  if (v === 'a') b.add(`(${pw(v, m)})${sup(n)} өрнегін дәреже түрінде жазыңыз.`, pw(v, m * n), [pw(v, m + n), pw(v, m ** n), pw(v, n ** m)],
    `Дәрежені дәрежеге шығарғанда көрсеткіштер көбейтіледі: ${m}·${n} = ${m * n}.`, 'easy');
}
// Numeric: 2^m·2^n / 2^k
for (const base of [2, 3, 5]) for (const m of range(1, 6)) for (const n of range(1, 6)) {
  const lim = base === 2 ? 12 : base === 3 ? 7 : 5;
  for (const k of range(1, m + n)) {
    const e = m + n - k;
    if (e < 0 || e > lim || k === m || k === n) continue;
    if ((m + n + k) % 3 !== 0) continue;
    b.add(`${pw(String(base), m)} · ${pw(String(base), n)} : ${pw(String(base), k)} өрнегінің мәнін табыңыз.`, base ** e,
      [base ** (m * n - k) <= 1e6 ? base ** (m * n - k) : base ** e * base, base * e, base ** (e + 1)],
      `${base}^(${m} + ${n} − ${k}) = ${pw(String(base), e)} = ${base ** e}.`, 'medium');
  }
}
// Negative exponents
for (const base of [2, 3, 4, 5, 6, 7, 10]) for (const e of range(1, 4)) {
  const v = base ** e;
  if (v > 1000) continue;
  b.add(`${base}${sup(-e)} санының мәнін табыңыз.`, new Frac(1, v), [-v, new Frac(-1, v), new Frac(1, base * e)],
    `Теріс көрсеткіш: ${base}${sup(-e)} = 1/${pw(String(base), e)} = 1/${v}.`, 'easy');
  b.add(`(1/${base})${sup(-e)} санының мәнін табыңыз.`, v, [new Frac(1, v), -v, base * e],
    `(1/${base})${sup(-e)} = ${pw(String(base), e)} = ${v}.`, 'medium');
}
// Fractional exponents (r^q)^(p/q) = r^p
for (const rb of [2, 3, 4, 5]) for (const q of [2, 3, 4]) for (const p of [1, 2, 3, -1, -2]) {
  const base = rb ** q;
  if (base > 700 || (q === 4 && rb > 3)) continue;
  const val = p > 0 ? new Frac(rb ** p) : new Frac(1, rb ** -p);
  const exp = p > 0 ? `${p}/${q}` : `−${-p}/${q}`;
  b.add(`${base}^(${exp}) санының мәнін табыңыз.`, val, [p > 0 ? new Frac(1, rb ** p) : new Frac(rb ** -p), new Frac(base * Math.abs(p), q), new Frac(rb ** (Math.abs(p) + 1))],
    `${base} = ${pw(String(rb), q)}, сондықтан ${base}^(${exp}) = ${rb}^(${p}) = ${val}.`, p < 0 || p > 1 ? 'hard' : 'medium');
}
// Zero exponent and combinations
for (const a of range(2, 9)) for (const c of range(2, 5)) {
  const v = 1 + a ** c;
  if (v > 5000) continue;
  b.add(`${a}⁰ + ${pw(String(a), c)} өрнегінің мәнін табыңыз.`, v, [a ** c, a ** c + a, a * c + 1],
    `${a}⁰ = 1, ${pw(String(a), c)} = ${a ** c}; 1 + ${a ** c} = ${v}.`, 'easy');
}
// a^n · b^n = (ab)^n
for (const [x, y] of [[2, 5], [4, 25], [5, 20], [2, 50], [8, 125], [4, 5]]) for (const n of range(2, 5)) {
  const v = (x * y) ** n;
  if (v > 1e8) continue;
  b.add(`${pw(String(x), n)} · ${pw(String(y), n)} өрнегінің мәнін табыңыз.`, v, [(x * y) ** (2 * n) > 1e12 ? v * 10 : (x * y) ** (2 * n), x * y * n, (x + y) ** n],
    `Көрсеткіштері бірдей: ${pw(String(x), n)}·${pw(String(y), n)} = (${x}·${y})${sup(n)} = ${pw(String(x * y), n)} = ${v}.`, 'medium');
}
// Standard form
for (const m of [1.2, 2.5, 3.4, 4.7, 5.06, 6.3, 7.25, 8.1, 9.9]) for (const e of [-5, -4, -3, -2, 3, 4, 5, 6]) {
  const value = m * 10 ** e;
  const plain = e < 0 ? String(Number(value.toFixed(-e + 3))).replace('.', ',') : num(value);
  b.add(`${plain} санын стандарт түрде жазыңыз.`, `${num(m)}·10${sup(e)}`, [`${num(m)}·10${sup(-e)}`, `${num(m)}·10${sup(e + (e > 0 ? 1 : -1))}`, `${num(m * 10)}·10${sup(e)}`],
    `Стандарт түр a·10ⁿ, мұнда 1 ≤ a < 10: ${plain} = ${num(m)}·10${sup(e)}.`, 'medium');
}
// Simplify with coefficients: (k·a^m)^n
for (const k of [2, 3, 5]) for (const m of range(2, 4)) for (const n of range(2, 3)) {
  b.add(`(${k}${pw('a', m)})${sup(n)} өрнегін ықшамдаңыз.`, `${k ** n}${pw('a', m * n)}`, [`${k * n}${pw('a', m * n)}`, `${k ** n}${pw('a', m + n)}`, `${k}${pw('a', m * n)}`],
    `(${k}${pw('a', m)})${sup(n)} = ${k}${sup(n)}·a^(${m}·${n}) = ${k ** n}${pw('a', m * n)}.`, 'medium');
}
// Comparing powers: which is bigger
for (const [x, p, y, q] of [[2, 30, 3, 20], [2, 40, 3, 25], [3, 40, 4, 30], [2, 100, 3, 60], [5, 30, 3, 45], [2, 60, 5, 25], [7, 20, 2, 60], [3, 50, 5, 30]] as const) {
  const lx = p * Math.log(x), ly = q * Math.log(y);
  const big = lx > ly ? `${x}${sup(p)}` : `${y}${sup(q)}`;
  const small = lx > ly ? `${y}${sup(q)}` : `${x}${sup(p)}`;
  const g = gcd(p, q);
  b.add(`${x}${sup(p)} және ${y}${sup(q)} сандарын салыстырыңыз. Қайсысы үлкен?`, big, [small, 'Екеуі тең', 'Салыстыруға болмайды'],
    `Ортақ көрсеткішке келтіреміз: ${x}${sup(p)} = (${x ** (p / g)})${sup(g)}, ${y}${sup(q)} = (${y ** (q / g)})${sup(g)}. Негізі үлкені үлкен: ${big}.`, 'hard');
}
// Solve for unknown exponent with fractional base value: (a^m)·a^x = a^n
for (const v of [2, 3]) for (const m of range(2, 6)) for (const n of range(m + 1, m + 6)) {
  b.add(`${pw(String(v), m)} · ${v}^x = ${pw(String(v), n)} болса, x-ті табыңыз.`, n - m, [n + m, n / m, n * m],
    `Негіздер бірдей: ${m} + x = ${n}, x = ${n - m}.`, 'medium');
}

export const questions = b.out;
