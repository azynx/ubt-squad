import { Bank, Frac, num, range } from '../../math/gen';

// 05 Статистикалық кесте, гистограмма; жиындар және логика; комбинаторика; ықтималдық.
const b = new Bank('math_literacy_t05', 'math_literacy@2026/topic/05');
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const A = (n: number, k: number) => fact(n) / fact(n - k);
const C = (n: number, k: number) => A(n, k) / fact(k);

// Sets (Venn)
for (const total of [25, 30, 32, 40]) for (const a of [12, 15, 18, 20]) for (const c of [10, 14, 16]) for (const both of [4, 6, 8]) {
  const union = a + c - both;
  if (union > total || both > Math.min(a, c)) continue;
  const kind = (a + c + both + total) % 3;
  if (kind === 0) b.add(`Сыныпта ${total} оқушы бар. Оның ${a}-і шахматпен, ${c}-і футболмен айналысады, ${both}-і екеуімен де айналысады. Неше оқушы екеуімен де айналыспайды?`, total - union, [total - a - c, union, total - union + both].filter((x) => x >= 0),
    `|A ∪ B| = ${a} + ${c} − ${both} = ${union}; ${total} − ${union} = ${total - union}.`, 'medium');
  if (kind === 1) b.add(`${total} оқушының ${a}-і ағылшын, ${c}-і неміс тілін оқиды, ${both}-і екі тілді де оқиды. Тек ағылшын тілін оқитындар нешеу?`, a - both, [a, a + both, c - both === a - both ? a - both + 2 : c - both],
    `Тек ағылшын: ${a} − ${both} = ${a - both}.`, 'easy');
  if (kind === 2) b.add(`Екі үйірмеге барлығы ${union} оқушы барады: біріншісіне ${a}, екіншісіне ${c} оқушы. Екі үйірмеге де баратындар нешеу?`, both, [a + c - total, union - a, both + 2].filter((x) => x > 0),
    `${a} + ${c} − ${union} = ${both}.`, 'medium');
}
// Set operations with small sets
const SETS: [number[], number[]][] = [[[1, 2, 3, 4], [3, 4, 5]], [[2, 4, 6, 8], [1, 2, 3, 4]], [[1, 3, 5, 7, 9], [3, 6, 9]], [[0, 5, 10], [5, 10, 15, 20]], [[1, 2], [2, 3, 4]], [[4, 8, 12], [6, 12, 18]]];
const fmt = (xs: number[]) => (xs.length ? `{${xs.join('; ')}}` : '∅');
for (const [X, Y] of SETS) {
  const inter = X.filter((x) => Y.includes(x)), uni = [...new Set([...X, ...Y])].sort((p, q) => p - q), diff = X.filter((x) => !Y.includes(x));
  b.add(`A = ${fmt(X)}, B = ${fmt(Y)}. A ∩ B жиынын табыңыз.`, fmt(inter), [fmt(uni), fmt(diff), fmt(Y.filter((y) => !X.includes(y)))], `Қиылысу — екі жиынға да ортақ элементтер: ${fmt(inter)}.`, 'easy');
  b.add(`A = ${fmt(X)}, B = ${fmt(Y)}. A ∪ B жиынын табыңыз.`, fmt(uni), [fmt(inter), fmt(diff), fmt([...X, ...Y.slice(1)].sort((p, q) => p - q).filter((v, i, s) => s.indexOf(v) === i).slice(0, -1))], `Бірігу — кемінде бір жиынға кіретін элементтер: ${fmt(uni)}.`, 'easy');
  b.add(`A = ${fmt(X)}, B = ${fmt(Y)}. A \\ B жиынын табыңыз.`, fmt(diff), [fmt(inter), fmt(uni), fmt(Y.filter((y) => !X.includes(y)))], `A \\ B — A-ға кіріп, B-ға кірмейтін элементтер: ${fmt(diff)}.`, 'medium');
}
for (const n of range(1, 7)) b.add(`${n} элементті жиынның неше ішкі жиыны бар?`, 2 ** n, [n * n, 2 * n, 2 ** n - 1], `Ішкі жиындар саны 2ⁿ = 2^${n} = ${2 ** n}.`, 'medium');
// Combinatorics
for (const n of range(3, 8)) {
  b.add(`${n} кітапты сөреге неше тәсілмен қатар қоюға болады?`, fact(n), [n * n, 2 ** n, fact(n - 1)], `Алмастырулар саны Pₙ = ${n}! = ${fact(n)}.`, 'easy');
  b.add(`${n} адам бір-бірімен бір реттен қол алысты. Барлығы неше қол алысу болды?`, C(n, 2), [n * (n - 1), n * n, C(n, 2) + 1], `C(${n}; 2) = ${n}·${n - 1}/2 = ${C(n, 2)}.`, 'medium');
}
for (const n of range(4, 12)) for (const k of [2, 3]) {
  b.add(`${n} оқушының ішінен сынып басшысы мен оның орынбасарын${k === 3 ? ' және хатшыны' : ''} неше тәсілмен сайлауға болады?`, A(n, k), [C(n, k), n * k, n ** k], `Реті маңызды — орналастыру: A(${n}; ${k}) = ${A(n, k)}.`, 'medium');
  b.add(`${n} оқушының ішінен олимпиадаға ${k} оқушыны неше тәсілмен таңдауға болады?`, C(n, k), [A(n, k), n * k, 2 ** n > 5000 ? n + k : 2 ** n], `Реті маңызды емес — терулер: C(${n}; ${k}) = ${C(n, k)}.`, 'medium');
}
for (const d of [3, 4, 5]) for (const digits of [[1, 2, 3, 4], [1, 2, 3, 4, 5], [2, 4, 6, 8, 9], [1, 3, 5, 7, 8, 9]]) {
  if (d > digits.length) continue;
  b.add(`${digits.join(', ')} цифрларынан цифрлары қайталанбайтын неше ${d} таңбалы сан құрауға болады?`, A(digits.length, d), [C(digits.length, d), digits.length ** d, fact(d)], `A(${digits.length}; ${d}) = ${A(digits.length, d)}.`, 'medium');
  b.add(`${digits.join(', ')} цифрларынан (цифрлар қайталана алады) неше ${d} таңбалы сан құрауға болады?`, digits.length ** d, [A(digits.length, d), d ** digits.length, digits.length * d], `Әр орынға ${digits.length} цифр: ${digits.length}^${d} = ${digits.length ** d}.`, 'medium');
}
// Probability: dice
for (let s = 2; s <= 12; s++) {
  const ways = range(1, 6).filter((x) => s - x >= 1 && s - x <= 6).length;
  const p = new Frac(ways, 36);
  b.add(`Екі ойын сүйегі лақтырылды. Түскен ұпайлар қосындысы ${s} болу ықтималдығын табыңыз.`, p, [new Frac(1, 11), new Frac(ways, 12), new Frac(ways + 1, 36)], `Барлық нәтиже 36, қолайлысы ${ways}; P = ${ways}/36 = ${p}.`, 'hard');
}
for (const [cond, good] of [['жұп сан', 3], ['3-тен үлкен сан', 3], ['5', 1], ['4-тен кіші сан', 3], ['тақ сан', 3], ['6-ға бөлінетін сан', 1], ['жай сан', 3], ['2-ден үлкен сан', 4]] as [string, number][]) {
  b.add(`Ойын сүйегі бір рет лақтырылды. ${cond[0].toUpperCase() + cond.slice(1)} түсу ықтималдығы қандай?`, new Frac(good, 6), [new Frac(1, 6 + (good === 1 ? 1 : 0)), new Frac(good, 5), new Frac(6 - good, 6)].filter((f) => !f.eq(new Frac(good, 6))), `Қолайлы нәтиже ${good}, барлығы 6: P = ${new Frac(good, 6)}.`, 'easy');
}
// Probability: balls in a bag
for (const red of [2, 3, 4, 5, 6]) for (const blue of [3, 5, 7, 9]) for (const green of [0, 2, 4]) {
  const total = red + blue + green;
  const p = new Frac(red, total);
  b.add(`Қорапта ${red} қызыл, ${blue} көк${green ? ` және ${green} жасыл` : ''} шар бар. Кездейсоқ алынған шардың қызыл болу ықтималдығы:`, p, [new Frac(red, blue + green), new Frac(blue, total), new Frac(1, 3)].filter((f) => !f.eq(p)), `P = ${red}/${total} = ${p}.`, 'easy');
  if (green === 0 && red >= 2) {
    const p2 = new Frac(red * (red - 1), total * (total - 1));
    b.add(`Қорапта ${red} қызыл және ${blue} көк шар бар. Қайтарып салмай екі шар алынды. Екеуі де қызыл болу ықтималдығы:`, p2, [new Frac(red * red, total * total), new Frac(red, total), new Frac(red - 1, total - 1)].filter((f) => !f.eq(p2)), `P = ${red}/${total} · ${red - 1}/${total - 1} = ${p2}.`, 'hard');
  }
}
// Coins
for (const n of [2, 3, 4]) {
  b.add(`Тиын ${n} рет лақтырылды. Барлық жағдайда «елтаңба» түсу ықтималдығы:`, new Frac(1, 2 ** n), [new Frac(1, 2 * n), new Frac(n, 2 ** n), new Frac(1, 2)], `Әр лақтыру тәуелсіз: (1/2)^${n} = 1/${2 ** n}.`, 'medium');
  b.add(`Тиын ${n} рет лақтырылды. Кемінде бір рет «елтаңба» түсу ықтималдығы:`, new Frac(2 ** n - 1, 2 ** n), [new Frac(1, 2 ** n), new Frac(1, 2), new Frac(n, 2 ** n)], `Қарама-қарсы оқиға — бірде-бір елтаңба жоқ: 1 − 1/${2 ** n} = ${new Frac(2 ** n - 1, 2 ** n)}.`, 'hard');
}
// Histogram / relative frequency
for (const [a, c, d, e] of [[3, 7, 8, 2], [5, 10, 4, 1], [2, 6, 9, 3], [4, 4, 8, 4], [6, 9, 3, 2], [1, 5, 10, 4]]) {
  const total = a + c + d + e;
  b.add(`Гистограмма: 0–10 мин — ${a} оқушы, 10–20 мин — ${c}, 20–30 мин — ${d}, 30–40 мин — ${e}. 20 минуттан аз уақыт жұмсағандардың салыстырмалы жиілігі:`, new Frac(a + c, total), [new Frac(c, total), new Frac(a + c, d + e), new Frac(d + e, total)], `(${a} + ${c})/${total} = ${new Frac(a + c, total)}.`, 'medium');
  b.add(`Гистограмма: 0–10 мин — ${a} оқушы, 10–20 мин — ${c}, 20–30 мин — ${d}, 30–40 мин — ${e}. Барлығы неше оқушы сұралды?`, total, [total - a, d * 4, total + e], `${a} + ${c} + ${d} + ${e} = ${total}.`, 'easy');
}
void num;

export const questions = b.out;
