import { Bank, num, range, rng } from '../../math/gen';

// 07 Тізбектерді қолдануға және кестедегі ақпаратты талдауға берілген логикалық тапсырмалар.
const b = new Bank('math_literacy_t07', 'math_literacy@2026/topic/07');
const r = rng(2707);

// Next term of a pattern
const PATTERNS: [string, (n: number, a: number, d: number) => number, string][] = [
  ['арифметикалық', (n, a, d) => a + n * d, 'әр мүше алдыңғысынан тұрақты санға артады'],
  ['геометриялық', (n, a, d) => a * (d % 3 + 2) ** n, 'әр мүше алдыңғысын тұрақты санға көбейткенде шығады'],
  ['квадраттар', (n, a) => (n + a) ** 2, 'мүшелер — қатарынан келген сандардың квадраттары'],
  ['айырымы өседі', (n, a, d) => a + (d * n * (n + 1)) / 2, 'айырымдар біртіндеп ' + 'бірдей шамаға өседі'],
  ['2x+1', (n, a) => (a + 1) * 2 ** n - 1, 'әр мүше алдыңғысын 2-ге көбейтіп, 1 қосқанға тең'],
];
for (const [, f, rule] of PATTERNS) for (const a of range(1, 6)) for (const d of range(2, 7)) {
  const terms = range(0, 4).map((n) => f(n, a, d));
  const next = f(5, a, d);
  if (next > 100000) continue;
  b.add(`Заңдылықты тауып, келесі санды жазыңыз: ${terms.join(', ')}, ...`, next, [next + (terms[4] - terms[3]), terms[4] + (terms[4] - terms[3]), next - 1].filter((x) => x !== next), `Заңдылық: ${rule}. Келесі мүше — ${next}.`, 'medium');
}
// Fibonacci-like
for (const a of range(1, 6)) for (const c of range(1, 7)) {
  const t = [a, c];
  while (t.length < 7) t.push(t[t.length - 1] + t[t.length - 2]);
  b.add(`${t.slice(0, 6).join(', ')}, ... тізбегінің келесі мүшесін табыңыз.`, t[6], [t[5] + 2, t[6] - 1, t[5] * 2], `Әр мүше алдыңғы екі мүшенің қосындысы: ${t[4]} + ${t[5]} = ${t[6]}.`, 'medium');
}
// Matchstick patterns: k·n + c
for (const [k, c, shape] of [[3, 1, 'шаршылар қатары'], [2, 1, 'үшбұрыштар қатары'], [5, 1, 'алтыбұрыштар қатары'], [4, 0, 'бөлек шаршылар'], [3, 0, 'бөлек үшбұрыштар']] as [number, number, string][]) for (const n of [5, 10, 12, 20, 25, 50]) {
  b.add(`Сіріңкеден ${shape} құрастырылады: 1 фигураға ${k + c}, 2 фигураға ${2 * k + c}, 3 фигураға ${3 * k + c} сіріңке керек. ${n} фигураға неше сіріңке керек?`, k * n + c, [(k + c) * n, k * n, k * n + c + k], `Әр жаңа фигура ${k} сіріңке қосады: ${k}·${n} + ${c} = ${k * n + c}.`, 'medium');
}
// n-th term formula
for (const a of [2, 3, 5, 7]) for (const d of [3, 4, 6]) for (const n of [20, 40, 100]) {
  b.add(`${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, ... тізбегінің ${n}-мүшесін табыңыз.`, a + (n - 1) * d, [a + n * d, n * d, a + (n - 2) * d], `aₙ = ${a} + (n − 1)·${d}; a${n} = ${a + (n - 1) * d}.`, 'medium');
}
// Table analysis: shop prices / timetable
const ITEMS = ['Нан', 'Сүт', 'Ірімшік', 'Алма', 'Шай', 'Күріш'];
for (let i = 0; i < 320; i++) {
  const prices = ITEMS.map(() => r.int(2, 30) * 50);
  const tbl = ITEMS.map((it, j) => `${it} — ${prices[j]} тг`).join('; ');
  const kind = i % 4;
  const q = [r.int(1, 3), r.int(1, 3), r.int(1, 2)];
  const [x, y, z] = [r.int(0, 5), r.int(0, 5), r.int(0, 5)];
  if (kind === 0) {
    const sum = q[0] * prices[x] + q[1] * prices[y];
    if (x === y) continue;
    b.add(`Баға кестесі: ${tbl}. ${q[0]} ${ITEMS[x].toLowerCase()} және ${q[1]} ${ITEMS[y].toLowerCase()} қанша тұрады?`, sum, [prices[x] + prices[y], sum + 50, q[0] * prices[y] + q[1] * prices[x]], `${q[0]}·${prices[x]} + ${q[1]}·${prices[y]} = ${sum} тг.`, 'easy', 'тг');
  }
  if (kind === 1) {
    const mx = Math.max(...prices), mn = Math.min(...prices);
    if (prices.filter((p) => p === mx).length > 1) continue;
    b.add(`Баға кестесі: ${tbl}. Ең қымбат тауар қайсы?`, ITEMS[prices.indexOf(mx)], ITEMS.filter((_, j) => prices[j] !== mx).slice(0, 3), `Ең үлкен баға ${mx} тг — ${ITEMS[prices.indexOf(mx)]}. (Ең арзаны ${mn} тг.)`, 'easy');
  }
  if (kind === 2) {
    const money = r.int(10, 40) * 100;
    const cnt = Math.floor(money / prices[z]);
    b.add(`Баға кестесі: ${tbl}. ${money} тг-ге ең көп дегенде неше ${ITEMS[z].toLowerCase()} сатып алуға болады?`, cnt, [cnt + 1, Math.round(money / prices[z]) === cnt ? cnt - 1 : Math.round(money / prices[z]), Math.floor(money / 100)].filter((v) => v >= 0), `${money} : ${prices[z]} = ${num(Math.round((money / prices[z]) * 100) / 100)}; бүтін бөлігі ${cnt}.`, 'medium');
  }
  if (kind === 3) {
    const total = prices.reduce((s, p) => s + p, 0);
    b.add(`Баға кестесі: ${tbl}. Әр тауардан бір-бірден алса, барлығы қанша тұрады?`, total, [total - prices[0], total + 100, Math.max(...prices) * 6], `${prices.join(' + ')} = ${total} тг.`, 'easy', 'тг');
  }
}
// Timetable
for (const dep of [7, 8, 9, 11, 13, 15, 17]) for (const dur of [35, 50, 85, 110, 145, 70]) for (const startMin of [0, 15, 40, 25]) {
  const end = dep * 60 + startMin + dur;
  const hh = Math.floor(end / 60) % 24, mm = end % 60;
  const t = (h: number, m: number) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  b.add(`Автобус ${t(dep, startMin)}-де шығып, жолда ${dur} минут жүреді. Ол нешеде келеді?`, t(hh, mm), [t(hh + 1, mm), t(dep + Math.floor(dur / 100), (startMin + dur) % 100 % 60), t(hh, (mm + 10) % 60)], `${t(dep, startMin)} + ${Math.floor(dur / 60)} сағ ${dur % 60} мин = ${t(hh, mm)}.`, 'easy');
}

export const questions = b.out;
