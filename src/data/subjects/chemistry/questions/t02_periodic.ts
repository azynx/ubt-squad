import { cap, createBank, fmt, sample } from '../lib/bank';
import { ELEMENTS, EL, groupLabel, isMain, levels, molar, omega, roman, sub } from '../lib/chem';

// Topic 02: periodic law and the periodic table — place of an element, trends, higher oxides,
// volatile hydrogen compounds. Trends follow Химия 8–9 (Оспанова т.б.).
const T = 'chemistry@2026/topic/02';
const b = createBank('chemistry_t02');

const MAIN = ELEMENTS.filter((e) => isMain(e) && e.z <= 56);
const ALL = ELEMENTS.filter((e) => e.z <= 56);

for (const e of ALL) {
  const near = ALL.filter((x) => x !== e && Math.abs(x.z - e.z) <= 6);
  b.add(T, `Реттік нөмірі ${e.z} элемент:`, `${e.sym} (${e.name})`, near.map((x) => `${x.sym} (${x.name})`), `Реттік нөмір = ядро заряды = ${e.z}: ${e.name}.`, 'easy');
  b.add(T, `${cap(e.name)} (${e.sym}) периодтық жүйеде қай период пен топта орналасқан?`, `${e.period}-период, ${groupLabel(e)} топ`,
    [`${e.period + 1}-период, ${groupLabel(e)} топ`, `${e.period}-период, ${groupLabel(near[0])} топ`, `${Math.max(1, e.period - 1)}-период, ${groupLabel(near[1] ?? near[0])} топ`, `${e.period + 1}-период, ${groupLabel(near[2] ?? near[0])} топ`],
    `Z = ${e.z}: ${e.period}-период (энергетикалық деңгей саны ${e.period}), ${groupLabel(e)} топ.`, 'medium');
  b.add(T, `${cap(e.name)} атомындағы энергетикалық деңгейлер саны:`, String(e.period), ['1', '2', '3', '4', '5', '6', '7'].filter((x) => x !== String(e.period)).slice(Math.max(0, e.period - 3)),
    `Энергетикалық деңгейлер саны период нөміріне тең: ${e.period}.`, 'easy');
}
for (const e of MAIN.filter((x) => x.z > 2)) {
  const g = e.group <= 2 ? e.group : e.group - 10;
  b.add(T, `${e.period}-периодтың ${roman(e.group)}A тобында орналасқан элемент:`, `${e.sym}`, ALL.filter((x) => x !== e && (x.period === e.period || x.group === e.group)).map((x) => x.sym),
    `${e.period}-период, ${groupLabel(e)} топ — ${e.name}.`, 'easy');
  if (e.z <= 36) {
    const lv = levels(e.z);
    b.add(T, `${cap(e.name)} атомының сыртқы деңгейіндегі (валенттік) электрондар саны:`, String(g), ['1', '2', '3', '4', '5', '6', '7', '8'].filter((x) => x !== String(g)),
      `Негізгі топша элементтерінде сыртқы электрондар саны топ нөміріне тең: ${lv.join(', ')}.`, 'easy');
  }
}

