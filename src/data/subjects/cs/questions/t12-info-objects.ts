import { bank, fmt as f, items, nearInts, pairs, rng } from '../gen/kit';

// 12 Ақпараттық объектілерді құру және түрлендіру: электрондық кестелер, графика, мәтін.
const b = bank('cs_obj', 'cs@2026/topic/12');
const r = rng(1212);
const COLS = 'ABCD';
const cellName = (c: number, row: number) => `${COLS[c]}${row + 1}`;

for (let i = 0; i < 260; i++) {
  const g = Array.from({ length: 4 }, () => Array.from({ length: 3 }, () => r.int(1, 20))); // g[row][col], A1:C4
  const v = (name: string) => g[+name.slice(1) - 1][COLS.indexOf(name[0])];
  const range = (a: string, z: string) => { const out: number[] = []; for (let rr = +a.slice(1) - 1; rr <= +z.slice(1) - 1; rr++) for (let c = COLS.indexOf(a[0]); c <= COLS.indexOf(z[0]); c++) out.push(g[rr][c]); return out; };
  const shown = g.map((row, rr) => row.map((x, c) => `${cellName(c, rr)} = ${x}`).join(', ')).join('; ');
  const pre = `Электрондық кестеде: ${shown}.\n`;
  const sum = (xs: number[]) => xs.reduce((a, c) => a + c, 0);
  const kind = i % 10;
  if (kind === 0) { const x = sum(range('A1', 'B2')); b.pick(`${pre}=SUM(A1:B2) формуласының мәні:`, String(x), nearInts(x, [v('A1') + v('B2'), sum(range('A1', 'B1'))]), `A1:B2 — A1, B1, A2, B2 ұяшықтары: қосындысы ${x}.`, 'medium'); }
  if (kind === 1) { const x = v('A1') + v('C4'); b.pick(`${pre}=SUM(A1;C4) формуласының мәні:`, String(x), nearInts(x, [sum(range('A1', 'C4'))]), 'Нүктелі үтір бөлек ұяшықтарды береді: тек A1 мен C4 қосылады.', 'hard'); }
  if (kind === 2) { const x = Math.max(...range('B1', 'B4')); b.pick(`${pre}=MAX(B1:B4) формуласының мәні:`, String(x), [Math.min(...range('B1', 'B4')), Math.max(...range('A1', 'C4')), sum(range('B1', 'B4'))].filter((y) => y !== x).map(String).concat(String(x + 1)), `B бағанының ең үлкен мәні — ${x}.`, 'easy'); }
  if (kind === 3) { const x = Math.min(...range('A2', 'C3')); b.pick(`${pre}=MIN(A2:C3) формуласының мәні:`, String(x), [Math.max(...range('A2', 'C3')), Math.min(...range('A1', 'C4')), x + 1].filter((y) => y !== x).map(String).concat(String(x + 2)), `A2:C3 аралығының ең кіші мәні — ${x}.`, 'medium'); }
  if (kind === 4) { const x = sum(range('A1', 'A4')) / 4; b.pick(`${pre}=AVERAGE(A1:A4) формуласының мәні:`, f(x), [f(sum(range('A1', 'A4'))), f(x + 1), f(sum(range('A1', 'A4')) / 3)], `(${range('A1', 'A4').join(' + ')}) / 4 = ${f(x)}.`, 'medium'); }
  if (kind === 5) { const x = range('A1', 'C4').filter((y) => y > 10).length; b.pick(`${pre}=COUNTIF(A1:C4;">10") формуласының мәні:`, String(x), nearInts(x, [range('A1', 'C4').filter((y) => y >= 10).length, 12 - x]), `10-нан үлкен мәндер саны: ${x}.`, 'hard'); }
  if (kind === 6) { const a = v('A1'), c = v('B1'); const x = a > c ? a - c : c - a + 100; b.pick(`${pre}=IF(A1>B1;A1-B1;B1-A1+100) формуласының мәні:`, String(x), nearInts(x, [a - c, c - a, a + c]).filter((y) => +y >= 0), `A1 = ${a}, B1 = ${c}: шарт ${a > c ? 'ақиқат' : 'жалған'} ⇒ ${x}.`, 'medium'); }
  if (kind === 7) { const x = v('A1') * v('B2') - v('C3'); b.pick(`${pre}=A1*B2-C3 формуласының мәні:`, String(x), [v('A1') * (v('B2') - v('C3')), x + v('C3') * 2, v('A1') + v('B2') - v('C3')].filter((y) => y !== x).map(String).concat(String(x + 1)), `${v('A1')}·${v('B2')} − ${v('C3')} = ${x}.`, 'easy'); }
  if (kind === 8) { const x = sum(range('B2', 'C4')); b.pick(`${pre}=SUM(B2:C4) формуласының мәні:`, String(x), nearInts(x, [v('B2') + v('C4'), sum(range('B1', 'C4'))]), `B2:C4 — 6 ұяшық, қосындысы ${x}.`, 'medium'); }
  if (kind === 9) { const x = (v('A1') + v('A2')) * v('C1'); b.pick(`${pre}=(A1+A2)*C1 формуласының мәні:`, String(x), [v('A1') + v('A2') * v('C1'), x + 1, v('A1') * v('A2') * v('C1')].filter((y) => y !== x).map(String).concat(String(x - 1)), `(${v('A1')} + ${v('A2')})·${v('C1')} = ${x}.`, 'easy'); }
}

