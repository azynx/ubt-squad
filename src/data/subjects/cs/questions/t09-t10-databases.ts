import { bank, items, nearInts, pairs, rng } from '../gen/kit';

// 09 Реляциондық деректер қоры and 10 Мәліметтер қорын жасау. Құрылымдалған сұраныстар (SQL).
const rel = bank('cs_rdb', 'cs@2026/topic/09');
const sql = bank('cs_sql', 'cs@2026/topic/10');
const r = rng(910);

type Row = { id: number; name: string; grade: number; score: number; city: string };
const NAMES = ['Aigerim', 'Arman', 'Dana', 'Erlan', 'Zhanar', 'Nurlan', 'Aruzhan', 'Timur', 'Madina', 'Bauyrzhan', 'Saule', 'Daniyar', 'Asel', 'Ali'];
const CITIES = ['Astana', 'Almaty', 'Shymkent', 'Aktobe', 'Karaganda'];
function table(n: number): Row[] {
  const names = [...NAMES].sort(() => r.next() - 0.5).slice(0, n);
  const scores = new Set<number>();
  return names.map((name, i) => {
    let s = r.int(40, 100);
    while (scores.has(s)) s = r.int(40, 100);
    scores.add(s);
    return { id: i + 1, name, grade: r.int(9, 11), score: s, city: r.pick(CITIES) };
  });
}
const show = (t: Row[]) => `Students кестесі (id, name, grade, score, city): ${t.map((x) => `(${x.id}, ${x.name}, ${x.grade}, ${x.score}, ${x.city})`).join('; ')}.`;
const showKz = (t: Row[]) => `«Оқушылар» кестесі (№, Аты, Сынып, Балл, Қала): ${t.map((x) => `(${x.id}, ${x.name}, ${x.grade}, ${x.score}, ${x.city})`).join('; ')}.`;