// higher oxides and hydrogen compounds (elements that really form them; F, O and noble gases excluded)
const OXIDE: Record<number, string> = { 1: 'R2O', 2: 'RO', 13: 'R2O3', 14: 'RO2', 15: 'R2O5', 16: 'RO3', 17: 'R2O7' };
const HYD: Record<number, string> = { 14: 'RH4', 15: 'RH3', 16: 'H2R', 17: 'HR' };
const OXREAL: Record<string, string> = { Li: 'Li2O', Na: 'Na2O', K: 'K2O', Be: 'BeO', Mg: 'MgO', Ca: 'CaO', Ba: 'BaO', Sr: 'SrO', B: 'B2O3', Al: 'Al2O3', C: 'CO2', Si: 'SiO2', N: 'N2O5', P: 'P2O5', As: 'As2O5', S: 'SO3', Se: 'SeO3', Cl: 'Cl2O7' };
const HREAL: Record<string, string> = { C: 'CH4', Si: 'SiH4', N: 'NH3', P: 'PH3', As: 'AsH3', O: 'H2O', S: 'H2S', Se: 'H2Se', F: 'HF', Cl: 'HCl', Br: 'HBr', I: 'HI' };
const OXTYPES = Object.values(OXIDE);
for (const [s, f] of Object.entries(OXREAL)) {
  const e = EL[s];
  b.add(T, `${cap(e.name)} элементінің жоғары оксидінің жалпы формуласы:`, sub(OXIDE[e.group]), OXTYPES.filter((x) => x !== OXIDE[e.group]).map(sub),
    `${e.name} ${groupLabel(e)} топта: жоғары оксиді ${sub(f)} (${sub(OXIDE[e.group])}).`, 'easy');
  b.add(T, `${cap(e.name)} элементінің жоғары оксиді:`, sub(f), Object.values(OXREAL).filter((x) => x !== f && x.startsWith(s) === false).filter((x) => OXIDE[e.group] !== undefined).slice(0, 12).map(sub),
    `${groupLabel(e)} топ — ${sub(OXIDE[e.group])}: ${sub(f)}.`, 'easy');
  const w = omega(f, s);
  b.add(T, `${cap(e.name)} элементінің жоғары оксидіндегі (${sub(f)}) оттектің массалық үлесі (%):`, fmt(omega(f, 'O'), 1),
    [w, omega(f, 'O') + 10, omega(f, 'O') / 2, 100 - w + 5].map((x) => fmt(x, 1)), `M(${sub(f)}) = ${fmt(molar(f))}; ω(O) = ${fmt(omega(f, 'O'), 1)}%.`, 'medium');
}
for (const [s, f] of Object.entries(HREAL)) {
  const e = EL[s];
  b.add(T, `${cap(e.name)} элементінің ұшқыш сутекті қосылысының формуласы:`, sub(f), Object.values(HREAL).filter((x) => x !== f).map(sub).filter((_, i) => i % 2 === (e.z % 2)),
    `${groupLabel(e)} топ — ${sub(HYD[e.group])}: ${sub(f)}.`, 'easy');
}
// identify the group from a higher oxide formula / hydrogen compound and the element from ω
for (const [g, gen] of Object.entries(OXIDE)) {
  b.add(T, `Жоғары оксидінің формуласы ${sub(gen)} болатын элементтер қай топта орналасқан?`, `${roman(Number(g))}A`, ['IA', 'IIA', 'IIIA', 'IVA', 'VA', 'VIA', 'VIIA'].filter((x) => x !== `${roman(Number(g))}A`),
    `${sub(gen)}: элементтің ең жоғары тотығу дәрежесі топ нөміріне тең.`, 'easy');
}
for (const [g, gen] of Object.entries(HYD)) {
  b.add(T, `Ұшқыш сутекті қосылысы ${sub(gen)} болатын элементтің жоғары оксиді:`, sub(OXIDE[Number(g)]), OXTYPES.filter((x) => x !== OXIDE[Number(g)]).map(sub),
    `${sub(gen)} → ${roman(Number(g))}A топ → жоғары оксиді ${sub(OXIDE[Number(g)])}. Топ нөмірі = 8 − сутекке қатысты валенттілік.`, 'medium');
}
// element from mass fraction of oxygen in the higher oxide
for (const [s, f] of Object.entries(OXREAL)) {
  const e = EL[s];
  const same = Object.entries(OXREAL).filter(([x]) => EL[x].group === e.group && x !== s);
  if (!same.length) continue;
  b.add(T, `${roman(e.group)}A топ элементінің жоғары оксидіндегі оттектің массалық үлесі ${fmt(omega(f, 'O'), 1)}%. Бұл элемент:`, e.sym,
    [...same.map(([x]) => x), ...ELEMENTS.filter((x) => x.period === e.period && x !== e && isMain(x)).map((x) => x.sym)],
    `${sub(f)}: ω(O) = ${fmt(omega(f, 'O'), 1)}%.`, 'hard');
}
for (const [s, f] of Object.entries(HREAL)) {
  const e = EL[s];
  const same = Object.entries(HREAL).filter(([x]) => EL[x].group === e.group && x !== s);
  b.add(T, `${roman(e.group)}A топ элементінің сутекті қосылысындағы сутектің массалық үлесі ${fmt(omega(f, 'H'), 2)}%. Бұл элемент:`, e.sym,
    [...same.map(([x]) => x), ...Object.keys(HREAL).filter((x) => x !== s)], `${sub(f)}: ω(H) = ${fmt(omega(f, 'H'), 2)}%.`, 'hard');
}