// Copying formulas: relative refs shift, $ parts stay
type Ref = { c: number; r: number; ac: boolean; ar: boolean };
const refStr = (x: Ref) => `${x.ac ? '$' : ''}${'ABCDEFGH'[x.c]}${x.ar ? '$' : ''}${x.r + 1}`;
const move = (x: Ref, dc: number, dr: number): Ref => ({ ...x, c: x.ac ? x.c : x.c + dc, r: x.ar ? x.r : x.r + dr });
for (let i = 0; i < 160; i++) {
  const refs: Ref[] = [0, 1].map(() => ({ c: r.int(0, 2), r: r.int(0, 3), ac: r.next() < 0.35, ar: r.next() < 0.35 }));
  const op = r.pick(['+', '*', '-']);
  const from = { c: r.int(3, 4), r: r.int(0, 3) };
  const to = { c: from.c + r.int(0, 2), r: from.r + r.int(0, 4) };
  if (to.c === from.c && to.r === from.r) continue;
  const dc = to.c - from.c, dr = to.r - from.r;
  const F = (rs: Ref[]) => `=${refStr(rs[0])}${op}${refStr(rs[1])}`;
  const right = F(refs.map((x) => move(x, dc, dr)));
  const allMoved = F(refs.map((x) => ({ ...x, c: x.c + dc, r: x.r + dr })));
  const swapped = F(refs.map((x) => move(x, dr, dc)));
  const noMove = F(refs);
  const fromName = `${'ABCDEFGH'[from.c]}${from.r + 1}`, toName = `${'ABCDEFGH'[to.c]}${to.r + 1}`;
  b.pick(`${fromName} ұяшығында ${noMove} формуласы бар. Оны ${toName} ұяшығына көшіргенде формула қалай өзгереді?`, right, [allMoved, swapped, noMove, F(refs.map((x) => move(x, dc + 1, dr)))],
    `Ығысу: ${dc} баған, ${dr} жол. $ белгісі бар бөлік өзгермейді (абсолютті сілтеме), қалғаны ығысады (салыстырмалы сілтеме).`, refs.some((x) => x.ac || x.ar) ? 'hard' : 'medium');
}

for (let i = 0; i < 40; i++) {
  const c1 = r.int(0, 5), c2 = c1 + r.int(0, 4), r1 = r.int(1, 9), r2 = r1 + r.int(0, 9);
  const L = 'ABCDEFGHIJ';
  const n = (c2 - c1 + 1) * (r2 - r1 + 1);
  if (n < 2) continue;
  b.pick(`${L[c1]}${r1}:${L[c2]}${r2} аралығында неше ұяшық бар?`, String(n), nearInts(n, [(c2 - c1) * (r2 - r1), c2 - c1 + 1 + r2 - r1 + 1]), `${c2 - c1 + 1} баған × ${r2 - r1 + 1} жол = ${n}.`, 'medium');
}

