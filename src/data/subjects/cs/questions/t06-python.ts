import { bank, items, nearInts, pairs, rng } from '../gen/kit';

// 06 Python программалау тілінде алгоритмдерді программалау.
// Every key is computed in TypeScript with Python semantics (only non-negative // and %).
const b = bank('cs_py', 'cs@2026/topic/06');
const r = rng(6006);
const Q = 'Программа экранға не шығарады?\n';
const code = (...lines: string[]) => Q + lines.join('\n');
const pyList = (xs: (number | string)[]) => `[${xs.map((x) => (typeof x === 'string' ? `'${x}'` : x)).join(', ')}]`;
const pyFloat = (x: number) => (Number.isInteger(x) ? `${x}.0` : String(x));
const ints = (ans: number, extra: number[] = []) => nearInts(ans, extra);

// Arithmetic operators
for (let i = 0; i < 60; i++) {
  const a = r.int(7, 99), c = r.int(2, 9);
  const k = i % 3;
  if (k === 0) b.pick(code(`a = ${a}`, `b = ${c}`, 'print(a // b)'), String(Math.floor(a / c)), ints(Math.floor(a / c), [a % c]), `// — бүтін бөлу: ${a} // ${c} = ${Math.floor(a / c)}.`, 'easy');
  if (k === 1) b.pick(code(`a = ${a}`, `b = ${c}`, 'print(a % b)'), String(a % c), ints(a % c, [Math.floor(a / c)]), `% — бөлудің қалдығы: ${a} = ${c}·${Math.floor(a / c)} + ${a % c}.`, 'easy');
  if (k === 2) {
    const d = [2, 4, 5, 8][i % 4];
    const q = a / d;
    b.pick(code(`print(${a} / ${d})`), pyFloat(q), [String(Math.floor(q)), pyFloat(q + 1), String(a % d)], `/ әрқашан float береді: ${a} / ${d} = ${pyFloat(q)}.`, 'easy');
  }
}
for (let i = 0; i < 50; i++) {
  const a = r.int(2, 9), c = r.int(2, 9), d = r.int(2, 5);
  const forms: [string, number, number[]][] = [
    [`${a} + ${c} * ${d}`, a + c * d, [(a + c) * d]],
    [`(${a} + ${c}) * ${d}`, (a + c) * d, [a + c * d]],
    [`${a * 10} - ${c * 3} // ${d}`, a * 10 - Math.floor((c * 3) / d), [Math.floor((a * 10 - c * 3) / d)]],
    [`${a} ** ${d % 3 + 2} % ${c + 5}`, a ** (d % 3 + 2) % (c + 5), [a ** (d % 3 + 2)]],
    [`${a * c + d} % ${c} * ${d}`, ((a * c + d) % c) * d, [(a * c + d) % (c * d)]],
  ];
  const [e, v, wr] = forms[i % 5];
  b.pick(code(`print(${e})`), String(v), ints(v, wr), `Амалдардың реті: ** → *, /, //, % (солдан оңға) → +, −. Нәтиже ${v}.`, 'medium');
}

// Assignments
for (let i = 0; i < 40; i++) {
  const x = r.int(2, 20), y = r.int(2, 20);
  if (i % 2) {
    b.pick(code(`a = ${x}`, `b = ${y}`, 'a = a + b', 'b = a - b', 'a = a - b', 'print(a, b)'), `${y} ${x}`, [`${x} ${y}`, `${x + y} ${x}`, `${y} ${x + y}`], 'Бұл үш меншіктеу a мен b мәндерін алмастырады.', 'medium');
  } else {
    const a2 = x * 2, b2 = a2 + y, a3 = b2 - x;
    b.pick(code(`a = ${x}`, `b = ${y}`, 'a = a * 2', 'b = a + b', 'a = b - a // 2', 'print(a + b)'), String(a3 + b2), ints(a3 + b2, [a2 + b2]), `a = ${a2}, b = ${b2}, a = ${b2} − ${x} = ${a3}; a + b = ${a3 + b2}.`, 'medium');
  }
}