// trends: radius, metallic properties, electronegativity in a period and in a group (main subgroups)
const periodMain = (p: number) => MAIN.filter((e) => e.period === p && e.group !== 18);
const groupMain = (g: number) => MAIN.filter((e) => e.group === g);
const TRENDS = [
  { q: 'атом радиусы ең үлкен', inPeriod: 'first', inGroup: 'last', why: 'Периодта солдан оңға радиус кемиді, топта жоғарыдан төмен артады.' },
  { q: 'атом радиусы ең кіші', inPeriod: 'last', inGroup: 'first', why: 'Периодта солдан оңға радиус кемиді, топта жоғарыдан төмен артады.' },
  { q: 'металдық қасиеті ең күшті', inPeriod: 'first', inGroup: 'last', why: 'Периодта солдан оңға металдық қасиет әлсірейді, топта жоғарыдан төмен күшейеді.' },
  { q: 'бейметалдық қасиеті ең күшті', inPeriod: 'last', inGroup: 'first', why: 'Периодта солдан оңға бейметалдық қасиет күшейеді, топта жоғарыдан төмен әлсірейді.' },
] as const;
for (const t of TRENDS) {
  for (const p of [2, 3, 4]) {
    const row = periodMain(p);
    for (let i = 0; i < 10; i++) {
      const pick = sample(row, 4, `${t.q}${p}${i}`).sort((a, c) => a.z - c.z);
      const right = t.inPeriod === 'first' ? pick[0] : pick[3];
      b.add(T, `${p}-периодтағы элементтердің қайсысының ${t.q}? ${pick.map((e) => e.sym).join(', ')}`, right.sym, pick.filter((e) => e !== right).map((e) => e.sym), t.why, 'medium');
    }
  }
  for (const g of [1, 2, 14, 15, 16, 17]) {
    const col = groupMain(g);
    for (let i = 0; i < 6; i++) {
      const pick = sample(col, Math.min(4, col.length), `${t.q}g${g}${i}`).sort((a, c) => a.z - c.z);
      if (pick.length < 4) continue;
      const right = t.inGroup === 'first' ? pick[0] : pick[pick.length - 1];
      b.add(T, `${roman(g)}A топтағы элементтердің қайсысының ${t.q}? ${pick.map((e) => e.sym).join(', ')}`, right.sym, pick.filter((e) => e !== right).map((e) => e.sym), t.why, 'medium');
    }
  }
}
// order by radius
for (const p of [2, 3]) {
  for (let i = 0; i < 12; i++) {
    const pick = sample(periodMain(p), 3, 'ord' + p + i).sort((a, c) => a.z - c.z);
    const right = pick.map((e) => e.sym).join(' → ');
    b.add(T, 'Атом радиусы кемитін қатар:', right, [pick.slice().reverse().map((e) => e.sym).join(' → '), [pick[1], pick[0], pick[2]].map((e) => e.sym).join(' → '), [pick[0], pick[2], pick[1]].map((e) => e.sym).join(' → ')],
      'Периодта ядро заряды артқан сайын радиус кемиді.', 'medium');
  }
}
for (const g of [1, 2, 14]) {
  const col = groupMain(g).slice(0, 4);
  const right = col.map((e) => e.sym).join(' → ');
  b.add(T, `Металдық (тотықсыздандырғыштық) қасиеті күшейетін қатар (${roman(g)}A):`, right, [col.slice().reverse().map((e) => e.sym).join(' → '), [col[1], col[0], col[2], col[3]].map((e) => e.sym).join(' → '), [col[0], col[2], col[1], col[3]].map((e) => e.sym).join(' → ')],
    'Топта жоғарыдан төмен радиус артады, сыртқы электрон оңай беріледі — металдық қасиет күшейеді.', 'medium');
}
// facts about the law (Химия 8–9)
const FACTS: [string, string, string[]][] = [
  ['Периодтық заңды ашқан ғалым:', 'Д. И. Менделеев', ['А. Авогадро', 'М. В. Ломоносов', 'А. М. Бутлеров', 'Э. Резерфорд']],
  ['Периодтық заң ашылған жыл:', '1869', ['1789', '1905', '1911', '1932']],
  ['Қазіргі тұжырымы бойынша элементтердің қасиеттері периодты түрде тәуелді болатын шама:', 'атом ядросының заряды', ['салыстырмалы атомдық масса', 'нейтрондар саны', 'тығыздық', 'балқу температурасы']],
  ['Элементтің реттік нөмірі нені көрсетеді?', 'ядродағы протондар санын', ['нейтрондар санын', 'энергетикалық деңгейлер санын', 'валенттік электрондар санын', 'изотоптар санын']],
  ['Период нөмірі нені көрсетеді?', 'энергетикалық деңгейлер санын', ['протондар санын', 'сыртқы электрондар санын', 'нейтрондар санын', 'валенттілікті']],
  ['Негізгі топша элементінің топ нөмірі нені көрсетеді?', 'сыртқы деңгейдегі электрондар санын', ['энергетикалық деңгейлер санын', 'нейтрондар санын', 'изотоптар санын', 'ядро зарядын']],
  ['Кіші периодтарға жататындар:', '1, 2 және 3-периодтар', ['4, 5 және 6-периодтар', '1 және 7-периодтар', 'тек 2-период', '3, 4 және 5-периодтар']],
  ['Периодтық жүйенің 18-тобында (VIIIA) орналасқан элементтер:', 'инертті (асыл) газдар', ['галогендер', 'сілтілік металдар', 'халькогендер', 'сілтілік жер металдары']],
  ['17 (VIIA) топ элементтерінің жалпы атауы:', 'галогендер', ['халькогендер', 'сілтілік металдар', 'инертті газдар', 'пниктогендер']],
  ['1 (IA) топтың металдарының жалпы атауы:', 'сілтілік металдар', ['сілтілік жер металдары', 'галогендер', 'халькогендер', 'ауыспалы металдар']],
  ['16 (VIA) топ элементтерінің жалпы атауы:', 'халькогендер', ['галогендер', 'инертті газдар', 'сілтілік металдар', 'лантаноидтар']],
  ['Менделеев болжап, кейін ашылған «экаалюминий»:', 'галлий', ['германий', 'скандий', 'бор', 'индий']],
  ['Менделеев болжап, кейін ашылған «экасилиций»:', 'германий', ['галлий', 'скандий', 'қалайы', 'көміртек']],
  ['Менделеев болжап, кейін ашылған «экабор»:', 'скандий', ['галлий', 'германий', 'алюминий', 'титан']],
];
for (const [q, a, w] of FACTS) b.add(T, q, a, w, `${a}.`, 'easy');

export const questions = b.out;
