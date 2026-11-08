import { Bank, num, range, rng } from '../../math/gen';

// 03 Пайыздық есептеулер; дөңгелек және бағанды диаграммалар.
const b = new Bank('math_literacy_t03', 'math_literacy@2026/topic/03');
const r = rng(2303);

// p% of N
for (const p of [5, 10, 12, 15, 20, 25, 30, 40, 45, 60, 75, 80]) for (const N of [40, 120, 250, 360, 480, 800, 1500, 2400]) {
  const v = (p * N) / 100;
  if (!Number.isInteger(v * 10)) continue;
  b.add(`${N} санының ${p}%-ын табыңыз.`, v, [N / p, N - v, v * 10], `${N}·${p}/100 = ${num(v)}.`, 'easy');
}
// Number by its part
for (const p of [10, 20, 25, 40, 50, 60, 75]) for (const v of [12, 30, 45, 60, 90, 150]) {
  const N = (v * 100) / p;
  if (!Number.isInteger(N)) continue;
  b.add(`Санның ${p}%-ы ${v}-ке тең. Санды табыңыз.`, N, [(v * p) / 100, v + p, N / 2], `${v} : ${p/100 === 0.5 ? '0,5' : num(p / 100)} = ${num(N)}.`, 'easy');
}
// Price changes
for (const P of [2000, 4500, 8000, 12000, 25000, 60000]) for (const p of [10, 15, 20, 25, 30, 40]) {
  b.add(`Тауардың бағасы ${P} тг еді. Баға ${p}%-ға төмендеді. Жаңа баға қанша?`, P * (1 - p / 100), [P * (1 + p / 100), P * p / 100, P - p], `${P}·(1 − ${num(p / 100)}) = ${num(P * (1 - p / 100))} тг.`, 'easy', 'тг');
  b.add(`Тауардың бағасы ${P} тг еді. Баға ${p}%-ға өсті. Жаңа баға қанша?`, P * (1 + p / 100), [P * (1 - p / 100), P * p / 100, P + p], `${P}·(1 + ${num(p / 100)}) = ${num(P * (1 + p / 100))} тг.`, 'easy', 'тг');
}
// Successive changes
for (const p of [10, 20, 25, 30, 50]) for (const q of [10, 20, 25, 40, 50]) {
  const net = Math.round(((1 + p / 100) * (1 - q / 100) - 1) * 10000) / 100;
  const word = net > 0 ? `${num(net)}%-ға өсті` : net < 0 ? `${num(-net)}%-ға кеміді` : 'Өзгерген жоқ';
  const naive = p - q;
  b.add(`Баға алдымен ${p}%-ға өсіп, кейін ${q}%-ға төмендеді. Бастапқымен салыстырғанда баға қалай өзгерді?`, word,
    [naive > 0 ? `${naive}%-ға өсті` : naive < 0 ? `${-naive}%-ға кеміді` : 'Өзгерген жоқ', `${p + q}%-ға кеміді`, net > 0 ? `${num(net)}%-ға кеміді` : `${num(Math.abs(net) + 1)}%-ға кеміді`],
    `(1 + ${num(p / 100)})·(1 − ${num(q / 100)}) = ${num(Math.round((1 + p / 100) * (1 - q / 100) * 10000) / 10000)}, яғни ${word.toLowerCase()}.`, 'hard');
}
// Percent change between two values
for (const a of [40, 50, 80, 120, 200, 250, 400]) for (const c of [30, 60, 90, 100, 150, 300, 500]) {
  const ch = ((c - a) / a) * 100;
  if (a === c || !Number.isInteger(ch * 10)) continue;
  b.add(`Шама ${a}-ден ${c}-ге ${c > a ? 'өсті' : 'кеміді'}. Неше пайызға ${c > a ? 'өсті' : 'кеміді'}?`, Math.abs(ch), [Math.abs(((c - a) / c) * 100), Math.abs(c - a), (c / a) * 100].map((x) => Math.round(x * 10) / 10), `|${c} − ${a}| / ${a}·100% = ${num(Math.abs(ch))}%.`, 'medium', '%');
}
// Simple and compound interest
for (const S of [100000, 200000, 500000]) for (const p of [5, 8, 10, 12]) for (const n of [2, 3]) {
  const comp = Math.round(S * (1 + p / 100) ** n);
  const simple = S * (1 + (p * n) / 100);
  b.add(`Банкке ${S} тг жылдық ${p}% күрделі пайызбен салынды. ${n} жылдан кейін шотта қанша болады?`, comp, [simple, S * (p / 100) * n, comp + S * p / 100], `S = ${S}·(1 + ${num(p / 100)})^${n} = ${num(comp)} тг.`, 'hard', 'тг');
  b.add(`Банкке ${S} тг жылдық ${p}% жай пайызбен салынды. ${n} жылдан кейін шотта қанша болады?`, simple, [comp, S * (p / 100) * n, S + S * p / 100], `S = ${S}·(1 + ${p}·${n}/100) = ${num(simple)} тг.`, 'medium', 'тг');
}
// Pie charts: sector angle ↔ percent ↔ count
for (const p of [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75]) {
  const deg = (p * 360) / 100;
  b.add(`Дөңгелек диаграммада бір сектор барлық деректің ${p}%-ын көрсетеді. Сектордың центрлік бұрышы неше градус?`, deg, [p * 3, 360 - deg, p * 2], `360°·${p}/100 = ${num(deg)}°.`, 'easy', '°');
  b.add(`Дөңгелек диаграммадағы сектордың бұрышы ${deg}°. Ол деректің неше пайызын көрсетеді?`, p, [deg / 3, deg, 100 - p].map((x) => Math.round(x)), `${deg}° : 360°·100% = ${p}%.`, 'easy', '%');
  for (const N of [200, 600, 1200]) b.add(`${N} оқушыдан сауалнама алынды. Дөңгелек диаграммада «спорт» секторының бұрышы ${deg}°. Неше оқушы спортты таңдады?`, (N * p) / 100, [deg, (N * deg) / 100, N - (N * p) / 100], `${deg}° — бұл ${p}%; ${N}·${p}/100 = ${num((N * p) / 100)} оқушы.`, 'medium');
}
// Bar charts described in text
const MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр'];
for (let i = 0; i < 60; i++) {
  const vals = MONTHS.map(() => r.int(4, 30) * 10);
  const desc = MONTHS.map((m, j) => `${m} — ${vals[j]}`).join(', ');
  const kind = i % 3;
  const total = vals.reduce((s, x) => s + x, 0);
  const iMax = vals.indexOf(Math.max(...vals)), iMin = vals.indexOf(Math.min(...vals));
  if (kind === 0) b.add(`Бағанды диаграмма дүкеннің айлық сатылымын көрсетеді: ${desc} дана. Барлығы неше дана сатылды?`, total, [total - vals[0], total + 10, Math.max(...vals) * 5], `${vals.join(' + ')} = ${total}.`, 'easy');
  if (kind === 1 && iMax !== iMin) b.add(`Бағанды диаграмма бойынша сатылым: ${desc} дана. Ең көп және ең аз сатылым айырмасы қанша?`, vals[iMax] - vals[iMin], [vals[iMax], vals[iMax] + vals[iMin], vals[iMax] - vals[iMin] + 10], `${vals[iMax]} − ${vals[iMin]} = ${vals[iMax] - vals[iMin]}.`, 'easy');
  if (kind === 2) {
    const sh = Math.round((vals[2] / total) * 1000) / 10;
    b.add(`Бағанды диаграмма бойынша сатылым: ${desc} дана. Наурыз айындағы сатылым жалпы сатылымның неше пайызы? (0,1-ге дейін дөңгелектеңіз)`, sh, [Math.round((vals[2] / vals[0]) * 1000) / 10, Math.round(sh + 5), vals[2] / 10], `${vals[2]} : ${total}·100% ≈ ${num(sh)}%.`, 'medium', '%');
  }
}
void range;

export const questions = b.out;