// if / elif / else
for (let i = 0; i < 40; i++) {
  const x = r.int(1, 60);
  const out = x % 3 === 0 ? 'A' : x % 2 === 0 ? 'B' : 'C';
  b.pick(code(`x = ${x}`, 'if x % 3 == 0:', "    print('A')", 'elif x % 2 == 0:', "    print('B')", 'else:', "    print('C')"), out, ['A', 'B', 'C', 'AB'].filter((o) => o !== out),
    `${x} % 3 = ${x % 3}, ${x} % 2 = ${x % 2} ⇒ ${out}.`, 'easy');
}
for (let i = 0; i < 30; i++) {
  const a = r.int(1, 50), c = r.int(1, 50), d = r.int(1, 50);
  const m = Math.max(a, c, d);
  b.pick(code(`a, b, c = ${a}, ${c}, ${d}`, 'm = a', 'if b > m:', '    m = b', 'if c > m:', '    m = c', 'print(m)'), String(m), [a, c, d, Math.min(a, c, d), a + c + d].filter((x) => x !== m).map(String),
    'Программа үш санның ең үлкенін табады.', 'easy');
}

// for + range
for (let i = 0; i < 70; i++) {
  const a = r.int(0, 10), n = r.int(3, 12), st = r.pick([1, 1, 2, 3]);
  const end = a + n * st - (i % 2);
  const seq: number[] = [];
  for (let j = a; j < end; j += st) seq.push(j);
  const s = seq.reduce((x, y) => x + y, 0);
  const rg = st === 1 ? `range(${a}, ${end})` : `range(${a}, ${end}, ${st})`;
  b.pick(code('s = 0', `for i in ${rg}:`, '    s += i', 'print(s)'), String(s), ints(s, [s + end, s - a]), `i мәндері: ${seq.join(', ')}; қосындысы ${s}.`, 'medium');
}
for (let i = 0; i < 40; i++) {
  const a = r.int(1, 20), c = a + r.int(10, 60), k = r.int(2, 7);
  let cnt = 0;
  for (let j = a; j < c; j++) if (j % k === 0) cnt++;
  b.pick(code('c = 0', `for i in range(${a}, ${c}):`, `    if i % ${k} == 0:`, '        c += 1', 'print(c)'), String(cnt), ints(cnt, [Math.floor((c - a) / k) + 1]), `${a}-ден ${c - 1}-ге дейінгі ${k}-ге еселі сандар саны: ${cnt}.`, 'medium');
}
for (let i = 0; i < 30; i++) {
  const a = r.int(0, 20), c = a + r.int(5, 40), st = r.pick([1, 2, 3, 5]);
  const len = Math.ceil((c - a) / st);
  b.pick(code(`print(len(range(${a}, ${c}, ${st})))`), String(len), ints(len, [Math.floor((c - a) / st), c - a]), `range(${a}, ${c}, ${st}) — ${len} сан (соңғысы ${a + (len - 1) * st}, ${c} кірмейді).`, 'medium');
}
for (let i = 0; i < 25; i++) {
  const n = r.int(3, 7);
  let p = 1;
  for (let j = 1; j <= n; j++) p *= j;
  const m = r.int(1, 3);
  let p2 = 1;
  for (let j = m; j <= n; j++) p2 *= j;
  b.pick(code('p = 1', `for i in range(${m}, ${n + 1}):`, '    p *= i', 'print(p)'), String(p2), ints(p2, [p2 * (n + 1), p2 / n]), `${Array.from({ length: n - m + 1 }, (_, j) => m + j).join('·')} = ${p2}.`, 'medium');
}

