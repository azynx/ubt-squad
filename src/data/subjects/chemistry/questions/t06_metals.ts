import { createBank, factPairs, sample } from '../lib/bank';
import { EL, ELEMENTS, sub } from '../lib/chem';
import { stoichItems } from '../lib/stoich';

// Topic 06: general properties of metals and non-metals, activity series, metal production
// (Химия 9 — Оспанова т.б., Усманова т.б.).
const T = 'chemistry@2026/topic/06';
const b = createBank('chemistry_t06');

// Electrochemical activity series (Бекетов қатары) as printed in the textbooks
const SERIES = ['Li', 'K', 'Ba', 'Ca', 'Na', 'Mg', 'Al', 'Mn', 'Zn', 'Cr', 'Fe', 'Ni', 'Sn', 'Pb', 'H', 'Cu', 'Hg', 'Ag', 'Pt', 'Au'];
const pos = (s: string) => SERIES.indexOf(s);
const METALS = SERIES.filter((s) => s !== 'H');
const BEFORE_H = METALS.filter((s) => pos(s) < pos('H'));
const AFTER_H = METALS.filter((s) => pos(s) > pos('H'));
const name = (s: string) => EL[s].name;

for (const m of BEFORE_H) b.add(T, 'Тұз қышқылынан (HCl) сутекті ығыстыратын металл:', m, sample(AFTER_H, 3, m), `${m} кернеу қатарында сутекке дейін орналасқан.`, 'easy');
for (const m of AFTER_H) b.add(T, 'Сұйытылған тұз қышқылымен әрекеттеспейтін металл:', m, sample(BEFORE_H, 3, m), `${m} кернеу қатарында сутектен кейін тұр.`, 'easy');
for (let i = 0; i < 12; i++) {
  b.addMulti(T, 'Сұйытылған күкірт қышқылынан сутекті ығыстыратын металдарды таңдаңыз:', sample(BEFORE_H.filter((m) => m !== 'Pb'), 3, 'h' + i), sample(AFTER_H, 3, 'a' + i), 'Сутекке дейінгі металдар ғана сутекті ығыстырады.', 'medium');
}
// displacement of a metal from a salt solution: active (not reacting with water) metal displaces a less active one
const MID = ['Mg', 'Al', 'Mn', 'Zn', 'Cr', 'Fe', 'Ni', 'Sn', 'Pb', 'Cu', 'Hg', 'Ag', 'Au'];
const DISP = ['Zn', 'Fe', 'Ni', 'Sn', 'Pb', 'Cu'];
const SALT: Record<string, string> = { Cu: 'CuSO4', Ag: 'AgNO3', Pb: 'Pb(NO3)2', Ni: 'NiSO4', Sn: 'SnCl2', Fe: 'FeSO4', Zn: 'ZnSO4', Hg: 'Hg(NO3)2' };
for (const [target, salt] of Object.entries(SALT)) {
  const can = DISP.filter((m) => pos(m) < pos(target));
  const cannot = MID.filter((m) => pos(m) > pos(target));
  for (const m of can) {
    const wrong = [...cannot, target === 'Fe' || target === 'Zn' ? 'Cu' : 'Ag'].filter((x) => x !== m && pos(x) >= pos(target));
    if (wrong.length >= 3) b.add(T, `${sub(salt)} ерітіндісінен ${target}-ды ығыстыратын металл:`, m, wrong, `${m} кернеу қатарында ${target}-тан сол жақта тұр (белсендірек).`, 'medium');
  }
  for (const m of cannot.filter((x) => DISP.includes(x) || ['Ag', 'Au', 'Hg'].includes(x))) {
    const wrong = can;
    if (wrong.length >= 3) b.add(T, `${sub(salt)} ерітіндісімен әрекеттеспейтін металл:`, m, wrong, `${m} ${target}-тан белсенділігі төмен, оны ығыстыра алмайды.`, 'medium');
  }
}
for (let i = 0; i < 40; i++) {
  const pick = sample(METALS, 4, 'act' + i).sort((a, c) => pos(a) - pos(c));
  b.add(T, `Химиялық белсенділігі ең жоғары металл: ${pick.join(', ')}`, pick[0], pick.slice(1), `Кернеу қатарында сол жақта тұрған металл белсендірек: ${SERIES.join(', ')}.`, 'easy');
  b.add(T, `Химиялық белсенділігі ең төмен металл: ${pick.join(', ')}`, pick[3], pick.slice(0, 3), `Кернеу қатарында оң жақта тұрған металл белсенділігі төмен.`, 'easy');
}
// metals reacting with water at ordinary conditions
const WATER = ['Li', 'Na', 'K', 'Ca', 'Ba'];
for (const m of WATER) b.add(T, 'Қалыпты жағдайда сумен белсенді әрекеттесіп, сілті түзетін металл:', m, sample(['Cu', 'Ag', 'Fe', 'Zn', 'Pb', 'Ni', 'Sn', 'Au', 'Hg'], 3, m), `${m} — сілтілік/сілтілік жер металы, сумен әрекеттесіп сутек бөледі.`, 'easy');

