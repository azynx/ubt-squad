import { bank, items, nearInts, pairs, rng } from '../gen/kit';

// 07 Алгоритмдер және программалау: функция, рекурсия, жолдар, файлдар, сұрыптау, граф.
const b = bank('cs_alg', 'cs@2026/topic/07');
const r = rng(7007);
const Q = 'Программа экранға не шығарады?\n';
const code = (...lines: string[]) => Q + lines.join('\n');
const pyList = (xs: number[]) => `[${xs.join(', ')}]`;

// Functions
for (let i = 0; i < 60; i++) {
  const k = r.int(2, 5), c = r.int(1, 9), n = r.int(1, 9), m = r.int(1, 9);
  const f = (x: number) => k * x + c;
  if (i % 3 === 0) b.pick(code('def f(x):', `    return ${k} * x + ${c}`, `print(f(f(${n})))`), String(f(f(n))), nearInts(f(f(n)), [f(n), k * k * n + c]), `f(${n}) = ${f(n)}, f(${f(n)}) = ${f(f(n))}.`, 'medium');
  if (i % 3 === 1) b.pick(code('def f(x):', `    return ${k} * x + ${c}`, `print(f(${n}) + f(${m}))`), String(f(n) + f(m)), nearInts(f(n) + f(m), [f(n + m)]), `f(${n}) = ${f(n)}, f(${m}) = ${f(m)}.`, 'medium');
  if (i % 3 === 2) {
    const g = (a: number, bb: number) => (a > bb ? a - bb : bb - a);
    b.pick(code('def g(a, b):', '    if a > b:', '        return a - b', '    return b - a', `print(g(${n * 3}, ${m * 2}) * 2)`), String(g(n * 3, m * 2) * 2), nearInts(g(n * 3, m * 2) * 2, [n * 3 - m * 2]), `g(${n * 3}, ${m * 2}) = ${g(n * 3, m * 2)}.`, 'medium');
  }
}