// while
for (let i = 0; i < 40; i++) {
  const N = r.int(100, 99999);
  const ds = String(N).split('').reduce((x, y) => x + +y, 0);
  b.pick(code(`n = ${N}`, 's = 0', 'while n > 0:', '    s += n % 10', '    n //= 10', 'print(s)'), String(ds), ints(ds, [String(N).length]), `Программа цифрлар қосындысын табады: ${String(N).split('').join(' + ')} = ${ds}.`, 'medium');
}
for (let i = 0; i < 30; i++) {
  const N = r.int(10, 5000);
  let n = N, c = 0;
  while (n > 1) { n = Math.floor(n / 2); c++; }
  b.pick(code(`n = ${N}`, 'c = 0', 'while n > 1:', '    n //= 2', '    c += 1', 'print(c)'), String(c), ints(c, [c + 1]), `n-ді 2-ге бүтін бөлу ${c} рет қайталанады (2^${c} ≤ ${N} < 2^${c + 1}).`, 'hard');
}
for (let i = 0; i < 30; i++) {
  const N = r.int(5, 3000);
  let x = 1;
  while (x < N) x *= 2;
  b.pick(code('x = 1', `while x < ${N}:`, '    x *= 2', 'print(x)'), String(x), ints(x, [x / 2, x * 2]), `${N}-нан кіші емес 2-нің ең кіші дәрежесі: ${x}.`, 'medium');
}
for (let i = 0; i < 30; i++) {
  const N = r.int(1000, 99999);
  const rev = Number(String(N).split('').reverse().join(''));
  b.pick(code(`n = ${N}`, 'r = 0', 'while n > 0:', '    r = r * 10 + n % 10', '    n //= 10', 'print(r)'), String(rev), [String(N), String(rev + 1), String(N).split('').reverse().join('').replace(/^0+/, '') + '0'], 'Программа санды кері жазады (басындағы нөлдер жоғалады).', 'hard');
}

// Lists
const W = ['alma', 'kitap', 'python', 'astana', 'mektep', 'data', 'qala', 'bilim'];
for (let i = 0; i < 90; i++) {
  const n = r.int(5, 7);
  const a = Array.from({ length: n }, () => r.int(1, 30));
  const k = i % 9;
  const L = `a = ${pyList(a)}`;
  if (k === 0) { const j = r.int(0, n - 1); b.pick(code(L, `print(a[${j}])`), String(a[j]), [a[(j + 1) % n], a[(j + n - 1) % n], j].map(String), `Индекс 0-ден басталады: a[${j}] = ${a[j]}.`, 'easy'); }
  if (k === 1) { const j = r.int(1, n); b.pick(code(L, `print(a[-${j}])`), String(a[n - j]), [a[j - 1], a[n - j - 1] ?? a[0], -j].map(String), `a[-${j}] — соңынан ${j}-элемент: ${a[n - j]}.`, 'medium'); }
  if (k === 2) { const s = a.reduce((x, y) => x + y, 0); b.pick(code(L, 'print(sum(a))'), String(s), ints(s, [n]), `${a.join(' + ')} = ${s}.`, 'easy'); }
  if (k === 3) { const d = Math.max(...a) - Math.min(...a); b.pick(code(L, 'print(max(a) - min(a))'), String(d), ints(d, [Math.max(...a)]), `max = ${Math.max(...a)}, min = ${Math.min(...a)}.`, 'easy'); }
  if (k === 4) { const x = r.int(1, n - 2), y = x + r.int(1, 3); const sl = a.slice(x, y); b.pick(code(L, `print(a[${x}:${y}])`), pyList(sl), [pyList(a.slice(x, y + 1)), pyList(a.slice(x - 1, y)), pyList(a.slice(x + 1, y + 1))], `Кесінді ${x}-индекстен ${y}-ке дейін (${y} кірмейді).`, 'medium'); }
  if (k === 5) { const s = [...a].sort((x, y) => x - y); const j = r.int(0, n - 1); b.pick(code(L, 'a.sort()', `print(a[${j}])`), String(s[j]), [a[j], s[n - 1 - j], s[(j + 1) % n]].map(String), `Сұрыпталған тізім: ${pyList(s)}.`, 'medium'); }
  if (k === 6) { const v = r.int(1, 30); const b2 = [...a, v]; b.pick(code(L, `a.append(${v})`, 'print(len(a), a[-1])'), `${n + 1} ${v}`, [`${n} ${v}`, `${n + 1} ${a[n - 1]}`, `${n} ${a[n - 1]}`], `append соңына қосады: ұзындығы ${b2.length}, соңғысы ${v}.`, 'easy'); }
  if (k === 7) { const c = a.filter((x) => x % 2 === 0).length; b.pick(code(L, 'c = 0', 'for x in a:', '    if x % 2 == 0:', '        c += 1', 'print(c)'), String(c), ints(c, [n - c]), `Жұп элементтер: ${a.filter((x) => x % 2 === 0).join(', ') || 'жоқ'}.`, 'medium'); }
  if (k === 8) { const t = a.map((x) => x * 2).filter((x) => x > 20).length; b.pick(code(L, 'b = [x * 2 for x in a if x * 2 > 20]', 'print(len(b))'), String(t), ints(t, [n]), `2x > 20 шартын қанағаттандыратын элементтер саны: ${t}.`, 'hard'); }
}

