import { Bank, Frac, num, range, rng } from '../../math/gen';

// 02 Теңдеулер және әріпті өрнектер құру арқылы шешілетін мәтінді есептер.
const b = new Bank('math_literacy_t02', 'math_literacy@2026/topic/02');
const r = rng(2202);

// Ages
for (const son of range(4, 16)) for (const k of [2, 3, 4, 5]) for (const yrs of [5, 10]) {
  const dad = son * k;
  if (dad > 60 || dad < 24) continue;
  const futureRatio = new Frac(dad + yrs, son + yrs);
  b.add(`Әкесі ${dad} жаста, ұлы ${son} жаста. ${yrs} жылдан кейін әкесі ұлынан неше есе үлкен болады?`, futureRatio, [k, new Frac(dad + yrs, son), new Frac(dad, son + yrs)],
    `${yrs} жылдан кейін: ${dad + yrs} және ${son + yrs}. Қатынасы ${dad + yrs}/${son + yrs}${futureRatio.d === son + yrs ? '' : ` = ${futureRatio}`}.`, 'medium');
}
for (const son of range(3, 14)) for (const k of [3, 4, 5]) {
  const diff = son * (k - 1);
  b.add(`Анасы қызынан ${diff} жас үлкен және қызынан ${k} есе үлкен. Қызы неше жаста?`, son, [son * k, diff / k, son + 2],
    `x — қызының жасы: ${k}x − x = ${diff}, ${k - 1}x = ${diff}, x = ${son}.`, 'medium');
}
// Motion towards each other / same direction
for (const v1 of [40, 50, 60, 70, 80]) for (const v2 of [30, 45, 55, 65]) for (const t of [2, 3, 4]) {
  const S = (v1 + v2) * t;
  b.add(`Арақашықтығы ${S} км екі қаладан бір мезгілде қарсы бағытта екі көлік шықты. Жылдамдықтары ${v1} км/сағ және ${v2} км/сағ. Олар неше сағаттан кейін кездеседі?`, t, [S / v1, S / (v1 - v2 || 1), t + 1], `Жақындау жылдамдығы ${v1} + ${v2} = ${v1 + v2} км/сағ; t = ${S} : ${v1 + v2} = ${t} сағ.`, 'easy', 'сағ');
}
for (const v1 of [60, 70, 80, 90]) for (const v2 of [40, 50, 55]) for (const d of [30, 40, 60]) {
  const t = new Frac(d, v1 - v2);
  b.add(`Жылдамдығы ${v2} км/сағ көліктің ${d} км артынан жылдамдығы ${v1} км/сағ көлік қуып келеді. Неше сағаттан кейін қуып жетеді?`, t, [new Frac(d, v1 + v2), new Frac(d, v2), new Frac(v1 - v2, d)], `Жақындау жылдамдығы ${v1} − ${v2} = ${v1 - v2} км/сағ; t = ${d}/${v1 - v2} = ${t} сағ.`, 'medium', 'сағ');
}
// Work together
for (const [a, c] of [[2, 3], [3, 6], [4, 12], [6, 3], [10, 15], [12, 4], [5, 20], [6, 12], [8, 24], [9, 18], [20, 30], [15, 10]]) {
  const t = new Frac(a * c, a + c);
  b.add(`Бірінші жұмысшы тапсырманы ${a} сағатта, екіншісі ${c} сағатта орындайды. Екеуі бірге неше сағатта орындайды?`, t, [new Frac(a + c, 2), new Frac(a + c), new Frac(Math.abs(a - c) || 1)], `Бірлескен өнімділік 1/${a} + 1/${c} = ${new Frac(a + c, a * c)}; уақыт ${t} сағ.`, 'hard', 'сағ');
}
// Chickens and rabbits
for (const heads of [10, 12, 15, 20, 24, 30, 35]) for (const rab of [2, 4, 5, 7, 9]) {
  if (rab >= heads) continue;
  const legs = 2 * heads + 2 * rab;
  b.add(`Аулада тауықтар мен қояндар бар: барлығы ${heads} бас және ${legs} аяқ. Қоян нешеу?`, rab, [heads - rab, legs / 4, rab + 2], `x — қоян: 4x + 2(${heads} − x) = ${legs}, 2x = ${legs - 2 * heads}, x = ${rab}.`, 'medium');
}
// Consecutive numbers
for (const n of [3, 4, 5]) for (const start of [7, 12, 18, 25, 33, 41, 56]) {
  const sum = n * start + (n * (n - 1)) / 2;
  b.add(`Қатарынан келген ${n} натурал санның қосындысы ${sum}. Олардың ең кішісін табыңыз.`, start, [start + 1, sum / n, start - 1], `x + (x + 1) + … = ${n}x + ${(n * (n - 1)) / 2} = ${sum}, x = ${start}.`, 'easy');
}
// Purchases
for (const p1 of [120, 150, 200, 250, 300]) for (const p2 of [80, 90, 100, 60]) for (const n of [3, 4, 5]) {
  const total = n * p1 + (n + 2) * p2;
  b.add(`${n} дәптер және ${n + 2} қалам ${total} тг тұрады. Бір қалам ${p2} тг болса, бір дәптер қанша тұрады?`, p1, [p2, (total - n * p2) / n, total / (2 * n + 2)].map((x) => Math.round(x)), `${n}·x = ${total} − ${n + 2}·${p2} = ${total - (n + 2) * p2}, x = ${p1} тг.`, 'easy', 'тг');
}
// Two-digit numbers
for (let t = 1; t <= 9; t++) for (let u = 0; u <= 9; u++) {
  if (t + u < 5 || t === u || u === 0) continue;
  if ((t * 3 + u) % 4) continue;
  const n = 10 * t + u, rev = 10 * u + t;
  b.add(`Екі таңбалы санның цифрларының қосындысы ${t + u}. Цифрларының орнын ауыстырсақ, сан ${Math.abs(rev - n)}-ге ${rev > n ? 'артады' : 'кемиді'}. Бастапқы санды табыңыз.`, n, [rev, n + 9, n - 9], `Сан 10a + b: a + b = ${t + u}, (10b + a) − (10a + b) = 9(b − a) = ${num(rev - n)}; a = ${t}, b = ${u}. Сан ${n}.`, 'hard');
}
// Fraction of a quantity
for (let i = 0; i < 60; i++) {
  const d = r.pick([3, 4, 5, 6, 8]), p = r.int(1, d - 1), rest = r.int(4, 30) * (d - p);
  const whole = (rest / (d - p)) * d;
  b.add(`Оқушы кітаптың ${new Frac(p, d)} бөлігін оқыды, оқылмаған ${rest} бет қалды. Кітапта неше бет бар?`, whole, [rest * d / p, rest + p, rest * d].map((x) => Math.round(x)), `Қалған бөлігі 1 − ${new Frac(p, d)} = ${new Frac(d - p, d)}; ${rest} : ${new Frac(d - p, d)} = ${num(whole)} бет.`, 'medium');
}

export const questions = b.out;
