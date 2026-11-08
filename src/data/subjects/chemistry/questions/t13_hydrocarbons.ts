import { cap, createBank, factPairs, fmt, sample } from '../lib/bank';
import { molar, omega, sub } from '../lib/chem';
import { ALKANE_ISOMERS, SERIES, o2For } from '../lib/organic';
import { stoichItems } from '../lib/stoich';

// Topic 13: hydrocarbons — alkanes, cycloalkanes, alkenes, alkynes, arenes (Химия 10, 11).
const T = 'chemistry@2026/topic/13';
const b = createBank('chemistry_t13');
const HC = ['alkane', 'alkene', 'alkyne', 'cyclo', 'arene'].flatMap((s) => SERIES[s].members);

for (const m of HC) {
  const same = HC.filter((x) => x !== m);
  b.add(T, `«${m.name}» затының молекулалық формуласы:`, sub(m.molecular), same.filter((x) => Math.abs(x.n - m.n) <= 1 && x.molecular !== m.molecular).map((x) => sub(x.molecular)), `${m.name}: ${SERIES[m.series].general} → ${sub(m.molecular)}.`, 'easy');
  if (m.series !== 'cyclo') b.add(T, `${sub(m.formula)} — бұл:`, m.name, same.filter((x) => x.molecular !== m.molecular && Math.abs(x.n - m.n) <= 2).map((x) => x.name), `${sub(m.molecular)}: ${SERIES[m.series].label}, n = ${m.n}.`, 'easy');
  const M = molar(m.molecular);
  b.add(T, `«${m.name}» затының молярлық массасы (г/моль):`, fmt(M), [M + 2, M - 2, M + 14, M - 14].filter((x) => x > 0).map((x) => fmt(x)), `M(${sub(m.molecular)}) = ${fmt(M)} г/моль.`, 'easy');
  const w = omega(m.molecular, 'C');
  b.add(T, `«${m.name}» құрамындағы көміртектің массалық үлесі (%):`, fmt(w, 1), [100 - w, w - 5, w + 3, (m.n * 100) / M].filter((x) => x > 0 && x < 100).map((x) => fmt(x, 1)), `ω(C) = 12·${m.n} / ${fmt(M)} · 100% = ${fmt(w, 1)}%.`, 'medium');
  const o2 = o2For(m.molecular);
  b.add(T, `1 моль ${m.name} толық жануына қажет оттектің зат мөлшері (моль):`, fmt(o2), [o2 + 1, o2 - 0.5, 2 * o2, m.n].filter((x) => x > 0 && x !== o2).map((x) => fmt(x)), `${sub(m.molecular)} + ${fmt(o2)}O₂ → ${m.n}CO₂ + ${fmt((Number(m.molecular.match(/H(\d+)/)![1])) / 2)}H₂O.`, 'medium');
  for (const v of [2.24, 5.6, 11.2, 22.4, 44.8]) {
    if (m.series === 'arene' || m.n > 4) continue;
    b.add(T, `Қ.ж. ${fmt(v)} л ${m.name} толық жанғанда түзілетін CO₂ көлемі (л):`, fmt(v * m.n), [v, v * o2, v * (m.n + 1), v * m.n / 2].filter((x) => x !== v * m.n).map((x) => fmt(x)), `1 моль ${sub(m.molecular)} → ${m.n} моль CO₂; V = ${fmt(v)}·${m.n} = ${fmt(v * m.n)} л.`, 'medium');
    b.add(T, `Қ.ж. ${fmt(v)} л ${m.name} толық жағуға жұмсалатын оттек көлемі (л):`, fmt(v * o2), [v * m.n, v, v * (o2 + 1), v * o2 * 2].filter((x) => x !== v * o2).map((x) => fmt(x)), `1 моль ${sub(m.molecular)} үшін ${fmt(o2)} моль O₂; V = ${fmt(v)}·${fmt(o2)} = ${fmt(v * o2)} л.`, 'medium');
  }
  b.add(T, `«${m.name}» затының сутек бойынша салыстырмалы тығыздығы:`, fmt(M / 2), [M, M / 29, M / 4, M / 2 + 1].map((x) => fmt(x)), `D(H₂) = M / 2 = ${fmt(M)} / 2 = ${fmt(M / 2)}.`, 'medium');
}
// class by formula / general formula
for (const m of HC) {
  const label = SERIES[m.series].label;
  const alts = m.series === 'alkene' || m.series === 'cyclo' ? 'алкендер немесе циклоалкандар' : m.series === 'alkyne' ? 'алкиндер немесе алкадиендер' : label;
  if (m.series === 'arene') continue;
  b.add(T, `${sub(m.molecular)} формуласы қай класс(тар)ға сәйкес келуі мүмкін?`, alts, ['алкандар', 'алкендер немесе циклоалкандар', 'алкиндер немесе алкадиендер', 'арендер'].filter((x) => x !== alts), `Жалпы формула ${SERIES[m.series].general}.`, 'medium');
}
// σ/π bonds by formula (acyclic): σ = atoms − 1
for (const s of ['alkane', 'alkene', 'alkyne']) for (const m of SERIES[s].members) {
  const nH = Number(m.molecular.match(/H(\d+)/)![1]);
  const sig = m.n + nH - 1, pi = s === 'alkane' ? 0 : s === 'alkene' ? 1 : 2;
  b.add(T, `«${m.name}» молекуласындағы σ- және π-байланыстар саны (тармақталмаған тізбек):`, `${sig}σ, ${pi}π`, [`${sig + 1}σ, ${pi}π`, `${sig - 1}σ, ${pi + 1}π`, `${sig}σ, ${pi + 1}π`, `${sig + pi}σ, 0π`].filter((x) => x !== `${sig}σ, ${pi}π`), `Атомдар саны ${m.n + nH}, σ = ${sig}; ${pi ? (pi === 1 ? 'бір қос байланыс' : 'бір үш байланыс') + ` → ${pi}π` : 'π жоқ'}.`, 'hard');
}
for (const [n, k] of Object.entries(ALKANE_ISOMERS)) {
  const m = SERIES.alkane.members.find((x) => x.n === Number(n))!;
  b.add(T, `«${m.name}» (${sub(m.molecular)}) құрылымдық изомерлерінің саны:`, String(k), [k + 1, k - 1, k * 2, Number(n)].filter((x) => x > 0 && x !== k).map(String), `${sub(m.molecular)}: ${k} құрылымдық изомер.`, 'hard');
}
// homologues and isomers
for (const s of ['alkane', 'alkene', 'alkyne']) for (const m of SERIES[s].members) {
  const homo = SERIES[s].members.filter((x) => x !== m);
  const other = HC.filter((x) => x.series !== s && x.molecular !== m.molecular);
  b.add(T, `«${m.name}» затының гомологы:`, homo[(m.n * 3) % homo.length].name, sample(other, 4, m.name).map((x) => x.name), `Гомологтар бір класқа жатады, құрамы бойынша CH₂ тобына ерекшеленеді.`, 'easy');
}
const ISO: [string, string][] = [['бутен-1', 'циклобутан'], ['пропен', 'циклопропан'], ['бутин-1', 'бутадиен-1,3'], ['гексен-1', 'циклогексан'], ['пентен-1', 'циклопентан'], ['бутан', '2-метилпропан'], ['пентан', '2,2-диметилпропан']];
factPairs(b, T, ISO, { fwd: (a) => `${cap(a)} затының изомері:`, why: (a, v) => `${a} мен ${v} — молекулалық формуласы бірдей, құрылысы әртүрлі заттар (изомерлер).`, difficulty: 'medium' });
const RX: [string, string][] = [
  ['алкандар', 'орынбасу (радикалды)'], ['алкендер', 'қосып алу'], ['бензол (қалыпты жағдайда)', 'орынбасу (электрофильді)'],
];
factPairs(b, T, RX, { fwd: (a) => `${cap(a)} үшін тән реакция түрі:` });
const FACTS: [string, string, string[]][] = [
  ['Алкандардағы көміртек атомдарының гибридтенуі:', 'sp³', ['sp²', 'sp', 'sp³d', 'гибридтенбеген']],
  ['Алкендердегі қос байланыс түзетін көміртек атомдарының гибридтенуі:', 'sp²', ['sp³', 'sp', 'sp³d²', 'гибридтенбеген']],
  ['Ацетиленнің молекуласындағы көміртек атомдарының гибридтенуі:', 'sp', ['sp²', 'sp³', 'sp³d', 'sp²d']],
  ['Бром суын және KMnO₄ ерітіндісін түссіздендіретін зат:', 'этилен', ['метан', 'этан', 'бензол', 'циклогексан']],
  ['Пропенге HBr қосылғанда негізгі өнім (Марковников ережесі):', '2-бромпропан', ['1-бромпропан', '1,2-дибромпропан', 'бромэтан', '1,3-дибромпропан']],
  ['Ацетиленді су қосып алу (Кучеров реакциясы) өнімі:', 'сірке альдегиді (этаналь)', ['этанол', 'сірке қышқылы', 'этилен', 'бензол']],
  ['Галогеналкандардан натрий әсерімен алкан алу реакциясы:', 'Вюрц реакциясы', ['Кучеров реакциясы', 'Зинин реакциясы', 'Зелинский реакциясы', 'Коновалов реакциясы']],
  ['Ацетиленнен белсендірілген көмір қатысында бензол алу (тримерлену):', 'Зелинский реакциясы', ['Вюрц реакциясы', 'Кучеров реакциясы', 'Лебедев реакциясы', 'Дюма реакциясы']],
  ['Алкандарды сұйытылған азот қышқылымен нитрлеу:', 'Коновалов реакциясы', ['Зинин реакциясы', 'Вюрц реакциясы', 'Кучеров реакциясы', 'Вагнер реакциясы']],
  ['Этиленнің KMnO₄ сулы ерітіндісімен тотығуы (этиленгликол түзіледі):', 'Вагнер реакциясы', ['Кучеров реакциясы', 'Вюрц реакциясы', 'Зелинский реакциясы', 'Зинин реакциясы']],
  ['Органикалық заттардың химиялық құрылыс теориясының авторы:', 'А. М. Бутлеров', ['Д. И. Менделеев', 'Ф. Вёлер', 'Н. Н. Зинин', 'М. Г. Кучеров']],
  ['Метанның молекуласының пішіні:', 'тетраэдр', ['жазық квадрат', 'сызықтық', 'үшбұрышты пирамида', 'бұрыштық']],
  ['Бензол молекуласындағы байланыс бұрышы:', '120°', ['109°28′', '180°', '90°', '104,5°']],
  ['Ацетиленді зертханада алу:', 'кальций карбидіне су әсер ету', ['этанолды дегидратациялау', 'метанды хлорлау', 'бензолды гидрлеу', 'Вюрц реакциясы']],
  ['Этиленді зертханада алу:', 'этанолды конц. H₂SO₄ қатысында дегидратациялау', ['кальций карбидіне су әсер ету', 'метанды крекингілеу', 'бензолды нитрлеу', 'ацетиленді гидратациялау']],
];
for (const [q, a, w] of FACTS) b.add(T, q, a, w, `${a}.`, 'easy');
stoichItems(b, T, [
  'CH4 + 2O2 = CO2 + 2H2O', '2C2H6 + 7O2 = 4CO2 + 6H2O', 'C2H4 + 3O2 = 2CO2 + 2H2O', '2C2H2 + 5O2 = 4CO2 + 2H2O', 'C3H8 + 5O2 = 3CO2 + 4H2O', 'C2H4 + H2 = C2H6', 'C2H4 + Br2 = C2H4Br2', 'C6H6 + HNO3 = C6H5NO2 + H2O', 'CH4 + Cl2 = CH3Cl + HCl', 'Al4C3 + 12H2O = 4Al(OH)3 + 3CH4', '3C2H2 = C6H6', 'C2H2 + 2H2 = C2H6', 'C6H6 + 3H2 = C6H12', '2C6H6 + 15O2 = 12CO2 + 6H2O', 'C2H5OH = C2H4 + H2O', 'C6H6 + Br2 = C6H5Br + HBr',
], 2);

export const questions = b.out;