// Strings
for (let i = 0; i < 100; i++) {
  const s = W[i % W.length] + (i % 16 >= 8 ? 'lar' : '');
  const n = s.length;
  const k = i % 10;
  const L = `s = '${s}'`;
  if (k === 0) b.pick(code(L, 'print(len(s))'), String(n), ints(n), `«${s}» сөзінде ${n} символ.`, 'easy');
  if (k === 1) { const j = r.int(0, n - 1); b.pick(code(L, `print(s[${j}])`), s[j], [s[(j + 1) % n], s[(j + n - 1) % n], s[(j + 2) % n], String(j)], `s[${j}] = '${s[j]}' (индекс 0-ден).`, 'easy'); }
  if (k === 2) b.pick(code(L, 'print(s[-1])'), s[n - 1], [s[0], s[n - 2], '-1'], 's[-1] — соңғы символ.', 'easy');
  if (k === 3) { const x = r.int(0, 2), y = x + r.int(2, 4); b.pick(code(L, `print(s[${x}:${y}])`), s.slice(x, y), [s.slice(x, y + 1), s.slice(x + 1, y + 1), s.slice(Math.max(0, x - 1), y)], `s[${x}:${y}] — ${x}-ден ${y - 1}-ге дейінгі символдар.`, 'medium'); }
  if (k === 4) b.pick(code(L, 'print(s[::-1])'), s.split('').reverse().join(''), [s, s.slice(1) + s[0], s.split('').reverse().join('').slice(1)], 's[::-1] жолды кері айналдырады.', 'easy');
  if (k === 5) b.pick(code(L, 'print(s.upper())'), s.toUpperCase(), [s, s[0].toUpperCase() + s.slice(1), s.toLowerCase() + '!'], 'upper() барлық әріпті бас әріпке айналдырады.', 'easy');
  if (k === 6) { const c = s.split('').filter((ch) => ch === 'a').length; b.pick(code(L, "print(s.count('a'))"), String(c), ints(c, [n]), `«${s}» сөзінде 'a' әрпі ${c} рет кездеседі.`, 'easy'); }
  if (k === 7) { const ch = s[r.int(0, n - 1)]; const p = s.indexOf(ch); b.pick(code(L, `print(s.find('${ch}'))`), String(p), ints(p, [p + 1, s.lastIndexOf(ch)]), `find алғашқы кездескен индексті береді: ${p}.`, 'medium'); }
  if (k === 8) b.pick(code(L, "print(s.replace('a', 'o'))"), s.replace(/a/g, 'o'), [s.replace('a', 'o') === s.replace(/a/g, 'o') ? s + 'o' : s.replace('a', 'o'), s, s.replace(/a/g, '')], "replace барлық 'a' әрпін 'o'-ға ауыстырады.", 'medium');
  if (k === 9) { const m = r.int(2, 3); b.pick(code(L, `print(len(s * ${m}))`), String(n * m), ints(n * m, [n + m, n]), `Жолды ${m}-ге көбейту оны ${m} рет қайталайды: ${n}·${m} = ${n * m}.`, 'medium'); }
}

