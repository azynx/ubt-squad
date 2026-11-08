import { Bank, Frac, num, poly, range } from '../../math/gen';

// 06 Бір шаманың екінші шамаға тәуелді өзгеруіне берілген логикалық есептер.
const b = new Bank('math_literacy_t06', 'math_literacy@2026/topic/06');

// Inverse proportion: workers and days
for (const w of [3, 4, 5, 6, 8, 10, 12]) for (const d of [6, 8, 10, 12, 15, 20]) for (const w2 of [2, 4, 5, 6, 15, 20]) {
  if (w2 === w || (w * d) % w2) continue;
  const d2 = (w * d) / w2;
  b.add(`${w} жұмысшы жұмысты ${d} күнде бітіреді. Сондай өнімділікпен ${w2} жұмысшы осы жұмысты неше күнде бітіреді?`, d2, [(d * w2) / w, d + w - w2, d2 + 2].map((x) => Math.round(x * 10) / 10), `Кері пропорция: ${w}·${d} = ${w * d} адам-күн; ${w * d} : ${w2} = ${d2} күн.`, 'medium', 'күн');
}
// Direct proportion: price per kg
for (const m of [2, 3, 4, 5]) for (const P of [600, 900, 1200, 1500, 2400]) for (const m2 of [3, 6, 7, 10]) {
  if (m2 === m || (P * m2) % m) continue;
  b.add(`${m} кг алма ${P} тг тұрады. ${m2} кг алма қанша тұрады?`, (P * m2) / m, [(P * m) / m2, P + m2, P * m2].map(Math.round), `1 кг = ${P / m} тг; ${m2} кг = ${(P * m2) / m} тг.`, 'easy', 'тг');
}
// Linear tariff
for (const fee of [500, 800, 1000, 1500]) for (const per of [50, 80, 120, 150]) for (const x of [5, 12, 20, 35]) {
  const y = fee + per * x;
  b.add(`Такси қызметі: отыруға ${fee} тг және әр километрге ${per} тг. ${x} км жолға қанша төлейді?`, y, [per * x, (fee + per) * x, fee * x + per], `${fee} + ${per}·${x} = ${y} тг.`, 'easy', 'тг');
  b.add(`Такси қызметі: отыруға ${fee} тг және әр километрге ${per} тг. Жолаушы ${y} тг төледі. Ол неше км жүрді?`, x, [y / per, (y + fee) / per, x + 2].map((v) => Math.round(v * 10) / 10), `(${y} − ${fee}) : ${per} = ${x} км.`, 'medium', 'км');
}
// Linear function from a table
for (const k of [-3, -2, 2, 3, 4, 5]) for (const c of [-4, -1, 1, 3, 7]) {
  const xs = [0, 1, 2, 3];
  const tbl = xs.map((x) => `x = ${x}: y = ${num(k * x + c)}`).join('; ');
  b.add(`Кестеде y шамасының x-ке тәуелділігі берілген: ${tbl}. Тәуелділік формуласын көрсетіңіз.`, `y = ${poly([k, c])}`, [`y = ${poly([c, k])}`, `y = ${poly([k, -c])}`, `y = ${poly([-k, c])}`], `x = 0 болғанда y = ${num(c)} — бос мүше; x 1-ге артқанда y ${num(k)}-ге өзгереді — коэффициент: y = ${poly([k, c])}.`, 'medium');
  b.add(`Кестеде: ${tbl}. x = 10 болғанда y неге тең?`, 10 * k + c, [10 * k, 10 + c, 10 * c + k], `y = ${poly([k, c])}; y(10) = ${num(10 * k + c)}.`, 'medium');
}
// Distance–time
for (const v of [4, 5, 12, 15, 45, 60, 75, 90]) for (const t of [2, 3, 1.5, 2.5, 4]) {
  const s = v * t;
  b.add(`Жылдамдығы ${v} км/сағ қозғалыс кезінде ${num(t)} сағатта қанша жол жүріледі?`, s, [v / t, v + t, s / 2].map((x) => Math.round(x * 10) / 10), `s = v·t = ${v}·${num(t)} = ${num(s)} км.`, 'easy', 'км');
}
// Units and scale
for (const sc of [10000, 25000, 50000, 100000, 200000]) for (const cm of [2, 3.5, 4, 6, 7.5]) {
  const km = (sc * cm) / 100000;
  b.add(`Масштабы 1 : ${sc} картада екі қаланың арақашықтығы ${num(cm)} см. Нақты арақашықтық неше км?`, km, [km * 10, km / 10, (sc * cm) / 1000].map((x) => Math.round(x * 1000) / 1000), `1 см картада ${sc} см = ${num(sc / 100000)} км; ${num(cm)}·${num(sc / 100000)} = ${num(km)} км.`, 'medium', 'км');
}
for (const [from, to, f, list] of [['км/сағ', 'м/с', 1 / 3.6, [18, 36, 54, 72, 90, 108]], ['м/с', 'км/сағ', 3.6, [5, 10, 15, 20, 25]], ['сағ', 'мин', 60, [1.5, 2.25, 0.4, 3.2]], ['м²', 'см²', 10000, [0.5, 2, 3.5]], ['га', 'м²', 10000, [1, 2.5, 0.3]]] as [string, string, number, number[]][]) for (const x of list) {
  const v = Math.round(x * f * 1000) / 1000;
  b.add(`${num(x)} ${from} неше ${to}?`, v, [Math.round((x / f) * 1000) / 1000, v * 10, v / 10].map((y) => Math.round(y * 1000) / 1000), `${num(x)}·${num(Math.round(f * 1000) / 1000)} = ${num(v)} ${to}.`, 'easy', to);
}
// Graph reading in words: y = kx relationship
for (const k of [2, 3, 5, 8]) for (const x1 of [2, 4, 6]) {
  const y1 = k * x1;
  b.add(`Тура пропорционал тәуелділіктің графигі (${x1}; ${y1}) нүктесі арқылы өтеді. x = 15 болғанда y неге тең?`, 15 * k, [15 + y1 - x1, y1 * 15, new Frac(15, k).value], `k = ${y1}/${x1} = ${k}; y = ${k}·15 = ${15 * k}.`, 'medium');
}
void range;

export const questions = b.out;