for (let i = 0; i < 300; i++) {
  const t = table(r.int(6, 8));
  const k = r.pick([50, 60, 70, 75, 80, 90]);
  const g = r.int(9, 11);
  const c = r.pick(CITIES);
  const kind = i % 10;
  const cnt = (p: (x: Row) => boolean) => t.filter(p).length;
  if (kind === 0) { const v = cnt((x) => x.score > k); sql.pick(`${show(t)}\nSELECT COUNT(*) FROM Students WHERE score > ${k}; сұранысының нәтижесі:`, String(v), nearInts(v, [cnt((x) => x.score >= k), t.length - v]), `score > ${k} шартына ${v} жазба сәйкес келеді.`, 'medium'); }
  if (kind === 1) { const v = cnt((x) => x.grade === g && x.score >= k); sql.pick(`${show(t)}\nSELECT COUNT(*) FROM Students WHERE grade = ${g} AND score >= ${k}; нәтижесі:`, String(v), nearInts(v, [cnt((x) => x.grade === g || x.score >= k)]), 'AND — екі шарт та орындалуы керек.', 'medium'); }
  if (kind === 2) { const v = cnt((x) => x.city === c || x.score < k); sql.pick(`${show(t)}\nSELECT COUNT(*) FROM Students WHERE city = '${c}' OR score < ${k}; нәтижесі:`, String(v), nearInts(v, [cnt((x) => x.city === c && x.score < k)]), 'OR — шарттардың кемінде біреуі орындалса жеткілікті.', 'hard'); }
  if (kind === 3) { const top = [...t].sort((a, b2) => b2.score - a.score)[0]; const low = [...t].sort((a, b2) => a.score - b2.score)[0]; sql.pick(`${show(t)}\nSELECT name FROM Students ORDER BY score DESC LIMIT 1; нәтижесі:`, top.name, [low.name, t[0].name, t[t.length - 1].name, t[1].name], 'DESC — кему ретімен, LIMIT 1 — бірінші жазба (ең жоғары балл).', 'medium'); }
  if (kind === 4) { const v = t.filter((x) => x.grade === g).reduce((s, x) => s + x.score, 0); if (v) sql.pick(`${show(t)}\nSELECT SUM(score) FROM Students WHERE grade = ${g}; нәтижесі:`, String(v), nearInts(v, [t.reduce((s, x) => s + x.score, 0)]).map(String).slice(0, 4).concat(String(v + 10)), `${g}-сынып баллдарының қосындысы: ${v}.`, 'hard'); }
  if (kind === 5) { const v = Math.max(...t.filter((x) => x.city !== c).map((x) => x.score)); if (Number.isFinite(v)) sql.pick(`${show(t)}\nSELECT MAX(score) FROM Students WHERE city <> '${c}'; нәтижесі:`, String(v), [Math.max(...t.map((x) => x.score)), Math.min(...t.map((x) => x.score)), v - 1].map(String), `${c} қаласынан басқа оқушылардың ең жоғары баллы: ${v}.`, 'hard'); }
  if (kind === 6) { const v = new Set(t.map((x) => x.city)).size; sql.pick(`${show(t)}\nSELECT COUNT(DISTINCT city) FROM Students; нәтижесі:`, String(v), nearInts(v, [t.length]), 'DISTINCT қайталанатын мәндерді бір рет санайды.', 'hard'); }
  if (kind === 7) { const L = r.pick(['A', 'D', 'M', 'S', 'B', 'N']); const v = cnt((x) => x.name.startsWith(L)); sql.pick(`${show(t)}\nSELECT COUNT(*) FROM Students WHERE name LIKE '${L}%'; нәтижесі:`, String(v), nearInts(v, [cnt((x) => x.name.includes(L.toLowerCase()))]), `'${L}%' — ${L} әрпінен басталатын атаулар.`, 'medium'); }
  if (kind === 8) { const lo = r.pick([50, 60, 70]), hi = lo + r.pick([10, 20, 25]); const v = cnt((x) => x.score >= lo && x.score <= hi); sql.pick(`${show(t)}\nSELECT COUNT(*) FROM Students WHERE score BETWEEN ${lo} AND ${hi}; нәтижесі:`, String(v), nearInts(v, [cnt((x) => x.score > lo && x.score < hi) === v ? v + 3 : cnt((x) => x.score > lo && x.score < hi)]), 'BETWEEN шекараларды қоса алады.', 'hard'); }
  if (kind === 9) { const sel = t.filter((x) => x.score >= k).map((x) => x.name); if (sel.length >= 1 && sel.length < t.length) sql.pick(`${show(t)}\nSELECT name FROM Students WHERE score >= ${k}; сұранысы неше жол қайтарады?`, String(sel.length), nearInts(sel.length, [t.length]), `Шартқа сәйкес: ${sel.join(', ')}.`, 'easy'); }
}