// Recursion
for (const n of [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
  const F = (x: number): number => (x <= 2 ? 1 : F(x - 1) + F(x - 2));
  b.pick(code('def F(n):', '    if n <= 2:', '        return 1', '    return F(n - 1) + F(n - 2)', `print(F(${n}))`), String(F(n)), nearInts(F(n), [F(n - 1), F(n + 1)]), `Фибоначчи сандары: 1, 1, 2, 3, 5, 8, … F(${n}) = ${F(n)}.`, 'medium');
}
for (const n of [3, 4, 5, 6, 7]) {
  let p = 1;
  for (let j = 2; j <= n; j++) p *= j;
  b.pick(code('def fact(n):', '    if n == 0:', '        return 1', '    return n * fact(n - 1)', `print(fact(${n}))`), String(p), nearInts(p, [p / n, p * (n + 1)]), `${n}! = ${p}.`, 'easy');
}
for (let i = 0; i < 40; i++) {
  const a = r.int(1, 3), c = r.int(1, 4), n = r.int(3, 7), base = r.int(1, 3);
  const F = (x: number): number => (x <= 1 ? base : a * F(x - 1) + c);
  b.pick(code('def F(n):', '    if n <= 1:', `        return ${base}`, `    return ${a} * F(n - 1) + ${c}`, `print(F(${n}))`), String(F(n)), nearInts(F(n), [F(n - 1), F(n + 1)]),
    `F(1) = ${base}; ${Array.from({ length: n - 1 }, (_, j) => `F(${j + 2}) = ${F(j + 2)}`).join('; ')}.`, 'hard');
}
for (let i = 0; i < 30; i++) {
  const n = r.int(10, 200), d = r.pick([2, 3, 10]);
  const G = (x: number): number => (x < d ? x : G(Math.floor(x / d)) + (x % d));
  b.pick(code('def G(n):', `    if n < ${d}:`, '        return n', `    return G(n // ${d}) + n % ${d}`, `print(G(${n}))`), String(G(n)), nearInts(G(n), [n % d, Math.floor(n / d)]),
    `G(n) — ${n} санының ${d}-дік жазбасындағы цифрлар қосындысы: ${n.toString(d)}${d === 10 ? '' : `₍${d}₎`} ⇒ ${G(n)}.`, 'hard');
}
for (const n of [2, 3, 4, 5, 6, 7]) {
  const calls = (x: number): number => (x <= 1 ? 1 : 1 + calls(x - 1) + calls(x - 2));
  b.pick(code('def P(n):', "    print('*', end='')", '    if n > 1:', '        P(n - 1)', '        P(n - 2)', `P(${n})`), `${calls(n)} жұлдызша`, nearInts(calls(n), [calls(n - 1)]).map((x) => `${x} жұлдызша`),
    `Әр шақыру бір * басады. Шақырулар саны: C(n) = 1 + C(n−1) + C(n−2), C(0) = C(1) = 1 ⇒ ${calls(n)}.`, 'hard');
}

// Sorting
const swapsOf = (a: number[]) => { let s = 0; for (let x = 0; x < a.length; x++) for (let y = x + 1; y < a.length; y++) if (a[x] > a[y]) s++; return s; };
for (let i = 0; i < 50; i++) {
  const a = Array.from({ length: 6 }, () => r.int(1, 40));
  if (new Set(a).size < 6) continue;
  const p = [...a];
  for (let j = 0; j < p.length - 1; j++) if (p[j] > p[j + 1]) [p[j], p[j + 1]] = [p[j + 1], p[j]];
  const sorted = [...a].sort((x, y) => x - y);
  const almost = [...p]; [almost[0], almost[1]] = [almost[1], almost[0]];
  if (i % 2) b.pick(`Көпіршікті сұрыптау (өсу ретімен) тізімге бір рет өткеннен кейінгі күйі қандай? Тізім: ${pyList(a)}`, pyList(p), [pyList(sorted), pyList(a), pyList(almost)].filter((x) => x !== pyList(p)),
    'Бір өтуде көрші элементтер салыстырылып, үлкені оңға жылжиды; ең үлкен элемент соңына орналасады.', 'hard');
  else b.num(`${pyList(a)} тізімін көпіршікті сұрыптау әдісімен өсу ретімен сұрыптағанда барлығы неше рет орын алмастыру жасалады?`, swapsOf(a), [swapsOf(a) + 2, 15, a.length - 1], '', `Орын алмастырулар саны тізімдегі инверсиялар (үлкені кішісінен бұрын тұрған жұптар) санына тең: ${swapsOf(a)}.`, 'hard');
}
for (let i = 0; i < 30; i++) {
  const a = Array.from({ length: 6 }, () => r.int(1, 50));
  if (new Set(a).size < 6) continue;
  const p = [...a];
  for (let j = 0; j < 2; j++) { let m = j; for (let t = j + 1; t < p.length; t++) if (p[t] < p[m]) m = t; [p[j], p[m]] = [p[m], p[j]]; }
  b.pick(`Таңдау әдісімен (өсу ретімен) сұрыптауда алғашқы 2 қадамнан кейін ${pyList(a)} тізімі қандай болады?`, pyList(p), [pyList([...a].sort((x, y) => x - y)), pyList(a), pyList([...p].reverse())].filter((x) => x !== pyList(p)),
    'Әр қадамда қалған бөліктің ең кішісі табылып, кезекті орынға қойылады.', 'hard');
}
for (const n of [7, 10, 15, 16, 31, 32, 50, 64, 100, 127, 128, 200, 500, 1000, 1024, 2000, 5000, 10000])
  b.num(`Сұрыпталған ${n} элементті тізімде екілік іздеу ең көп дегенде неше салыстыру жасайды?`, Math.floor(Math.log2(n)) + 1, [n / 2, Math.ceil(Math.log2(n)) + 2, n], '', `Әр қадамда аралық екі есе кішірейеді: ⌊log₂${n}⌋ + 1 = ${Math.floor(Math.log2(n)) + 1}.`, 'hard');

// Graphs: shortest path (Dijkstra) on random roads
const NODES = ['A', 'B', 'C', 'D', 'E', 'F'];
for (let i = 0; i < 110; i++) {
  const edges: [number, number, number][] = [];
  for (let x = 0; x < 6; x++) for (let y = x + 1; y < 6; y++) if (r.next() < 0.5 && !(x === 0 && y === 5)) edges.push([x, y, r.int(1, 9)]);
  const dist = Array(6).fill(Infinity); dist[0] = 0;
  const done = Array(6).fill(false);
  for (let t = 0; t < 6; t++) {
    let u = -1;
    for (let v = 0; v < 6; v++) if (!done[v] && (u < 0 || dist[v] < dist[u])) u = v;
    if (dist[u] === Infinity) break;
    done[u] = true;
    for (const [x, y, wgt] of edges) { if (x === u && dist[u] + wgt < dist[y]) dist[y] = dist[u] + wgt; if (y === u && dist[u] + wgt < dist[x]) dist[x] = dist[u] + wgt; }
  }
  const d = dist[5];
  if (!Number.isFinite(d) || edges.length < 6) continue;
  const direct = edges.filter(([x]) => x === 0).reduce((s, [, , w2]) => s + w2, 0);
  b.num(`Елді мекендер арасындағы жолдардың ұзындығы (км): ${edges.map(([x, y, w2]) => `${NODES[x]}–${NODES[y]}: ${w2}`).join(', ')}. A-дан F-ке дейінгі ең қысқа жолдың ұзындығы қандай? (жолдар екі бағытта да жүріледі)`, d,
    [d + 1, d + 2, direct || d + 3, d - 1], 'км', `Дейкстра алгоритмімен: A-дан әр пунктке дейінгі ең қысқа қашықтықтар: ${NODES.map((n, k) => `${n} = ${dist[k]}`).join(', ')}.`, 'hard');
}

// Graphs: number of paths in a directed acyclic graph
const CITIES = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З'];
for (let i = 0; i < 100; i++) {
  const n = r.int(6, 8);
  const roads: [number, number][] = [];
  for (let x = 0; x < n; x++) for (let y = x + 1; y < Math.min(n, x + 4); y++) if (r.next() < 0.55) roads.push([x, y]);
  const ways = Array(n).fill(0); ways[0] = 1;
  for (let y = 1; y < n; y++) ways[y] = roads.filter(([, t]) => t === y).reduce((s, [f]) => s + ways[f], 0);
  const k = ways[n - 1];
  if (k < 2) continue;
  b.num(`Бір бағытты жолдар: ${roads.map(([x, y]) => `${CITIES[x]}→${CITIES[y]}`).join(', ')}. ${CITIES[0]} қаласынан ${CITIES[n - 1]} қаласына неше түрлі жолмен баруға болады?`, k,
    [k + 1, k - 1, roads.length, k * 2], '', `Әр қалаға келетін жолдар саны оған кіретін қалалардың сандарының қосындысына тең: ${CITIES.slice(0, n).map((c, j) => `${c} = ${ways[j]}`).join(', ')}.`, 'hard');
}

// Graph basics from an edge list
for (let i = 0; i < 30; i++) {
  const edges: [number, number][] = [];
  for (let x = 0; x < 5; x++) for (let y = x + 1; y < 5; y++) if (r.next() < 0.5) edges.push([x, y]);
  if (edges.length < 3) continue;
  const v = r.int(0, 4);
  const deg = edges.filter(([x, y]) => x === v || y === v).length;
  if (deg === 0) continue;
  b.num(`Бағытталмаған граф қырлары: ${edges.map(([x, y]) => `${NODES[x]}${NODES[y]}`).join(', ')}. ${NODES[v]} төбесінің дәрежесі (оған жанасатын қырлар саны) қандай?`, deg,
    [deg + 1, edges.length, deg + 2], '', `${NODES[v]} төбесі кіретін қырлар саны: ${deg}.`, 'medium');
}

// String algorithms
const WORDS = ['informatika', 'algoritm', 'programma', 'massiv', 'kompyuter', 'astana', 'abai', 'qazaqstan', 'funksiya', 'rekursiya', 'sanau', 'derekter'];
for (const s of WORDS) {
  const vowels = s.split('').filter((ch) => 'aeiouy'.includes(ch)).length;
  b.pick(code(`s = '${s}'`, 'c = 0', 'for ch in s:', "    if ch in 'aeiouy':", '        c += 1', 'print(c)'), String(vowels), nearInts(vowels, [s.length - vowels]), `«${s}» сөзіндегі a, e, i, o, u, y әріптерінің саны: ${vowels}.`, 'medium');
  const t = s.split('').filter((_, k) => k % 2 === 0).join('');
  b.pick(code(`s = '${s}'`, 'print(s[::2])'), t, [s.split('').filter((_, k) => k % 2 === 1).join(''), s.slice(0, 2), s.split('').reverse().join('')], 's[::2] — жұп индексті символдар (0, 2, 4, …).', 'medium');
}
for (const ph of ['men python uirenemin', 'bilim ber', 'astana qalasy adem', 'ubt squad', 'a b c d e', 'derekter qory jane sql'])
  b.pick(code(`s = '${ph}'`, 'print(len(s.split()))'), String(ph.split(' ').length), nearInts(ph.split(' ').length, [ph.length]), 'split() жолды бос орындар бойынша сөздерге бөледі.', 'easy');
for (const w2 of ['kazak', 'radar', 'python', 'alla', 'level', 'kitap', 'abba', 'mektep'])
  b.pick(code(`s = '${w2}'`, 'print(s == s[::-1])'), String(w2 === w2.split('').reverse().join('')) === 'true' ? 'True' : 'False', ['True', 'False', 'None', 'Қате шығады'].filter((x) => x !== (w2 === w2.split('').reverse().join('') ? 'True' : 'False')), 'Жол кері оқығанда өзгермесе — палиндром.', 'easy');

items(b, [
  ['Файлды тек оқу үшін ашу режимі:', "'r'", ["'w'", "'a'", "'x+'"], "open('f.txt', 'r') — оқу; 'w' — жазу (файл тазаланады); 'a' — соңына қосу.", 'easy'],
  ["open('data.txt', 'w') режимі файлмен не істейді?", 'Жазу үшін ашады, бұрынғы мазмұнын өшіреді', ['Тек оқиды', 'Соңына жазба қосады', 'Файлды жояды'], "'w' режимі файлды бос күйде қайта жазады.", 'medium'],
  ["Файлдың соңына мәтін қосу үшін қолданылатын режим:", "'a'", ["'w'", "'r'", "'b'"], 'append — қосу.', 'easy'],
  ['f.readlines() әдісі нені қайтарады?', 'Файл жолдарының тізімін', ['Бір ғана жолды', 'Файлдың өлшемін', 'Файлдың атын'], 'readline() — бір жол, read() — бүкіл мәтін.', 'medium'],
  ['Файлмен жұмыс біткен соң оны жабу әдісі:', 'f.close()', ['f.end()', 'f.stop()', 'close(f.txt)'], 'with open(...) as f: құрылымы файлды өзі жабады.', 'easy'],
  ['Рекурсия деп нені атайды?', 'Функцияның өз-өзін шақыруын', ['Циклдің шексіз қайталануын', 'Тізімді сұрыптауды', 'Файлды оқуды'], 'Рекурсиялық функцияда міндетті түрде тоқтау шарты болуы керек.', 'easy'],
  ['Рекурсиялық функцияда тоқтау шарты болмаса не болады?', 'Шексіз шақырулар болып, қате шығады', ['Функция 0 қайтарады', 'Ештеңе болмайды', 'Функция бір рет орындалады'], 'Python RecursionError қатесін шығарады.', 'medium'],
  ['Функцияға шақыру кезінде берілетін мән (ҰТО терминдері):', 'Параметр', ['Айнымалы', 'Массив', 'Оператор'], 'Параметр — негізгі программадан ішкі программаға берілетін мән.', 'easy'],
  ['Граф дегеніміз:', 'Төбелер (нүктелер) мен оларды қосатын қырлар жиыны', ['Тек кесте', 'Функцияның графигі ғана', 'Сұрыпталған тізім'], 'Мысалы, қалалар — төбелер, жолдар — қырлар.', 'easy'],
  ['Екілік іздеуді қолданудың шарты:', 'Тізім сұрыпталған болуы керек', ['Тізім кері ретте болуы керек', 'Тізімде қайталанатын элементтер болмауы керек', 'Тізім ұзындығы жұп болуы керек'], 'Әр қадамда ортаңғы элементпен салыстыру тек сұрыпталған тізімде дұрыс.', 'medium'],
]);
pairs(b, [['Көпіршікті сұрыптау', 'көрші элементтерді салыстырып, орындарын ауыстырады'], ['Таңдау арқылы сұрыптау', 'ең кіші элементті тауып, алдыңғы орынға қояды'], ['Сызықтық іздеу', 'элементтерді бірінен соң бірін тексереді'], ['Екілік іздеу', 'сұрыпталған тізімді әр қадамда екіге бөледі']],
  (l) => `«${l}» алгоритмінің мәні:`, (r2) => `«${r2}» — қай алгоритм?`, (l, r2) => `${l}: ${r2}.`, 'easy');

export const questions = b.out;
