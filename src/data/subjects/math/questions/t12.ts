import { Bank, Frac, F, num, par } from '../gen';

// 12 Арифметикалық және геометриялық прогрессиялар.
const b = new Bank('math_t12', 'math@2026/topic/12');
const sub = (n: number) => String(n).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('');

// Arithmetic: a_n
for (const a1 of [-7, -3, 1, 2, 5, 8, 12]) for (const d of [-4, -2, 3, 5, 7]) for (const n of [6, 10, 15, 21]) {
  const an = a1 + (n - 1) * d;
  b.add(`Арифметикалық прогрессияда a${sub(1)} = ${num(a1)}, d = ${num(d)}. a${sub(n)} мүшесін табыңыз.`, an, [a1 + n * d, a1 + (n - 2) * d, n * d],
    `aₙ = a₁ + (n − 1)d = ${num(a1)} + ${n - 1}·${par(d)} = ${num(an)}.`, 'easy');
}
// Arithmetic: sum S_n
for (const a1 of [-5, 1, 2, 3, 4, 6, 10]) for (const d of [-3, 2, 3, 4, 5]) for (const n of [8, 10, 12, 20]) {
  const an = a1 + (n - 1) * d, S = ((a1 + an) * n) / 2;
  b.add(`Арифметикалық прогрессияда a${sub(1)} = ${num(a1)}, d = ${num(d)}. Алғашқы ${n} мүшесінің қосындысын табыңыз.`, S, [(a1 + an) * n, ((a1 + an + d) * n) / 2, an * n],
    `a${sub(n)} = ${num(an)}; Sₙ = (a₁ + aₙ)·n/2 = (${num(a1)} + ${par(an)})·${n}/2 = ${num(S)}.`, 'medium');
}
// Arithmetic: d from two terms
for (const a1 of [-4, 2, 5, 9]) for (const d of [-3, 2, 4, 6]) for (const [m, k] of [[3, 7], [2, 9], [4, 10], [5, 12]]) {
  const am = a1 + (m - 1) * d, ak = a1 + (k - 1) * d;
  b.add(`Арифметикалық прогрессияда a${sub(m)} = ${num(am)}, a${sub(k)} = ${num(ak)}. Айырымы d-ны табыңыз.`, d, [new Frac(ak - am, k - m + 1), -d, ak - am],
    `a${sub(k)} − a${sub(m)} = ${k - m}d: ${num(ak - am)} = ${k - m}d, d = ${num(d)}.`, 'medium');
  b.add(`Арифметикалық прогрессияда a${sub(m)} = ${num(am)}, a${sub(k)} = ${num(ak)}. a${sub(1)} мүшесін табыңыз.`, a1, [am - d, a1 + d, am - m * d],
    `d = (${num(ak)} − ${par(am)})/${k - m} = ${num(d)}; a₁ = a${sub(m)} − ${m - 1}d = ${num(a1)}.`, 'hard');
}
// Arithmetic: which term equals value
for (const a1 of [3, 5, 7, -2]) for (const d of [2, 3, 4, 5]) for (const n of [12, 17, 25, 31]) {
  const v = a1 + (n - 1) * d;
  b.add(`${num(a1)}; ${num(a1 + d)}; ${num(a1 + 2 * d)}; ... арифметикалық прогрессиясының нешінші мүшесі ${num(v)}-ке тең?`, n, [n - 1, n + 1, Math.round(v / d)],
    `${num(v)} = ${num(a1)} + (n − 1)·${d}, n − 1 = ${n - 1}, n = ${n}.`, 'medium');
}
// Arithmetic: middle term property
for (const x of [4, 7, 10, 13, 18]) for (const d of [3, 5, 8]) {
  b.add(`${num(x - d)}; a; ${num(x + d)} сандары арифметикалық прогрессия құрайды. a-ны табыңыз.`, x, [x + d, 2 * x, d],
    `Ортаңғы мүше көршілерінің арифметикалық ортасы: a = (${num(x - d)} + ${num(x + d)})/2 = ${x}.`, 'easy');
}
// Geometric: b_n
for (const b1 of [1, 2, 3, 5, -2]) for (const q of [2, 3, -2, -3]) for (const n of [4, 5, 6]) {
  const bn = b1 * q ** (n - 1);
  b.add(`Геометриялық прогрессияда b${sub(1)} = ${num(b1)}, q = ${num(q)}. b${sub(n)} мүшесін табыңыз.`, bn, [b1 * q ** n, b1 * q * (n - 1), -bn],
    `bₙ = b₁·qⁿ⁻¹ = ${num(b1)}·${par(q)}^${n - 1} = ${num(bn)}.`, 'easy');
}
// Geometric: sum
for (const b1 of [1, 2, 3, 4]) for (const q of [2, 3, -2]) for (const n of [4, 5, 6]) {
  const S = (b1 * (q ** n - 1)) / (q - 1);
  b.add(`Геометриялық прогрессияда b${sub(1)} = ${b1}, q = ${num(q)}. Алғашқы ${n} мүшесінің қосындысын табыңыз.`, S, [b1 * q ** (n - 1), (b1 * (q ** (n + 1) - 1)) / (q - 1), S + b1 * q ** n],
    `Sₙ = b₁(qⁿ − 1)/(q − 1) = ${b1}·(${num(q ** n)} − 1)/${par(q - 1)} = ${num(S)}.`, 'medium');
}
// Geometric: q from two terms
for (const b1 of [1, 2, 3, 5]) for (const q of [2, 3, 4]) for (const [m, k] of [[2, 4], [3, 5], [1, 4], [2, 5]]) {
  const bm = b1 * q ** (m - 1), bk = b1 * q ** (k - 1);
  if (bk > 5000) continue;
  b.add(`Оң мүшелі геометриялық прогрессияда b${sub(m)} = ${bm}, b${sub(k)} = ${bk}. Еселігі q-ді табыңыз.`, q, [bk / bm, q * q === bk / bm ? q + 1 : q * q, (bk - bm) / (k - m)],
    `b${sub(k)} : b${sub(m)} = q^${k - m} = ${bk / bm}, q = ${q}.`, 'medium');
}
// Infinite decreasing geometric series
for (const b1 of [1, 2, 3, 4, 6, 9, 12, 18]) for (const q of [new Frac(1, 2), new Frac(1, 3), new Frac(-1, 2), new Frac(2, 3), new Frac(1, 4), new Frac(-1, 3)]) {
  const S = F(b1).div(F(1).sub(q));
  b.add(`Шексіз кемімелі геометриялық прогрессияда b${sub(1)} = ${b1}, q = ${q}. Оның қосындысын табыңыз.`, S, [F(b1).div(F(1).add(q)), F(b1).mul(q), S.mul(2)],
    `S = b₁/(1 − q) = ${b1}/(1 − ${q.n < 0 ? `(${q})` : q}) = ${S}.`, 'hard');
}
// Geometric middle term
for (const x of [2, 3, 4, 6, 10]) for (const q of [2, 3, 5]) {
  b.add(`${x}; b; ${x * q * q} сандары оң мүшелі геометриялық прогрессия құрайды. b-ны табыңыз.`, x * q, [(x + x * q * q) / 2, x * q * q / 2, x * q + q],
    `Ортаңғы мүше: b² = ${x}·${x * q * q} = ${x * x * q * q}, b = ${x * q}.`, 'easy');
}
// Word problems
for (const start of [3, 5, 8, 10]) for (const inc of [2, 3, 5]) for (const days of [7, 10, 14]) {
  const total = (days * (2 * start + (days - 1) * inc)) / 2;
  b.add(`Оқушы бірінші күні ${start} есеп шығарды, әр келесі күні алдыңғыдан ${inc} есепке көп шығарды. ${days} күнде барлығы неше есеп шығарды?`, total, [start + (days - 1) * inc, total + inc * days, start * days],
    `Арифметикалық прогрессия: a₁ = ${start}, d = ${inc}, n = ${days}. S = (2·${start} + ${days - 1}·${inc})·${days}/2 = ${total}.`, 'medium');
}
for (const start of [100, 200, 500]) for (const q of [2, 3]) for (const h of [3, 4, 5]) {
  const v = start * q ** h;
  b.add(`Бактериялар саны әр сағат сайын ${q} есе артады. Бастапқыда ${start} бактерия болса, ${h} сағаттан кейін нешеу болады?`, v, [start * q * h, start * q ** (h - 1), start + q ** h],
    `Геометриялық прогрессия: ${start}·${q}^${h} = ${v}.`, 'medium');
}

export const questions = b.out;
