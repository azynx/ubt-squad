import { createBank, factPairs, fmt, sample } from '../lib/bank';

// Topic 10: laws of heredity and variation, selection, evolution (Биология 9, 10, 11).
// Crosses are enumerated in code, so every ratio and probability is computed, not typed.
const T = 'biology@2026/topic/10';
const b = createBank('biology_t10');
const pct = (x: number) => `${fmt(x * 100, 2)}%`;
const gcd = (a: number, c: number): number => (c ? gcd(c, a % c) : a);
const ratio = (xs: number[]) => { const nz = xs.filter((x) => x > 0); const g = nz.reduce(gcd); return nz.map((x) => x / g).join(' : '); };
const sortAl = (s: string[]) => s.sort((x, y) => (x.toUpperCase() === y.toUpperCase() ? (x === x.toUpperCase() ? -1 : 1) : x.localeCompare(y))).join('');

/** Offspring genotype counts for any number of independent loci, genotype like "AaBb". */
function cross(p1: string, p2: string): Map<string, number> {
  const loci = p1.length / 2;
  const gametes = (g: string): string[] => {
    let out = [''];
    for (let i = 0; i < loci; i++) out = out.flatMap((pre) => [pre + g[2 * i], pre + g[2 * i + 1]]);
    return out;
  };
  const res = new Map<string, number>();
  for (const a of gametes(p1)) for (const c of gametes(p2)) {
    let geno = '';
    for (let i = 0; i < loci; i++) geno += sortAl([a[i], c[i]]);
    res.set(geno, (res.get(geno) ?? 0) + 1);
  }
  return res;
}
const total = (m: Map<string, number>) => [...m.values()].reduce((s, x) => s + x, 0);
// Texts are compared case-insensitively by the checker, so genotypes also get words.
const zyg = (x: string) => (x[0] !== x[1] ? 'гетерозигота' : x[0] === x[0].toUpperCase() ? 'доминантты гомозигота' : 'рецессивті гомозигота');
const desc = (g: string) => g.length === 2 ? `${g} (${zyg(g)})` : `${g} (${[...Array(g.length / 2).keys()].map((i) => `${g[2 * i].toUpperCase()}: ${zyg(g.slice(2 * i, 2 * i + 2))}`).join('; ')})`;
const domAt = (g: string, i: number) => g[2 * i] === g[2 * i].toUpperCase();

