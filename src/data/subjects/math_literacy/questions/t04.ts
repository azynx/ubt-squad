import { Bank, num, rng } from '../../math/gen';

// 04 Арифметикалық орта, құлаш, медиана, мода.
const b = new Bank('math_literacy_t04', 'math_literacy@2026/topic/04');
const r = rng(2404);
const sorted = (xs: number[]) => [...xs].sort((x, y) => x - y);
const median = (xs: number[]) => { const s = sorted(xs); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = (xs: number[]) => xs.reduce((a, c) => a + c, 0) / xs.length;
function mode(xs: number[]): number | null {
  const c = new Map<number, number>();
  xs.forEach((x) => c.set(x, (c.get(x) ?? 0) + 1));
  const max = Math.max(...c.values());
  const top = [...c].filter(([, v]) => v === max);
  return max > 1 && top.length === 1 ? top[0][0] : null;
}
const CTX = ['Оқушылардың бағалары', 'Апта бойы ауа температурасы (°C)', 'Дүкендегі күндік сатылым', 'Спортшылардың нәтижелері (ұпай)', 'Отбасылардың айлық шығыны (мың тг)', 'Сыныптағы оқушылардың бойы (см)'];

for (let i = 0; i < 640; i++) {
  const n = r.pick([5, 6, 7, 8, 9]);
  const base = r.pick([0, 10, 20, 150, -5]);
  const xs = Array.from({ length: n }, () => base + r.int(0, 12));
  if (i % 3 === 0) xs[1] = xs[0];
  const ctx = r.pick(CTX);
  const list = xs.map(num).join('; ');
  const m = mean(xs), md = median(xs), mo = mode(xs), rg = Math.max(...xs) - Math.min(...xs);
  const kind = i % 4;
  const st = sorted(xs).map(num).join('; ');
  if (kind === 0 && Number.isInteger(m * 10)) b.add(`${ctx}: ${list}. Арифметикалық ортасын табыңыз.`, m, [md, m + 1, xs.reduce((a, c) => a + c, 0) / (n - 1)].map((x) => Math.round(x * 10) / 10), `Қосынды ${num(xs.reduce((a, c) => a + c, 0))}, саны ${n}; орта ${num(m)}.`, 'easy');
  if (kind === 1 && md !== xs[n >> 1]) b.add(`${ctx}: ${list}. Медианасын табыңыз.`, md, [xs[n >> 1], m, sorted(xs)[n >> 1] + 1].map((x) => Math.round(x * 10) / 10), `Өсу ретімен: ${st}. ${n % 2 ? 'Ортаңғы мүше' : 'Ортаңғы екі мүшенің жарты қосындысы'}: ${num(md)}.`, 'medium');
  if (kind === 2 && mo !== null) b.add(`${ctx}: ${list}. Модасын табыңыз.`, mo, [md, Math.max(...xs), Math.min(...xs), Math.round(m)], `Мода — ең жиі кездесетін мән: ${num(mo)}.`, 'easy');
  if (kind === 3) b.add(`${ctx}: ${list}. Құлашын табыңыз.`, rg, [Math.max(...xs), rg + 1, Math.max(...xs) + Math.min(...xs)], `Құлаш = ең үлкен − ең кіші = ${num(Math.max(...xs))} − ${num(Math.min(...xs))} = ${num(rg)}.`, 'easy');
}
// Missing value for a given mean
for (let i = 0; i < 70; i++) {
  const n = r.pick([4, 5, 6]);
  const xs = Array.from({ length: n - 1 }, () => r.int(50, 95));
  const target = r.int(60, 90);
  const need = target * n - xs.reduce((a, c) => a + c, 0);
  if (need < 0 || need > 100) continue;
  b.add(`Оқушы ${n - 1} тесттен ${xs.join(', ')} ұпай алды. ${n} тесттің орташа ұпайы ${target} болуы үшін соңғы тесттен неше ұпай алуы керек?`, need, [target, need + n, Math.round(need - target / n)],
    `Жалпы қосынды ${target}·${n} = ${target * n} болуы керек; ${target * n} − ${xs.reduce((a, c) => a + c, 0)} = ${need}.`, 'hard');
}
// Mean changes when adding a number
for (let i = 0; i < 40; i++) {
  const n = r.pick([4, 5, 9]), m = r.int(10, 40), add = r.int(0, 80);
  const nm = (n * m + add) / (n + 1);
  if (!Number.isInteger(nm * 10)) continue;
  b.add(`${n} санның арифметикалық ортасы ${m}. Оларға ${add} санын қосса, жаңа арифметикалық орта қандай болады?`, nm, [(m + add) / 2, m, (n * m + add) / n].map((x) => Math.round(x * 10) / 10),
    `Қосынды ${n}·${m} = ${n * m}; жаңа қосынды ${n * m + add}, саны ${n + 1}; орта ${num(nm)}.`, 'medium');
}
// Frequency tables
for (let i = 0; i < 40; i++) {
  const vals = [2, 3, 4, 5];
  const fr = vals.map(() => r.int(1, 9));
  const total = fr.reduce((a, c) => a + c, 0);
  const sum = vals.reduce((a, v, j) => a + v * fr[j], 0);
  const m = Math.round((sum / total) * 100) / 100;
  b.add(`Сыныптағы бағалар кестесі: «2» — ${fr[0]} оқушы, «3» — ${fr[1]}, «4» — ${fr[2]}, «5» — ${fr[3]}. Орташа бағаны табыңыз (0,01-ге дейін).`, m, [3.5, Math.round((sum / 4) * 100) / 100, Math.round((total / 4) * 100) / 100],
    `(2·${fr[0]} + 3·${fr[1]} + 4·${fr[2]} + 5·${fr[3]}) / ${total} = ${sum}/${total} ≈ ${num(m)}.`, 'medium');
}

export const questions = b.out;