// Booleans and types
for (let i = 0; i < 30; i++) {
  const a = r.int(1, 20), c = r.int(1, 20), d = r.int(1, 20);
  const forms: [string, boolean][] = [[`${a} > ${c} and ${c} > ${d}`, a > c && c > d], [`${a} > ${c} or ${c} > ${d}`, a > c || c > d], [`not ${a} > ${c}`, !(a > c)], [`${a} % 2 == 0 and ${c} % 2 == 1`, a % 2 === 0 && c % 2 === 1], [`${a} != ${c} or ${a} == ${d}`, a !== c || a === d]];
  const [e, v] = forms[i % 5];
  b.pick(code(`print(${e})`), v ? 'True' : 'False', [v ? 'False' : 'True', 'None', 'Қате шығады'], `Өрнек мәні ${v ? 'True' : 'False'}.`, 'easy');
}
items(b, [
  [code("print('7' + '3')"), '73', ['10', '7 3', 'Қате шығады'], 'Жолдар қосылғанда біріктіріледі (конкатенация).', 'easy'],
  [code("print(int('7') + 3)"), '10', ['73', '7', 'Қате шығады'], 'int() жолды бүтін санға айналдырады.', 'easy'],
  [code("print('5' * 3)"), '555', ['15', '5 5 5', 'Қате шығады'], 'Жолды санға көбейту — қайталау.', 'easy'],
  [code("print('2' + 3)"), 'Қате шығады', ['5', '23', '6'], 'Жол мен санды қосуға болмайды (TypeError).', 'medium'],
  [code('print(type(7 / 7))'), "<class 'float'>", ["<class 'int'>", "<class 'str'>", "<class 'bool'>"], '/ амалының нәтижесі әрқашан float.', 'medium'],
  [code('print(round(7.5) + int(3.9))'), '11', ['12', '10', '11.4'], 'round(7.5) = 8 (жұпқа дөңгелектеу), int(3.9) = 3.', 'hard'],
  [code('x = 5', 'x += 3', 'x *= 2', 'print(x)'), '16', ['13', '10', '11'], 'x = 5 + 3 = 8, кейін 8·2 = 16.', 'easy'],
  ['Python-да пайдаланушыдан мән енгізу функциясы:', 'input()', ['print()', 'read()', 'scan()'], 'input() әрқашан жол (str) қайтарады.', 'easy'],
  ['Python-да бүтін санды енгізудің дұрыс жазылуы:', 'n = int(input())', ['n = input(int)', 'n = int.input()', 'input(n)'], 'Жолды int() арқылы санға айналдырамыз.', 'easy'],
  ['while циклі қашан тоқтайды?', 'Шарт жалған (False) болғанда', ['Шарт ақиқат болғанда', 'Тек 10 қайталаудан кейін', 'Ешқашан'], 'while — алғышартты цикл (ҰТО терминдері: «Әзірше»).', 'easy'],
  ['Циклден мерзімінен бұрын шығуға арналған оператор:', 'break', ['continue', 'pass', 'return'], 'continue келесі итерацияға өтеді, break циклді тоқтатады.', 'medium'],
  ['Python-дағы бүтін санның типі:', 'int', ['float', 'str', 'bool'], 'Бөлшек сан — float, жол — str, логикалық — bool.', 'easy'],
]);
pairs(b, [['//', 'бүтін бөлу'], ['%', 'бөлудің қалдығы'], ['**', 'дәрежеге шығару'], ['==', 'теңдікті тексеру'], ['!=', 'тең еместігін тексеру']],
  (l) => `Python-дағы «${l}» амалы:`, (r2) => `Python-да ${r2} амалы қалай жазылады?`, (l, r2) => `${l} — ${r2}.`, 'easy');

export const questions = b.out;