// ---------- monohybrid, complete dominance (dominance is stated in every item)
const TRAITS: [string, string, string][] = [
  ['Бұршақ тұқымының', 'сары', 'жасыл'], ['Бұршақ сабағының', 'биік', 'аласа'], ['Томат жемісінің', 'қызыл', 'сары'], ['Адам көзінің', 'қоңыр', 'көк'],
  ['Дрозофила денесінің', 'сұр', 'қара'], ['Теңіз шошқасы жүнінің', 'қара', 'ақ'], ['Сиырдың', 'мүйізсіз', 'мүйізді'], ['Асқабақ жемісінің', 'ақ', 'сары'],
];
const MONO = ['AA', 'Aa', 'aa'];
for (const [trait, d, r] of TRAITS) {
  const intro = `${trait} ${d} белгісі (A) ${r} белгісінен (a) басым.`;
  for (let i = 0; i < 3; i++) for (let j = i; j < 3; j++) {
    const p1 = MONO[i], p2 = MONO[j];
    const m = cross(p1, p2), n = total(m);
    const dom = [...m].filter(([g]) => domAt(g, 0)).reduce((s, [, c]) => s + c, 0);
    const ph = dom === n ? `барлығы ${d}` : dom === 0 ? `барлығы ${r}` : `${ratio([dom, n - dom])} (${d} : ${r})`;
    const geno = ['AA', 'Aa', 'aa'].map((g) => m.get(g) ?? 0);
    const GW = ['AA', 'Aa', 'aa'].map(zyg);
    const gr = ratio(geno) + ' (' + GW.filter((_, k) => geno[k]).join(' : ') + ')';
    const phOpts = [`барлығы ${d}`, `барлығы ${r}`, `3 : 1 (${d} : ${r})`, `1 : 1 (${d} : ${r})`, `1 : 3 (${d} : ${r})`, `1 : 2 : 1`];
    b.add(T, `${intro} ${desc(p1)} × ${desc(p2)} будандастырғанда ұрпақтағы фенотип бойынша ажырау:`, ph, phOpts.filter((x) => x !== ph), `Гаметалар: ${p1} → ${[...new Set(p1)].join(', ')}; ${p2} → ${[...new Set(p2)].join(', ')}. Ұрпақ: ${gr}.`, 'medium');
    b.add(T, `${intro} ${desc(p1)} × ${desc(p2)} будандастырғанда ұрпақтағы генотип бойынша ажырау:`, gr, [`1 (${GW[0]})`, `1 (${GW[1]})`, `1 (${GW[2]})`, `1 : 1 (${GW[0]} : ${GW[1]})`, `1 : 1 (${GW[1]} : ${GW[2]})`, `1 : 2 : 1 (${GW.join(' : ')})`, `3 : 1 (${GW[0]} : ${GW[2]})`].filter((x) => x !== gr), `Пеннет торы: ${gr}.`, 'medium');
    b.add(T, `${intro} ${desc(p1)} × ${desc(p2)} будандастырғанда ${d} белгілі ұрпақтың үлесі:`, pct(dom / n), ['0%', '25%', '50%', '75%', '100%'].filter((x) => x !== pct(dom / n)), `${d} белгі AA және Aa генотипінде: ${dom}/${n}.`, 'easy');
    b.add(T, `${intro} ${desc(p1)} × ${desc(p2)} будандастырғанда ${r} белгілі ұрпақтың пайда болу ықтималдығы:`, pct((n - dom) / n), ['0%', '25%', '50%', '75%', '100%'].filter((x) => x !== pct((n - dom) / n)), `${r} белгі тек aa генотипінде: ${n - dom}/${n}.`, 'easy');
    if (p1 !== p2 || p1 === 'Aa') b.add(T, `${intro} ${desc(p1)} × ${desc(p2)} будандастырғанда гетерозиготалы ұрпақтың үлесі:`, pct((m.get('Aa') ?? 0) / n), ['0%', '25%', '50%', '75%', '100%'].filter((x) => x !== pct((m.get('Aa') ?? 0) / n)), `Aa: ${m.get('Aa') ?? 0}/${n}.`, 'medium');
  }
  b.add(T, `${intro} ${d} белгілі даракты талдаушы будандастырғанда ұрпақтың 50%-ы ${r} болды. Даракта генотипі:`, 'Aa', ['AA', 'aa', 'AaBb'], 'Талдаушы будандастыру (× aa) 1 : 1 берсе, дарак гетерозиготалы.', 'medium');
  b.add(T, `${intro} ${d} белгілі даракты талдаушы будандастырғанда барлық ұрпақ ${d} болды. Даракта генотипі:`, 'AA', ['Aa', 'aa', 'AaBb'], 'Барлық ұрпақ біркелкі — дарак гомозиготалы доминантты.', 'medium');
}
// ---------- incomplete dominance: night beauty (түнгі сұлу) RR red, Rr pink, rr white
const ID = ['RR', 'Rr', 'rr'];
const COL: Record<string, string> = { RR: 'қызыл', Rr: 'қызғылт', rr: 'ақ' };
for (let i = 0; i < 3; i++) for (let j = i; j < 3; j++) {
  const m = cross(ID[i].replace(/R/g, 'A').replace(/r/g, 'a'), ID[j].replace(/R/g, 'A').replace(/r/g, 'a'));
  const n = total(m);
  const counts = ['AA', 'Aa', 'aa'].map((g) => m.get(g) ?? 0);
  const ph = ratio(counts) + ' (' + ['қызыл', 'қызғылт', 'ақ'].filter((_, k) => counts[k]).join(' : ') + ')';
  b.add(T, `Түнгі сұлуда гүл түсі толық емес басымдылықпен тұқым қуалайды (RR — қызыл, Rr — қызғылт, rr — ақ). ${COL[ID[i]]} (${ID[i]}) × ${COL[ID[j]]} (${ID[j]}) ұрпақтағы фенотиптік ажырау:`, ph,
    ['1 (қызыл)', '1 (қызғылт)', '1 (ақ)', '1 : 1 (қызыл : қызғылт)', '1 : 1 (қызғылт : ақ)', '1 : 2 : 1 (қызыл : қызғылт : ақ)', '3 : 1 (қызыл : ақ)'].filter((x) => x !== ph), 'Толық емес басымдылықта фенотип бойынша ажырау генотип бойынша ажыраумен сәйкес.', 'medium');
  b.add(T, `Түнгі сұлуда RR — қызыл, Rr — қызғылт, rr — ақ гүл. ${ID[i]} × ${ID[j]} ұрпағында қызғылт гүлдердің үлесі:`, pct(counts[1] / n), ['0%', '25%', '50%', '75%', '100%'].filter((x) => x !== pct(counts[1] / n)), `Rr: ${counts[1]}/${n}.`, 'easy');
}
// ---------- dihybrid (independent assortment)
const DI = ['AABB', 'AABb', 'AAbb', 'AaBB', 'AaBb', 'Aabb', 'aaBB', 'aaBb', 'aabb'];
const DTR: [string, string, string, string, string][] = [['Бұршақта', 'сары', 'жасыл', 'биік', 'аласа'], ['Томатта', 'қызыл жеміс', 'сары жеміс', 'биік сабақ', 'аласа сабақ'], ['Теңіз шошқасында', 'қара жүн', 'ақ жүн', 'ұйпа жүн', 'тегіс жүн']];
for (const [org, A, a, B, bb] of DTR) {
  const intro = `${org}: A — ${A}, a — ${a}; B — ${B}, b — ${bb} (A мен B басым, гендер әртүрлі хромосомада).`;
  for (let i = 0; i < DI.length; i++) for (let j = i; j < DI.length; j++) {
    const p1 = DI[i], p2 = DI[j];
    const m = cross(p1, p2), n = total(m);
    const cls = [[true, true], [true, false], [false, true], [false, false]].map(([x, y]) => [...m].filter(([g]) => domAt(g, 0) === x && domAt(g, 1) === y).reduce((s, [, c]) => s + c, 0));
    const names = [`${A}, ${B}`, `${A}, ${bb}`, `${a}, ${B}`, `${a}, ${bb}`];
    const ph = ratio(cls);
    const phOpts = ['9 : 3 : 3 : 1', '1 : 1 : 1 : 1', '3 : 1', '1 : 1', '3 : 3 : 1 : 1', '1', '1 : 2 : 1'];
    b.add(T, `${intro} ${desc(p1)} × ${desc(p2)} ұрпағындағы фенотиптік кластардың қатынасы:`, ph, phOpts.filter((x) => x !== ph), `Кластар: ${names.map((x, k) => `${x} — ${cls[k]}/${n}`).filter((_, k) => cls[k]).join('; ')}.`, 'hard');
    const want = DI[(i * 5 + j * 3) % DI.length];
    const pg = (m.get(want) ?? 0) / n;
    b.add(T, `${intro} ${desc(p1)} × ${desc(p2)} ұрпағында ${desc(want)} генотипті дарақтардың үлесі:`, pct(pg), ['0%', '6,25%', '12,5%', '25%', '50%', '18,75%', '100%'].filter((x) => x !== pct(pg)), `Пеннет торы: ${m.get(want) ?? 0}/${n}.`, 'hard');
    const k = (i * 7 + j) % 4;
    b.add(T, `${intro} ${desc(p1)} × ${desc(p2)} ұрпағында «${names[k]}» фенотипті дарақтардың ықтималдығы:`, pct(cls[k] / n), ['0%', '6,25%', '12,5%', '18,75%', '25%', '37,5%', '50%', '56,25%', '75%', '100%'].filter((x) => x !== pct(cls[k] / n)), `${cls[k]}/${n} = ${pct(cls[k] / n)}.`, 'hard');
  }
}
for (const g of DI) {
  const gam = [...new Set(cross(g, 'aabb').keys())].length;
  b.add(T, `${desc(g)} генотипті дарақ түзетін гамета типтерінің саны (гендер тәуелсіз):`, String(gam), ['1', '2', '4', '8', '3'].filter((x) => x !== String(gam)), `Гетерозиготалы локус саны n → 2ⁿ гамета: ${gam}.`, 'easy');
}
for (const g of ['AaBbCc', 'AABbCc', 'AaBBCC', 'aabbcc', 'AaBbCcDd', 'AABBCcDd', 'AaBbCCDd']) {
  const h = [...Array(g.length / 2).keys()].filter((i) => g[2 * i] !== g[2 * i + 1]).length;
  b.add(T, `${desc(g)} генотипті дарақ түзетін гамета типтерінің саны (гендер тәуелсіз):`, String(2 ** h), ['1', '2', '4', '8', '16', '6'].filter((x) => x !== String(2 ** h)), `${h} гетерозиготалы локус → 2^${h} = ${2 ** h}.`, 'medium');
}
// ---------- sex-linked (X-chromosome) recessive: haemophilia, colour blindness
for (const [dis, gene] of [['гемофилия', 'h'], ['дальтонизм', 'd']]) {
  const D = gene.toUpperCase();
  const mothers: [string, string, string][] = [[`X${D}X${D} (сау)`, D, D], [`X${D}X${gene} (тасымалдаушы)`, D, gene], [`X${gene}X${gene} (ауру)`, gene, gene]];
  const fathers: [string, string][] = [[`X${D}Y (сау)`, D], [`X${gene}Y (ауру)`, gene]];
  for (const [mg, m1, m2] of mothers) for (const [fg, f] of fathers) {
    const kids = [m1, m2].flatMap((x) => [{ sex: 'ұл', sick: x === gene }, { sex: 'қыз', sick: x === gene && f === gene, carrier: (x === gene) !== (f === gene) }]);
    const sons = kids.filter((k) => k.sex === 'ұл'), girls = kids.filter((k) => k.sex === 'қыз');
    const pSon = sons.filter((k) => k.sick).length / sons.length;
    const pAll = kids.filter((k) => k.sick).length / kids.length;
    const pCar = girls.filter((k) => 'carrier' in k && k.carrier).length / girls.length;
    const intro = `${dis[0].toUpperCase() + dis.slice(1)} X-хромосомамен тіркескен рецессивті белгі. Анасы ${mg}, әкесі ${fg}.`;
    b.add(T, `${intro} Ұлдарының ауру болу ықтималдығы:`, pct(pSon), ['0%', '25%', '50%', '75%', '100%'].filter((x) => x !== pct(pSon)), `Ұл X-хромосоманы анасынан алады: ${pct(pSon)}.`, 'hard');
    b.add(T, `${intro} Барлық балалардың ішінде ауру баланың туу ықтималдығы:`, pct(pAll), ['0%', '25%', '50%', '75%', '100%'].filter((x) => x !== pct(pAll)), `Барлық комбинациялардың ${kids.filter((k) => k.sick).length}/4 бөлігі ауру.`, 'hard');
    b.add(T, `${intro} Қыздарының тасымалдаушы (гетерозиготалы) болу ықтималдығы:`, pct(pCar), ['0%', '25%', '50%', '75%', '100%'].filter((x) => x !== pct(pCar)), `Қыз бір X-ті анасынан, бірін әкесінен алады.`, 'hard');
  }
}
// ---------- ABO blood groups (codominance of IA and IB)
const ABO: [string, string][] = [['IᴬIᴬ', 'II (A)'], ['Iᴬi', 'II (A)'], ['IᴮIᴮ', 'III (B)'], ['Iᴮi', 'III (B)'], ['IᴬIᴮ', 'IV (AB)'], ['ii', 'I (0)']];
const al = (g: string) => (g === 'ii' ? ['i', 'i'] : g.match(/I[ᴬᴮ]|i/g)!);
const groupOf = (x: string, y: string): string => { const s = [x, y].sort().join(''); return s.includes('Iᴬ') && s.includes('Iᴮ') ? 'IV (AB)' : s.includes('Iᴬ') ? 'II (A)' : s.includes('Iᴮ') ? 'III (B)' : 'I (0)'; };
const GROUPS = ['I (0)', 'II (A)', 'III (B)', 'IV (AB)'];
for (let i = 0; i < ABO.length; i++) for (let j = i; j < ABO.length; j++) {
  const [g1, ph1] = ABO[i], [g2, ph2] = ABO[j];
  const kids = al(g1).flatMap((x) => al(g2).map((y) => groupOf(x, y)));
  const set = GROUPS.filter((g) => kids.includes(g));
  const right = set.join(', ');
  const wrong = [GROUPS.join(', '), GROUPS.filter((g) => !kids.includes(g)).join(', ') || 'I (0)', [ph1, ph2].filter((x, k, a) => a.indexOf(x) === k).join(', '), 'тек I (0)', 'тек IV (AB)'];
  b.add(T, `Ата-анасының генотиптері ${g1} (${ph1}) және ${g2} (${ph2}). Балаларда болуы мүмкін қан топтары:`, right, wrong, `Гаметалар: ${al(g1).join(', ')} × ${al(g2).join(', ')} → ${right}.`, 'hard');
  for (const g of set) b.add(T, `Ата-анасы ${g1} және ${g2}. Баланың ${g} қан тобымен туу ықтималдығы:`, pct(kids.filter((k) => k === g).length / 4), ['0%', '25%', '50%', '75%', '100%'].filter((x) => x !== pct(kids.filter((k) => k === g).length / 4)), `4 комбинацияның ${kids.filter((k) => k === g).length}-і.`, 'hard');
}
// ---------- Hardy–Weinberg
for (const q2 of [0.0001, 0.0004, 0.0025, 0.01, 0.04, 0.09, 0.16, 0.25, 0.36, 0.49, 0.64, 0.81]) {
  const q = Math.sqrt(q2), p = 1 - q;
  const intro = `Популяцияда рецессивті белгілі (aa) дарақтар ${pct(q2)}.`;
  b.add(T, `${intro} a аллелінің жиілігі:`, fmt(q, 2), [q2, p, q / 2, 2 * q * p].filter((x) => fmt(x, 2) !== fmt(q, 2)).map((x) => fmt(x, 3)), `q = √${fmt(q2, 4)} = ${fmt(q, 2)}.`, 'hard');
  b.add(T, `${intro} Гетерозиготалы (Aa) дарақтардың үлесі:`, pct(2 * p * q), [p * q, p * p, q * q * 2, 1 - q2].map(pct), `q = ${fmt(q, 2)}, p = ${fmt(p, 2)}; 2pq = ${pct(2 * p * q)}.`, 'hard');
  b.add(T, `${intro} Доминантты гомозиготалардың (AA) үлесі:`, pct(p * p), [1 - q2, p, 2 * p * q, q * p].map(pct), `p = ${fmt(p, 2)}; p² = ${pct(p * p)}.`, 'hard');
}
// ---------- variation, mutations, selection, evolution (facts from Биология 9–11)
const MUT: [string, string][] = [['Даун синдромы', '21-жұп хромосома бойынша трисомия'], ['Клайнфельтер синдромы', 'XXY кариотипі'], ['Шерешевский–Тернер синдромы', 'X0 кариотипі'], ['орақ тәрізді жасушалы анемия', 'гендік (нүктелік) мутация'], ['полиплоидия', 'хромосомалар жиынтығының еселеп артуы']];
factPairs(b, T, MUT, { fwd: (a) => `${a[0].toUpperCase() + a.slice(1)} — себебі:`, rev: (v) => `«${v}» нәтижесінде пайда болатын құбылыс:`, match: 'Ауру/құбылыс пен оның себебін сәйкестендіріңіз:' });
const VAR: [string, string][] = [['модификациялық өзгергіштік', 'тұқым қуаламайды, реакция нормасы шегінде'], ['мутациялық өзгергіштік', 'генотиптің кенет өзгеруі, тұқым қуалайды'], ['комбинативтік өзгергіштік', 'гендердің жаңа үйлесімі (кроссинговер, ұрықтану)']];
factPairs(b, T, VAR, { fwd: (a) => `${a[0].toUpperCase() + a.slice(1)} — сипаттамасы:`, rev: (v) => `«${v}» — өзгергіштіктің қай түрі?`, match: 'Өзгергіштік түрі мен сипатын сәйкестендіріңіз:' });
const EVO: [string, string][] = [['Ч. Дарвин', 'табиғи сұрыпталу теориясы'], ['Ж. Б. Ламарк', 'алғашқы эволюциялық ілім (1809)'], ['Г. Мендель', 'тұқым қуалау заңдары (бұршақ)'], ['Т. Морган', 'тұқым қуалаудың хромосомалық теориясы'], ['Н. И. Вавилов', 'мәдени өсімдіктердің шығу орталықтары, гомологтық қатарлар заңы'], ['К. Линней', 'қос атау (бинарлық номенклатура)'], ['Г. Харди мен В. Вайнберг', 'популяциядағы генотиптер жиілігінің тұрақтылығы заңы']];
factPairs(b, T, EVO, { fwd: (a) => `${a} ғылымға қосқан үлесі:`, rev: (v) => `«${v}» — авторы:`, match: 'Ғалым мен еңбегін сәйкестендіріңіз:', matchCount: 15 });
const ORG: [string, string][] = [['құстың қанаты мен адамның қолы', 'гомологтық мүшелер'], ['көбелектің қанаты мен құстың қанаты', 'аналогтық мүшелер'], ['адамның соқырішек өсіндісі', 'рудимент'], ['адамда құйрықтың болуы', 'атавизм'], ['кактустың тікені мен бұршақтың мұрттары', 'гомологтық мүшелер (жапырақтың түрөзгерісі)']];
factPairs(b, T, ORG, { fwd: (a) => `${a[0].toUpperCase() + a.slice(1)} — эволюцияның қандай дәлелі?`, difficulty: 'medium' });
const SEL: [string, string][] = [['қозғаушы сұрыпталу', 'орта өзгергенде белгінің орташа мәні ығысады'], ['тұрақтандырушы сұрыпталу', 'тұрақты ортада орташа белгілі дарақтар сақталады'], ['жасанды сұрыпталу', 'адам өзіне пайдалы белгілерді таңдайды'], ['гетерозис', 'бірінші ұрпақ будандарының өміршеңдігінің артуы'], ['инбридинг', 'туыс дарақтарды будандастыру']];
factPairs(b, T, SEL, { fwd: (a) => `${a[0].toUpperCase() + a.slice(1)} дегеніміз:`, rev: (v) => `«${v}» — бұл:`, match: 'Ұғым мен анықтамасын сәйкестендіріңіз:' });
const LAWS: [string, string][] = [['Менделдің I заңы', 'бірінші ұрпақ будандарының біркелкілігі'], ['Менделдің II заңы', 'F₂-де белгілердің 3 : 1 ажырауы'], ['Менделдің III заңы', 'белгілердің тәуелсіз тұқым қуалауы (9 : 3 : 3 : 1)'], ['Морган заңы', 'бір хромосомадағы гендердің ілінісіп тұқым қуалауы']];
factPairs(b, T, LAWS, { fwd: (a) => `${a}:`, rev: (v) => `«${v}» — қай заң?`, match: 'Заң мен мазмұнын сәйкестендіріңіз:' });
for (let i = 0; i < 10; i++) {
  b.addMulti(T, 'Тұқым қуалайтын өзгергіштік түрлерін таңдаңыз:', sample(['мутациялық', 'комбинативтік', 'гендік мутация', 'хромосомалық мутация', 'геномдық мутация'], 3, 'v' + i), ['модификациялық', 'фенотиптік (жас ерекшелігі)', 'тамақтанудан болған салмақ өзгерісі', 'күнге күю'], 'Модификациялар генотипті өзгертпейді.', 'medium');
}

export const questions = b.out;
