import { createBank, factPairs, fmt } from '../lib/bank';
import { omega, signed, sub } from '../lib/chem';
import { stoichItems } from '../lib/stoich';

// Topic 12: transition elements (Fe, Cu, Zn, Cr, Mn, Ag) and complex compounds (Химия 9, 10, 11).
const T = 'chemistry@2026/topic/12';
const b = createBank('chemistry_t12');

// complexes: [formula, central atom, ligand, n ligands, ligand charge, outer-sphere charge]
const CX: [string, string, string, number, number, number][] = [
  ['K₄[Fe(CN)₆]', 'Fe', 'CN⁻', 6, -1, 4], ['K₃[Fe(CN)₆]', 'Fe', 'CN⁻', 6, -1, 3], ['[Cu(NH₃)₄]SO₄', 'Cu', 'NH₃', 4, 0, -2], ['[Ag(NH₃)₂]Cl', 'Ag', 'NH₃', 2, 0, -1],
  ['Na[Al(OH)₄]', 'Al', 'OH⁻', 4, -1, 1], ['Na₃[Al(OH)₆]', 'Al', 'OH⁻', 6, -1, 3], ['K₂[Zn(OH)₄]', 'Zn', 'OH⁻', 4, -1, 2], ['Na₂[Zn(OH)₄]', 'Zn', 'OH⁻', 4, -1, 2],
  ['K₂[PtCl₆]', 'Pt', 'Cl⁻', 6, -1, 2], ['K[Ag(CN)₂]', 'Ag', 'CN⁻', 2, -1, 1], ['[Zn(NH₃)₄]Cl₂', 'Zn', 'NH₃', 4, 0, -2], ['[Co(NH₃)₆]Cl₃', 'Co', 'NH₃', 6, 0, -3],
  ['K₂[HgI₄]', 'Hg', 'I⁻', 4, -1, 2], ['H[AuCl₄]', 'Au', 'Cl⁻', 4, -1, 1], ['[Cu(NH₃)₄](OH)₂', 'Cu', 'NH₃', 4, 0, -2], ['K₃[Co(NO₂)₆]', 'Co', 'NO₂⁻', 6, -1, 3],
  ['Na₃[Cr(OH)₆]', 'Cr', 'OH⁻', 6, -1, 3], ['[Ni(NH₃)₆]Cl₂', 'Ni', 'NH₃', 6, 0, -2], ['K₂[Cu(CN)₄]', 'Cu', 'CN⁻', 4, -1, 2],
];
for (const [f, c, l, n, lc, outer] of CX) {
  const ion = -outer;
  const ox = ion - n * lc;
  const ionText = ion === 0 ? '0' : `${Math.abs(ion) > 1 ? Math.abs(ion) : ''}${ion > 0 ? '+' : '−'}`;
  b.add(T, `${f} кешенді қосылысындағы комплекс түзушінің (${c}) тотығу дәрежесі:`, signed(ox), [ox + 1, ox - 1, ion, ox + 2, -ox].filter((x) => x !== ox).map(signed), `Комплекс ионның заряды ${ionText}; ${c} = ${ion} − (${n}·(${lc})) = ${signed(ox)}.`, 'hard');
  b.add(T, `${f} қосылысындағы координациялық сан:`, String(n), [2, 3, 4, 6, 8].filter((x) => x !== n).map(String), `${c} айналасында ${n} лиганд (${l}).`, 'medium');
  b.add(T, `${f} қосылысындағы комплекс ионның заряды:`, ionText, ['1+', '2+', '3+', '1−', '2−', '3−', '4−', '0'].map((x) => x.replace(/^1/, '')).filter((x) => x !== ionText), `Сыртқы сфераның заряды ${outer > 0 ? '+' : '−'}${Math.abs(outer)}, сондықтан комплекс ион ${ionText}.`, 'hard');
  b.add(T, `${f} қосылысындағы лиганд:`, l, ['CN⁻', 'NH₃', 'OH⁻', 'Cl⁻', 'H₂O', 'K⁺', 'Na⁺', 'NO₂⁻'].filter((x) => x !== l), `Ішкі сферада ${c} атомымен ${l} байланысқан.`, 'medium');
}
const QUAL: [string, string][] = [
  ['Fe²⁺', 'K₃[Fe(CN)₆] (қызыл қан тұзы) — көк тұнба (турнбулль көгі)'], ['Fe³⁺', 'K₄[Fe(CN)₆] (сары қан тұзы) — көк тұнба (берлин көгі)'], ['Cu²⁺', 'сілті — көк тұнба Cu(OH)₂'],
  ['Zn²⁺', 'сілті — ақ тұнба, сілтінің артық мөлшерінде ериді'], ['Ag⁺', 'Cl⁻ иондары — ақ ірімшік тәрізді тұнба'],
];
factPairs(b, T, QUAL, { fwd: (a) => `${a} ионына сапалық реакция:`, rev: (v) => `«${v}» — қай ионға сапалық реакция?`, match: 'Ион мен оның сапалық реакциясын сәйкестендіріңіз:', matchCount: 15 });
const COLOR: [string, string][] = [['Fe(OH)₂', 'сұрғылт-жасыл тұнба'], ['Fe(OH)₃', 'қызыл-қоңыр тұнба'], ['Cu(OH)₂', 'көгілдір тұнба'], ['CuO', 'қара ұнтақ'], ['Cu₂O', 'кірпіш-қызыл тұнба'], ['CuSO₄·5H₂O', 'көк кристалдар (мыс купоросы)'], ['K₂Cr₂O₇', 'қызғылт сары кристалдар'], ['KMnO₄', 'қою күлгін кристалдар']];
factPairs(b, T, COLOR, { fwd: (a) => `${a} затының түсі:`, rev: (v) => `«${v}» — бұл:`, match: 'Зат пен түсін сәйкестендіріңіз:', matchCount: 15 });
const OXIDES: [string, string][] = [['CrO', 'негіздік'], ['Cr₂O₃', 'амфотерлі'], ['CrO₃', 'қышқылдық'], ['MnO', 'негіздік'], ['MnO₂', 'амфотерлі'], ['Mn₂O₇', 'қышқылдық'], ['FeO', 'негіздік'], ['ZnO', 'амфотерлі'], ['CuO', 'негіздік']];
for (const [f, k] of OXIDES) b.add(T, `${f} оксидінің сипаты:`, k, ['негіздік', 'амфотерлі', 'қышқылдық', 'бейтарап (тұз түзбейтін)'].filter((x) => x !== k), 'Тотығу дәрежесі артқан сайын оксидтің қышқылдық қасиеті күшейеді: +2 негіздік, +3/+4 амфотерлі, +6/+7 қышқылдық.', 'medium');
const FACTS: [string, string, string[]][] = [
  ['Ауыспалы элементтерге (d-элементтерге) жататын элемент:', 'темір', ['натрий', 'алюминий', 'кальций', 'кремний']],
  ['Кешенді қосылыстар теориясының негізін қалаған:', 'А. Вернер', ['Д. Менделеев', 'А. Бутлеров', 'С. Аррениус', 'Я. Вант-Гофф']],
  ['Темірдің негізгі тотығу дәрежелері:', '+2 және +3', ['+1 және +2', '+3 және +5', '+4 және +6', 'тек +2']],
  ['Мыстың ылғалды ауада бетіне түзілетін жасыл қабат:', '(CuOH)₂CO₃ (малахит)', ['CuO', 'Cu₂O', 'CuSO₄', 'CuCl₂']],
  ['Темірдің тот басуы кезінде түзілетін заттың шамамен құрамы:', 'Fe₂O₃·nH₂O', ['FeO', 'FeCl₃', 'Fe₃C', 'FeS']],
  ['Мырышталған темір («ақ қаңылтыр») дегеніміз:', 'мырыш қабатымен қапталған темір', ['қалайымен қапталған темір', 'хроммен қапталған мыс', 'мыспен қапталған алюминий', 'никельмен қапталған қорғасын']],
  ['Хромның ең жоғары тотығу дәрежесі:', '+6', ['+3', '+7', '+2', '+4']],
  ['Марганецтің ең жоғары тотығу дәрежесі:', '+7', ['+6', '+4', '+2', '+8']],
];
for (const [q, a, w] of FACTS) b.add(T, q, a, w, `${a}.`, 'easy');
for (const f of ['Fe2O3', 'Fe3O4', 'FeO', 'FeS2', 'FeCO3', 'FeSO4', 'FeCl3', 'Fe(OH)3', 'CuO', 'Cu2O', 'Cu2S', 'CuSO4', 'Cu(OH)2', 'ZnO', 'ZnS', 'ZnSO4', 'Cr2O3', 'K2Cr2O7', 'MnO2', 'KMnO4', 'AgNO3', 'Ag2O', 'CuSO4·5H2O', 'FeSO4·7H2O']) {
  const el = f.match(/^[A-Z][a-z]?/)![0] === 'K' ? f.match(/Cr|Mn/)![0] : f.match(/^[A-Z][a-z]?/)![0];
  const w = omega(f, el);
  b.add(T, `${sub(f)} құрамындағы ${el}-дің массалық үлесі (%):`, fmt(w, 1), [100 - w, w / 2, w + 10, w * 0.8].filter((x) => x < 100 && x > 0).map((x) => fmt(x, 1)), `ω(${el}) = ${fmt(w, 1)}%.`, 'medium');
}
stoichItems(b, T, [
  'Fe + 2HCl = FeCl2 + H2', 'Fe + CuSO4 = FeSO4 + Cu', 'Fe2O3 + 3H2 = 2Fe + 3H2O', 'Zn + CuSO4 = ZnSO4 + Cu', 'FeCl3 + 3NaOH = Fe(OH)3 + 3NaCl', '2Fe(OH)3 = Fe2O3 + 3H2O',
  '3Fe + 2O2 = Fe3O4', 'Cu(OH)2 = CuO + H2O', 'CuSO4 + 2NaOH = Cu(OH)2 + Na2SO4', '2Fe + 3Cl2 = 2FeCl3', 'Cu + 2AgNO3 = Cu(NO3)2 + 2Ag', 'ZnO + 2NaOH = Na2ZnO2 + H2O',
  '4Fe(OH)2 + O2 + 2H2O = 4Fe(OH)3', 'Zn + 2AgNO3 = Zn(NO3)2 + 2Ag', 'Fe2O3 + 6HCl = 2FeCl3 + 3H2O', 'CuO + 2HCl = CuCl2 + H2O', '2Cu + O2 = 2CuO',
], 2);

export const questions = b.out;