for (let i = 0; i < 200; i++) {
  const t = table(r.int(6, 8));
  const k = r.pick([55, 65, 70, 80, 85]);
  const c = r.pick(CITIES);
  const kind = i % 5;
  const cnt = (p: (x: Row) => boolean) => t.filter(p).length;
  if (kind === 0) { const v = cnt((x) => x.score > k && x.city === c); rel.pick(`${showKz(t)} «Балл > ${k} ЖӘНЕ Қала = ${c}» шартын неше жазба қанағаттандырады?`, String(v), nearInts(v, [cnt((x) => x.score > k || x.city === c)]), 'ЖӘНЕ — екі шарт бірге орындалуы керек.', 'medium'); }
  if (kind === 1) { const v = cnt((x) => x.score > k || x.grade === 11); rel.pick(`${showKz(t)} «Балл > ${k} НЕМЕСЕ Сынып = 11» шартын неше жазба қанағаттандырады?`, String(v), nearInts(v, [cnt((x) => x.score > k && x.grade === 11)]), 'НЕМЕСЕ — шарттың біреуі орындалса жеткілікті.', 'medium'); }
  if (kind === 2) { const s2 = [...t].sort((a, b2) => b2.score - a.score); const pos = r.int(1, 3); rel.pick(`${showKz(t)} Кестені «Балл» өрісі бойынша кему ретімен сұрыптағанда ${pos}-орында кім тұрады?`, s2[pos - 1].name, [s2[s2.length - pos].name, t[pos - 1].name, s2[pos].name, s2[(pos + 2) % s2.length].name], `Сұрыпталған реті: ${s2.map((x) => x.name).join(', ')}.`, 'medium'); }
  if (kind === 3) { const s2 = [...t].sort((a, b2) => a.name.localeCompare(b2.name)); rel.pick(`${showKz(t)} Кестені «Аты» өрісі бойынша алфавит ретімен (A→Z) сұрыптағанда бірінші жазба кімдікі?`, s2[0].name, [s2[s2.length - 1].name, t[0].name, s2[1].name], `Алфавит реті: ${s2.map((x) => x.name).join(', ')}.`, 'easy'); }
  if (kind === 4) rel.pick(`${showKz(t)} Кестеде неше жазба және неше өріс бар?`, `${t.length} жазба, 5 өріс`, [`5 жазба, ${t.length} өріс`, `${t.length * 5} жазба, 5 өріс`, `${t.length} жазба, ${t.length} өріс`], 'Жазба — кесте жолы, өріс — кесте бағаны.', 'easy');
}

pairs(rel, [['Өріс', 'белгілі қасиеті бар кестенің бағаны'], ['Жазба', 'деректер қоры өрістерінің мәндерін қамтитын кесте қатары'], ['ДҚБЖ', 'деректер қорын құруға, жаңартуға және оған қол жеткізуге арналған программа'], ['Реляциялық деректер қоры', 'қатынастармен байланысқан кестелерден тұратын деректер қоры'], ['Иерархиялық деректер қоры', 'бір элементі негізгі, қалғандары бағыныңқы болатын ағаш тәрізді қор'], ['Кілттік өріс (бастапқы кілт)', 'әр жазбаны бірегей анықтайтын өріс']],
  (l) => `${l} — бұл:`, (rr) => `«${rr}» қалай аталады?`, (l, rr) => `ҰТО «Информатика терминдері»: ${l} — ${rr}.`, 'easy');
pairs(rel, [['Кесте', 'деректерді сақтайтын негізгі объект'], ['Сұраныс', 'деректер қорынан белгілі бір ақпаратты алу талабы'], ['Форма', 'деректерді енгізуге және түзетуге арналған ыңғайлы интерфейс'], ['Есеп', 'деректерді экранға не баспаға шығаратын форматталған түрі']],
  (l) => `ДҚБЖ-дағы «${l}» объектісі:`, (rr) => `«${rr}» — қай объект?`, (l, rr) => `${l} — ${rr}.`, 'easy');
pairs(rel, [['«Бір-бірге» (1:1)', 'бір елдің бір ғана астанасы бар'], ['«Бір-көпке» (1:M)', 'бір сыныпта көп оқушы оқиды'], ['«Көп-көпке» (M:M)', 'көп оқушы көп үйірмеге қатысады']],
  (l) => `${l} байланысына мысал:`, (rr) => `«${rr}» — кестелер арасындағы қандай байланыс?`, (l, rr) => `${l}: ${rr}.`, 'medium');
items(rel, [
  ['Кілттік өрістің мәндері:', 'Қайталанбауы керек', ['Міндетті түрде қайталануы керек', 'Тек мәтін болуы керек', 'Бос болуы керек'], 'Бастапқы кілт әр жазбаны бірегей анықтайды.', 'easy'],
  ['Деректер қорын басқару жүйесіне мысал:', 'MS Access', ['MS Paint', 'Блокнот', 'Windows Media Player'], 'Сондай-ақ MySQL, SQLite, PostgreSQL.', 'easy'],
  ['Сыртқы кілт (foreign key) дегеніміз:', 'Басқа кестенің бастапқы кілтіне сілтейтін өріс', ['Кестедегі бірінші өріс', 'Құпия сөз', 'Деректер қорының аты'], 'Сыртқы кілт кестелерді байланыстырады.', 'medium'],
  ['Деректер типі «Логикалық» болатын өріс қандай мән қабылдайды?', 'Иә/Жоқ (True/False)', ['Кез келген мәтін', 'Күн мен уақыт', 'Бүтін сан'], 'Мысалы, «Төлем жасалды ма?» өрісі.', 'easy'],
]);