pairs(b, [['Абсолютті сілтеме', 'көшіргенде адресі өзгермейтін сілтеме, мысалы $A$1'], ['Салыстырмалы сілтеме', 'көшіргенде адресі автоматты өзгеретін сілтеме, мысалы A1'], ['Аралас сілтеме', 'жолы не бағаны ғана бекітілген сілтеме, мысалы $A1'], ['Электрондық кесте', 'кесте түріндегі деректерді өңдейтін интерактивті жүйе']],
  (l) => `${l} — бұл:`, (rr) => `«${rr}» қалай аталады?`, (l, rr) => `ҰТО «Информатика терминдері»: ${l} — ${rr}.`, 'easy');
pairs(b, [['SUM', 'қосынды'], ['AVERAGE', 'арифметикалық орта'], ['MAX', 'ең үлкен мән'], ['MIN', 'ең кіші мән'], ['COUNT', 'сандары бар ұяшықтар саны'], ['IF', 'шартқа байланысты мән таңдау']],
  (l) => `Электрондық кестедегі ${l} функциясы нені есептейді?`, (rr) => `«${rr}» қай функциямен есептеледі?`, (l, rr) => `${l} — ${rr}.`, 'easy');
pairs(b, [['FF0000', 'қызыл'], ['00FF00', 'жасыл'], ['0000FF', 'көк'], ['FFFF00', 'сары'], ['FFFFFF', 'ақ'], ['000000', 'қара'], ['00FFFF', 'көгілдір (cyan)'], ['FF00FF', 'қызғылт-күлгін (magenta)']],
  (l) => `RGB моделінде #${l} кодына сәйкес түс:`, (rr) => `${rr[0].toUpperCase() + rr.slice(1)} түстің RGB коды:`, (l, rr) => `#${l}: R, G, B құраушыларына қараймыз ⇒ ${rr}.`, 'medium');
pairs(b, [['Растрлық графика', 'кескін пиксельдерден тұрады, үлкейткенде сапасы нашарлайды'], ['Векторлық графика', 'кескін геометриялық объектілерден тұрады, масштабтағанда сапасы сақталады'], ['RGB', 'экранға арналған қызыл-жасыл-көк түс моделі'], ['CMYK', 'баспаға арналған түс моделі']],
  (l) => `${l}:`, (rr) => `«${rr}» — бұл:`, (l, rr) => `${l} — ${rr}.`, 'easy');
items(b, [
  ['Электрондық кестеде формула қандай таңбамен басталады?', '=', ['+', '#', '$'], 'Формула әрқашан «=» белгісінен басталады.', 'easy'],
  ['Электрондық кестедегі ұяшық адресі неден тұрады?', 'Баған атауы мен жол нөмірінен', ['Жол нөмірі мен парақ атынан', 'Тек баған әрпінен', 'Файл атынан'], 'Мысалы, B3 — B бағаны, 3-жол.', 'easy'],
  ['Мәтіндік құжатты форматтауға жатпайтыны:', 'Сөздің қатесін түзету', ['Қаріп өлшемін өзгерту', 'Абзацты ортаға туралау', 'Мәтінді қалың ету'], 'Қатені түзету — редакциялау, форматтау емес.', 'medium'],
  ['Векторлық графикалық редакторға мысал:', 'Inkscape', ['MS Paint', 'Блокнот', 'Калькулятор'], 'Paint — растрлық редактор.', 'medium'],
  ['Шекара (ҰТО терминдері) — бұл:', 'Кестенің жиектеме сызығын өзгертетін қалыңдық, түс', ['Парақтың өлшемі', 'Ұяшықтағы формула', 'Файлдың кеңейтілімі'], 'Кестенің шекарасы — жиектеме сызығы.', 'easy'],
  ['Диаграмма құру үшін ең алдымен не істеу керек?', 'Деректер аралығын белгілеу', ['Файлды жабу', 'Формуланы өшіру', 'Бағанды жасыру'], 'Диаграмма белгіленген деректер бойынша салынады.', 'easy'],
]);

export const questions = b.out;
