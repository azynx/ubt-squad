import { Bank, Frac, num, par, range, rng } from '../../math/gen';

// 01 Сандық өрнектермен берілген логикалық тапсырмалар.
const b = new Bank('math_literacy_t01', 'math_literacy@2026/topic/01');
const r = rng(2101);

// Custom operations
const OPS: [string, (a: number, c: number) => number, string][] = [
  ['a ⊕ b = 2a + 3b', (a, c) => 2 * a + 3 * c, '2·a + 3·b'],
  ['a ⊕ b = a² − b', (a, c) => a * a - c, 'a² − b'],
  ['a ⊕ b = ab − a − b', (a, c) => a * c - a - c, 'a·b − a − b'],
  ['a ⊕ b = (a + b)·(a − b)', (a, c) => (a + c) * (a - c), '(a + b)(a − b)'],
  ['a ⊕ b = 3a − 2b + 1', (a, c) => 3 * a - 2 * c + 1, '3a − 2b + 1'],
  ['a ⊕ b = a·b + b²', (a, c) => a * c + c * c, 'a·b + b²'],
];
for (const [def, f, form] of OPS) for (let i = 0; i < 18; i++) {
  const a = r.int(-5, 12), c = r.int(-4, 9);
  const v = f(a, c);
  b.add(`Егер ${def} болса, ${num(a)} ⊕ ${num(c)} мәнін табыңыз.`, v, [f(c, a), v + 2, -v || v + 5],
    `${form} формуласына a = ${num(a)}, b = ${num(c)} қоямыз: нәтиже ${num(v)}.`, 'easy');
}
// Nested operation
for (let i = 0; i < 40; i++) {
  const a = r.int(1, 6), c = r.int(1, 6), d = r.int(1, 5);
  const f = (x: number, y: number) => 2 * x - y;
  const v = f(f(a, c), d);
  b.add(`a ∗ b = 2a − b болса, (${a} ∗ ${c}) ∗ ${d} мәнін табыңыз.`, v, [f(a, f(c, d)), f(a, c), v + d],
    `Алдымен жақша: ${a} ∗ ${c} = ${2 * a - c}; содан кейін ${par(2 * a - c)} ∗ ${d} = ${num(v)}.`, 'medium');
}
// Last digit of a power
const cyc = (a: number) => { const out: number[] = []; let x = a % 10; while (!out.includes(x)) { out.push(x); x = (x * a) % 10; } return out; };
for (const a of [2, 3, 4, 7, 8, 9, 12, 13, 17, 19]) for (const n of [10, 15, 21, 30, 47, 100, 2025, 2026]) {
  const c = cyc(a);
  const d = c[(n - 1) % c.length];
  b.add(`${a}^${n} санының соңғы цифрын табыңыз.`, d, [c[n % c.length], c[(n + 1) % c.length], (a * n) % 10, 0].filter((x) => x !== d),
    `${a}-нің дәрежелерінің соңғы цифрлары ${c.join(', ')} болып ${c.length} сайын қайталанады. ${n}-дәреже циклдің ${((n - 1) % c.length) + 1}-орнына сәйкес келеді, сондықтан соңғы цифр ${d}.`, 'hard');
}
// Remainders
for (const n of [100, 257, 1000, 2024, 2025, 2026, 999, 5555]) for (const k of [3, 4, 6, 7, 9, 11]) {
  const q = n % k;
  b.add(`${n} санын ${k}-ге бөлгенде қалдық неше болады?`, q, [(q + 1) % k, (q + k - 1) % k, k - q === q ? q + 2 : k - q].filter((x) => x !== q),
    `${n} = ${k}·${Math.floor(n / k)} + ${q}.`, 'easy');
}
// Days of the week
const DAYS = ['дүйсенбі', 'сейсенбі', 'сәрсенбі', 'бейсенбі', 'жұма', 'сенбі', 'жексенбі'];
for (let d = 0; d < 7; d++) for (const n of [10, 25, 40, 100, 365, 1000]) {
  const ans = DAYS[(d + n) % 7];
  b.add(`Бүгін ${DAYS[d]}. ${n} күннен кейін аптаның қай күні болады?`, ans, [DAYS[(d + n + 1) % 7], DAYS[(d + n + 6) % 7], DAYS[(d + n + 3) % 7]],
    `${n} = 7·${Math.floor(n / 7)} + ${n % 7}. Толық апталар күнді өзгертпейді, ${DAYS[d]}-ден ${n % 7} күн алға санаймыз: ${ans}.`, 'medium');
}
// Greatest fraction
for (let i = 0; i < 50; i++) {
  const fr: Frac[] = [];
  while (fr.length < 4) { const f = new Frac(r.int(1, 11), r.int(2, 12)); if (f.value < 1 && !fr.some((g) => g.eq(f))) fr.push(f); }
  const best = fr.reduce((x, y) => (y.value > x.value ? y : x));
  b.add(`${fr.join('; ')} бөлшектерінің ең үлкенін табыңыз.`, best, fr.filter((f) => f !== best),
    `Ондық бөлшекке айналдырып салыстырамыз: ${fr.map((f) => `${f} ≈ ${num(Math.round(f.value * 1000) / 1000)}`).join(', ')}. Ең үлкені ${best}.`, 'medium');
}
// Divisibility: exactly one number divisible
for (const k of [3, 4, 5, 9, 6]) for (let i = 0; i < 10; i++) {
  const good = k * r.int(30, 400);
  const bad: number[] = [];
  while (bad.length < 3) { const x = r.int(100, 2000); if (x % k !== 0 && !bad.includes(x)) bad.push(x); }
  b.add(`${[good, ...bad].sort((x, y) => x - y).join(', ')} сандарының қайсысы ${k}-ге қалдықсыз бөлінеді?`, good, bad,
    `${good} : ${k} = ${good / k}; қалғандары ${k}-ге бөлінбейді.`, 'easy');
}
// Missing number puzzles
for (let i = 0; i < 40; i++) {
  const a = r.int(2, 9), c = r.int(10, 40), x = r.int(2, 15);
  const v = a * x + c;
  b.add(`${a}·□ + ${c} = ${v}. □ орнына қандай сан тұруы керек?`, x, [(v + c) / a, v - c, x + 1].map((y) => Math.round(y * 100) / 100),
    `${a}·□ = ${v} − ${c} = ${v - c}, □ = ${x}.`, 'easy');
}
// Estimation / operations with digits
for (const n of range(2, 9)) {
  const m = Number(String(n).repeat(3));
  b.add(`${m} : ${n} өрнегінің мәнін табыңыз.`, 111, [101, 11, 1011], `${m} = ${n}·111, сондықтан нәтиже 111.`, 'easy');
  b.add(`${m} : 37 өрнегінің мәнін табыңыз.`, 3 * n, [n, 37 * n, 30 + n], `${m} = ${n}·111 = ${n}·3·37, сондықтан ${m} : 37 = ${3 * n}.`, 'medium');
}

export const questions = b.out;