// physical properties and records (Химия 9)
const RECORDS: [string, string][] = [
  ['ең жоғары электр өткізгіш металл', 'күміс (Ag)'], ['ең қиын балқитын металл', 'вольфрам (W)'], ['қалыпты жағдайда сұйық металл', 'сынап (Hg)'],
  ['ең жеңіл металл', 'литий (Li)'], ['ең созылғыш (иілгіш) металл', 'алтын (Au)'], ['ең қатты металл', 'хром (Cr)'], ['жер қыртысында ең көп таралған металл', 'алюминий (Al)'],
];
factPairs(b, T, RECORDS, { fwd: (a) => `${a[0].toUpperCase() + a.slice(1)}:`, rev: (v) => `${v} — бұл…`, match: 'Металл мен оның ерекше қасиетін сәйкестендіріңіз:' });
// alloys
const ALLOYS: [string, string][] = [['болат', 'темір мен көміртек (C < 2%)'], ['шойын', 'темір мен көміртек (C > 2%)'], ['қола', 'мыс пен қалайы'], ['жез', 'мыс пен мырыш'], ['дюралюминий', 'алюминий, мыс, магний, марганец']];
factPairs(b, T, ALLOYS, { fwd: (a) => `${a[0].toUpperCase() + a.slice(1)} құймасының негізгі құрамы:`, rev: (v) => `Құрамы: ${v}. Бұл құйма:`, match: 'Құйма мен оның құрамын сәйкестендіріңіз:' });
// ores
const ORES: [string, string][] = [['гематит (қызыл теміртас)', 'Fe₂O₃'], ['магнетит (магнитті теміртас)', 'Fe₃O₄'], ['пирит', 'FeS₂'], ['сидерит', 'FeCO₃'], ['боксит', 'Al₂O₃·nH₂O'], ['мыс жылтыры', 'Cu₂S'], ['мырыш алдамшысы', 'ZnS'], ['галенит (қорғасын жылтыры)', 'PbS'], ['киноварь', 'HgS'], ['пиролюзит', 'MnO₂'], ['хромит (хромды теміртас)', 'FeO·Cr₂O₃'], ['малахит', '(CuOH)₂CO₃']];
factPairs(b, T, ORES, { fwd: (a) => `${a[0].toUpperCase() + a.slice(1)} кенінің (минералының) формуласы:`, rev: (v) => `Формуласы ${v} болатын кен (минерал):`, match: 'Кен мен формуласын сәйкестендіріңіз:', matchCount: 20 });
// metallurgy methods
const METHODS: [string, string][] = [
  ['Fe₂O₃ + 3CO → 2Fe + 3CO₂ (домна пеші)', 'пирометаллургия'], ['CuSO₄ + Fe → FeSO₄ + Cu (ерітіндіден ығыстыру)', 'гидрометаллургия'], ['2Al₂O₃ → 4Al + 3O₂ (балқыма электролизі)', 'электрометаллургия'],
  ['Cr₂O₃ + 2Al → 2Cr + Al₂O₃', 'алюминотермия'], ['WO₃ + 3H₂ → W + 3H₂O', 'сутекпен тотықсыздандыру'],
];
factPairs(b, T, METHODS, { fwd: (a) => `${a} — металл алудың қай әдісі?`, match: 'Реакция мен металл алу әдісін сәйкестендіріңіз:' });
const FACTS: [string, string, string[]][] = [
  ['Металдарға тән химиялық байланыс:', 'металдық', ['иондық', 'коваленттік полюссіз', 'сутектік', 'коваленттік полюсті']],
  ['Металдардың жалпы физикалық қасиеті:', 'электр және жылу өткізгіштік', ['мөлдірлік', 'морт сынғыштық', 'ұшқыштық', 'электр тогын өткізбеуі']],
  ['Химиялық реакцияларда металл атомдары:', 'электрон береді (тотықсыздандырғыш)', ['электрон қосып алады', 'тек тотықтырғыш', 'протон береді', 'тотығу дәрежесін өзгертпейді']],
  ['Шойынды болатқа айналдыру кезінде:', 'көміртек пен қоспалардың мөлшері азайтылады', ['көміртек мөлшері арттырылады', 'мыс қосылады', 'темір тотықтырылады', 'кремний мөлшері арттырылады']],
  ['Домна пешінде темірді тотықсыздандыратын негізгі зат:', 'көміртек(II) оксиді (CO)', ['сутек', 'алюминий', 'көміртек(IV) оксиді', 'оттек']],
  ['Металл коррозиясы дегеніміз:', 'металдың қоршаған орта әсерінен бұзылуы', ['металдың балқуы', 'металдың суда еруі', 'металдың құйма түзуі', 'металдың магниттелуі']],
  ['Темірді коррозиядан протекторлық қорғау үшін онымен жалғанатын металл:', 'мырыш', ['мыс', 'күміс', 'қорғасын', 'алтын']],
  ['Бейметалдарға тән қасиет:', 'тотықтырғыш қасиет басым', ['металдық жылтыр', 'жоғары электр өткізгіштік', 'иілгіштік', 'тек тотықсыздандырғыш']],
  ['Қалыпты жағдайда сұйық бейметалл:', 'бром', ['хлор', 'йод', 'күкірт', 'фосфор']],
  ['Ауаның көлемі бойынша ең көп құрамдас бөлігі:', 'азот', ['оттек', 'аргон', 'көмірқышқыл газ', 'сутек']],
];
for (const [q, a, w] of FACTS) b.add(T, q, a, w, `${a}.`, 'easy');
// non-metal or metal by element
for (const e of ELEMENTS.filter((x) => x.z <= 56 && x.group !== 18 && !['Ge', 'As', 'B', 'Si'].includes(x.sym))) {
  b.add(T, `${e.name[0].toUpperCase() + e.name.slice(1)} (${e.sym}) — металл ма, бейметалл ма?`, e.metal ? 'металл' : 'бейметалл', ['металл', 'бейметалл', 'инертті газ', 'металлоид емес, инертті'].filter((x) => x !== (e.metal ? 'металл' : 'бейметалл')),
    `${e.name}: ${e.metal ? 'металл' : 'бейметалл'}.`, 'easy');
}

stoichItems(b, T, [
  'Fe2O3 + 3CO = 2Fe + 3CO2', 'Fe3O4 + 4CO = 3Fe + 4CO2', 'WO3 + 3H2 = W + 3H2O', 'Cr2O3 + 2Al = Al2O3 + 2Cr', '2ZnS + 3O2 = 2ZnO + 2SO2', 'ZnO + C = Zn + CO',
  'CuO + C = Cu + CO', '2Al2O3 = 4Al + 3O2', 'Fe + CuSO4 = FeSO4 + Cu', '3MnO2 + 4Al = 2Al2O3 + 3Mn', 'CuO + H2 = Cu + H2O', 'Fe2O3 + 2Al = Al2O3 + 2Fe',
], 2);

export const questions = b.out;