pairs(sql, [['SELECT', 'деректерді таңдау'], ['WHERE', 'жазбаларды сүзгілеу шарты'], ['ORDER BY', 'нәтижені сұрыптау'], ['GROUP BY', 'жазбаларды топтастыру'], ['INSERT INTO', 'жаңа жазба қосу'], ['UPDATE', 'жазбаны өзгерту'], ['DELETE', 'жазбаны жою'], ['CREATE TABLE', 'жаңа кесте құру'], ['DISTINCT', 'қайталанатын мәндерді алып тастау'], ['COUNT', 'жазбалар санын есептеу']],
  (l) => `SQL тіліндегі ${l} операторы (кілт сөзі) не үшін қолданылады?`, (rr) => `SQL тілінде «${rr}» үшін қай кілт сөз қолданылады?`, (l, rr) => `${l} — ${rr}.`, 'easy');
items(sql, [
  ["SQL-да LIKE '%an' шарты нені білдіреді?", '«an» әріптерімен аяқталатын мәндер', ['«an»-нан басталатын мәндер', 'Тек «an» сөзі', '«a» немесе «n» бар мәндер'], '% — кез келген символдар тізбегі.', 'medium'],
  ["SQL-да LIKE 'A_' шарты нені білдіреді?", 'A-дан басталатын дәл 2 символдық мәндер', ['A-дан басталатын кез келген мән', 'A-мен аяқталатын мәндер', 'Тек «A_» мәні'], '_ — дәл бір символ.', 'hard'],
  ['ORDER BY score DESC нені білдіреді?', 'score бойынша кему ретімен сұрыптау', ['score бойынша өсу ретімен', 'score өрісін жою', 'score бойынша топтастыру'], 'ASC — өсу (әдепкі), DESC — кему.', 'easy'],
  ['Кестедегі барлық өрістерді таңдау:', 'SELECT * FROM Students;', ['SELECT ALL Students;', 'GET * Students;', 'SELECT Students.*;;'], '* — барлық өрістер.', 'easy'],
  ['Жаңа жазба қосатын дұрыс сұраныс:', "INSERT INTO Students (name, score) VALUES ('Ali', 90);", ["ADD Students ('Ali', 90);", "UPDATE Students ADD ('Ali', 90);", "INSERT Students = ('Ali', 90);"], 'INSERT INTO кесте (өрістер) VALUES (мәндер).', 'medium'],
  ['Барлық оқушылардың баллын 5-ке арттыратын сұраныс:', 'UPDATE Students SET score = score + 5;', ['UPDATE score + 5 FROM Students;', 'SET Students score = 5;', 'ALTER Students score + 5;'], 'UPDATE … SET өріс = өрнек.', 'medium'],
  ['SQL дегеніміз:', 'Құрылымдалған сұраныстар тілі', ['Программалау ортасы', 'Мәтіндік редактор', 'Операциялық жүйе'], 'Structured Query Language.', 'easy'],
]);
for (const n of [2, 3, 4, 5]) sql.pick(`SELECT name, score FROM Students; сұранысы нәтижесінде неше баған (өріс) шығады?${n === 2 ? '' : ` (кестеде ${n + 3} өріс бар)`}`, '2', ['1', String(n + 3), 'Барлық өріс'], 'SELECT кейін тізілген өрістер ғана шығады.', 'easy');

export const questions = [...rel.out, ...sql.out];
