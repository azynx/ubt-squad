import { Bank, Frac, num, par, poly, range, signed, sup } from '../gen';

// 07 Көрсеткіштік теңдеулер. Логарифмдік теңдеулер.
const b = new Bank('math_t07', 'math@2026/topic/07');
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const log = (a: number) => (a === 10 ? 'lg' : `log${String(a).split('').map((c) => SUB[c]).join('')}`);
const powStr = (a: number, e: number) => (e >= 0 ? num(a ** e) : `1/${a ** -e}`);
const lin = (k: number, m: number) => poly([k, m]);

// a^(kx + m) = a^n written as a number
for (const a of [2, 3, 4, 5, 10]) for (const k of [1, 2, 3]) for (const x0 of range(-2, 4)) for (const m of [-2, -1, 0, 1, 3]) {
  const n = k * x0 + m;
  if (a ** Math.abs(n) > 10000 || n === 0 && x0 === 0) continue;
  const expo = lin(k, m);
  b.add(`${a}^(${expo}) = ${powStr(a, n)} теңдеуін шешіңіз.`, x0, [new Frac(n + m, k), -x0, new Frac(a ** Math.abs(n), k)],
    `${powStr(a, n)} = ${a}${sup(n)}, сондықтан ${expo} = ${num(n)}, x = ${num(x0)}.`, Math.abs(n) <= 3 && k === 1 ? 'easy' : 'medium');
}
// (1/a)^x = a^n
for (const a of [2, 3, 5]) for (const n of range(-4, 4)) {
  if (n === 0 || a ** Math.abs(n) > 1000) continue;
  b.add(`(1/${a})^x = ${powStr(a, n)} теңдеуін шешіңіз.`, -n, [n, new Frac(1, n), a * n],
    `(1/${a})^x = ${a}^(−x), ал ${powStr(a, n)} = ${a}${sup(n)}; −x = ${num(n)}, x = ${num(-n)}.`, 'medium');
}
// a^(2x) − (p + q)a^x + pq = 0 with p = a^u, q = a^v
for (const a of [2, 3, 5]) for (const u of range(0, 3)) for (const v of range(u + 1, 4)) {
  const p = a ** u, q = a ** v;
  if (p * q > 2000) continue;
  b.add(`${a ** 2}^x ${signed(-(p + q))}·${a}^x ${signed(p * q)} = 0 теңдеуінің түбірлерінің қосындысын табыңыз.`, u + v, [p + q, u * v, v - u, p * q],
    `t = ${a}^x > 0 деп белгілейміз: t² ${signed(-(p + q))}t ${signed(p * q)} = 0, t = ${p} немесе t = ${q}. Онда x = ${u} немесе x = ${v}; қосындысы ${u + v}.`, 'hard');
}
// a^x = -c has no roots
for (const a of [2, 3, 5, 7]) for (const c of [1, 4, 9]) {
  b.add(`${a}^x = −${c} теңдеуін шешіңіз.`, 'Түбірі жоқ', [num(-c), `${log(a)} ${c}`, '0'],
    `${a}^x > 0 кез келген x үшін, сондықтан теріс санға тең бола алмайды.`, 'easy');
}
// a^(x+1) + a^x = c
for (const a of [2, 3, 4, 5]) for (const x0 of range(0, 4)) {
  const c = (a + 1) * a ** x0;
  if (c > 2000) continue;
  b.add(`${a}^(x + 1) + ${a}^x = ${c} теңдеуін шешіңіз.`, x0, [x0 + 1, new Frac(c, a + 1), x0 - 1],
    `${a}^x(${a} + 1) = ${c}; ${a}^x = ${c / (a + 1)}; x = ${x0}.`, 'medium');
}
// Logarithm values
for (const a of [2, 3, 5, 10]) for (const n of range(-3, 6)) {
  if (a ** Math.abs(n) > 100000) continue;
  b.add(`${log(a)} ${powStr(a, n)} мәнін табыңыз.`, n, [-n, a ** Math.abs(n) / a, n + 1],
    `${powStr(a, n)} = ${a}${sup(n)}, сондықтан ${log(a)} ${powStr(a, n)} = ${num(n)}.`, Math.abs(n) <= 2 ? 'easy' : 'medium');
}
// log properties: log_a x + log_a y, log_a x − log_a y
for (const a of [2, 3, 5, 6, 10]) for (const [x, y] of [[4, 2], [8, 4], [12, 3], [18, 2], [50, 2], [25, 5], [20, 5], [45, 5], [27, 9], [32, 8], [40, 4], [9, 3], [72, 2], [24, 9]]) {
  const prod = x * y, quo = x / y;
  const lp = Math.log(prod) / Math.log(a), lq = Math.log(quo) / Math.log(a);
  if (Number.isInteger(Math.round(lp * 1e9) / 1e9)) b.add(`${log(a)} ${x} + ${log(a)} ${y} мәнін табыңыз.`, Math.round(lp), [Math.round(lp) + 1, `${log(a)} ${x + y}`, Math.round(lp) * 2],
    `${log(a)} ${x} + ${log(a)} ${y} = ${log(a)} (${x}·${y}) = ${log(a)} ${prod} = ${Math.round(lp)}.`, 'medium');
  if (Number.isInteger(quo) && Number.isInteger(Math.round(lq * 1e9) / 1e9) && Math.round(lq) !== 0) b.add(`${log(a)} ${x} − ${log(a)} ${y} мәнін табыңыз.`, Math.round(lq), [Math.round(lq) + 1, `${log(a)} ${x - y}`, -Math.round(lq)],
    `${log(a)} ${x} − ${log(a)} ${y} = ${log(a)} (${x}/${y}) = ${log(a)} ${quo} = ${Math.round(lq)}.`, 'medium');
}
// a^(log_a c)
for (const a of [2, 3, 5, 7, 10]) for (const c of [3, 4, 6, 7, 9, 11, 15]) {
  if (a === c) continue;
  b.add(`${a}^(${log(a)} ${c}) мәнін табыңыз.`, c, [a, a * c, c ** a > 1e5 ? c + a : c ** a],
    `Негізгі логарифмдік тепе-теңдік: a^(logₐ b) = b, сондықтан нәтиже ${c}.`, 'easy');
}
// log_a(kx + m) = n
for (const a of [2, 3, 5]) for (const n of range(1, 4)) for (const k of [1, 2, 3]) for (const m of [-3, -1, 1, 2, 5]) {
  const t = a ** n - m;
  if (t % k) continue;
  const x0 = t / k;
  b.add(`${log(a)}(${lin(k, m)}) = ${n} теңдеуін шешіңіз.`, x0, [new Frac(n - m, k), new Frac(a * n - m, k), new Frac(a ** n + m, k)],
    `Анықтама бойынша ${lin(k, m)} = ${a}${sup(n)} = ${a ** n}; x = ${num(x0)}. Тексеру: ${a ** n} > 0.`, k === 1 ? 'easy' : 'medium');
}
// log_a x + log_a(x − d) = n  with extraneous root
for (const a of [2, 3, 5, 10]) for (const n of [1, 2, 3, 4]) {
  const P = a ** n;
  for (let x = 2; x * x <= P * 4 && x <= P; x++) {
    if (P % x) continue;
    const d = x - P / x;
    if (d <= 0) continue;
    const other = -P / x;
    b.add(`${log(a)} x + ${log(a)}(x − ${d}) = ${n} теңдеуін шешіңіз.`, x, [`${num(other)}; ${x}`, other, x + d, d],
      `x(x − ${d}) = ${P}, x² − ${d}x − ${P} = 0, x = ${x} немесе x = ${num(other)}. Анықталу облысы x > ${d}, сондықтан x = ${x}.`, 'hard');
  }
}
// log_a² x − (u + v) log_a x + uv = 0, product of roots
for (const a of [2, 3, 10]) for (const u of range(-1, 2)) for (const v of range(u + 1, 4)) {
  const prod = u + v;
  const ans = prod >= 0 ? num(a ** prod) : `1/${a ** -prod}`;
  b.add(`${log(a)}²x ${signed(-(u + v))}·${log(a)} x ${signed(u * v)} = 0 теңдеуінің түбірлерінің көбейтіндісін табыңыз.`.replace(/ \+ 0 = 0/, ' = 0').replace(/ \+ 0·[^ ]+ x/, ''),
    ans, [num(u * v), num(u + v), num(a ** (u * v) === a ** prod ? a ** prod * a : a ** (u * v))],
    `t = ${log(a)} x: t² ${signed(-(u + v))}t ${signed(u * v)} = 0, t = ${u} немесе t = ${v}. x = ${powStr(a, u)} және x = ${powStr(a, v)}; көбейтіндісі ${a}^(${u} + ${par(v)}) = ${ans}.`, 'hard');
}

export const questions = b.out;
