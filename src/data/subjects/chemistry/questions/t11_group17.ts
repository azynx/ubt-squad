import { createBank, factPairs, fmt, sample } from '../lib/bank';
import { omega, sub } from '../lib/chem';
import { stoichItems } from '../lib/stoich';

// Topic 11: group 17 (VII) — halogens and their compounds (Химия 9, 10).
const T = 'chemistry@2026/topic/11';
const b = createBank('chemistry_t11');
const HAL = ['F', 'Cl', 'Br', 'I'];
const NAME: Record<string, string> = { F: 'фтор', Cl: 'хлор', Br: 'бром', I: 'йод' };

const STATE: [string, string][] = [['фтор F₂', 'ашық сары газ'], ['хлор Cl₂', 'сарғыш-жасыл газ'], ['бром Br₂', 'қызыл-қоңыр сұйықтық'], ['йод I₂', 'қара-күлгін кристалдар']];
factPairs(b, T, STATE, { fwd: (a) => `Қалыпты жағдайда ${a} — агрегаттық күйі мен түсі:`, rev: (v) => `Қалыпты жағдайда «${v}» болатын галоген:`, match: 'Галоген мен оның қалыпты жағдайдағы күйін сәйкестендіріңіз:' });
const SILVER: [string, string][] = [['Cl⁻', 'ақ ірімшік тәрізді AgCl'], ['Br⁻', 'ақшыл-сары AgBr'], ['I⁻', 'сары AgI']];
factPairs(b, T, SILVER, { fwd: (a) => `${a} иондарына AgNO₃ ерітіндісін қосқанда түзілетін тұнба:`, rev: (v) => `AgNO₃-пен «${v}» тұнбасын беретін ион:`, match: 'Галогенид-ион мен күміс тұзы тұнбасын сәйкестендіріңіз:' });
// displacement: a halogen displaces the ones below it from their salts
for (const x of HAL) for (const y of HAL) {
  if (x === y || x === 'F') continue;
  for (const cat of ['K', 'Na']) {
    const can = HAL.indexOf(x) < HAL.indexOf(y);
    b.add(T, `${sub(x + '2')} мен ${cat}${y} ерітіндісі әрекеттесе ме?`, can ? `иә, ${sub(y + '2')} бөлінеді` : 'жоқ, реакция жүрмейді',
      [`иә, ${sub(y + '2')} бөлінеді`, 'жоқ, реакция жүрмейді', `иә, ${sub(x + '2')} бөлінеді`, `иә, H${y} түзіледі`].filter((o) => o !== (can ? `иә, ${sub(y + '2')} бөлінеді` : 'жоқ, реакция жүрмейді')),
      `Белсенді галоген (F > Cl > Br > I) белсенділігі төменін тұзынан ығыстырады; ${NAME[x]} ${can ? 'белсендірек' : 'белсенділігі төмен'}.`, 'medium');
  }
}
for (let i = 0; i < 12; i++) {
  const pick = sample(HAL, 3, 'h' + i).sort((a, c) => HAL.indexOf(a) - HAL.indexOf(c));
  b.add(T, `Тотықтырғыштық қасиеті ең күшті галоген: ${pick.join(', ')}`, pick[0], pick.slice(1).concat(['барлығы бірдей']), 'Топта жоғарыдан төмен тотықтырғыштық қасиет әлсірейді.', 'easy');
  b.add(T, `Сутекті қосылысының (HX) қышқылдық қасиеті ең күшті галоген: ${pick.join(', ')}`, 'H' + pick[pick.length - 1], pick.slice(0, -1).map((x) => 'H' + x).concat(['барлығы бірдей']), 'HF < HCl < HBr < HI: топта төмен қарай қышқылдық күшейеді.', 'medium');
}
const OXO: [string, string][] = [['HClO', '+1'], ['HClO₂', '+3'], ['HClO₃', '+5'], ['HClO₄', '+7']];
factPairs(b, T, OXO, { fwd: (a) => `${a} қышқылындағы хлордың тотығу дәрежесі:`, rev: (v) => `Хлордың тотығу дәрежесі ${v} болатын қышқыл:`, match: 'Қышқыл мен хлордың тотығу дәрежесін сәйкестендіріңіз:' });
const FACTS: [string, string, string[]][] = [
  ['Оттекті қышқылдардың ішіндегі ең күшті қышқыл:', 'HClO₄', ['HClO', 'HClO₂', 'HClO₃', 'H₂CO₃']],
  ['Шыныны ерітетін (балқытқыш) қышқыл:', 'HF', ['HCl', 'HBr', 'HI', 'HNO₃']],
  ['Йодқа сапалық реактив:', 'крахмал (көк түс)', ['лакмус', 'фенолфталеин', 'BaCl₂', 'Cu(OH)₂']],
  ['Тек −1 тотығу дәрежесін көрсететін галоген:', 'фтор', ['хлор', 'бром', 'йод', 'астат']],
  ['Хлорды зертханада алу:', 'MnO₂ немесе KMnO₄-ке концентрлі HCl әсері', ['NaCl-ді қыздыру', 'HCl-ді сумен араластыру', 'Cl₂O₇-ді ыдырату', 'KCl-ді күкірт қышқылымен сұйылту']],
  ['Хлорды өнеркәсіпте алу:', 'NaCl ерітіндісін немесе балқымасын электролиздеу', ['MnO₂-ге HCl әсер ету', 'HClO-ны ыдырату', 'KClO₃-ті қыздыру', 'хлорлы әкті ыдырату']],
  ['Хлорлы судың ағартқыш әсері түзілетін затқа байланысты:', 'HClO (атомдық оттек бөледі)', ['HCl', 'Cl₂O₇', 'NaCl', 'ClO₂']],
  ['Галогендер атомдарының сыртқы деңгейіндегі электрондар саны:', '7', ['1', '5', '6', '8']],
  ['Ағзада йод жетіспегенде зақымданатын без:', 'қалқанша без', ['ұйқы безі', 'бүйрек үсті безі', 'гипофиз', 'жыныс безі']],
  ['Тіс эмалін нығайту үшін тіс пастасына қосылатын элемент:', 'фтор', ['хлор', 'бром', 'йод', 'күкірт']],
  ['Асқазан сөлінің құрамындағы қышқыл:', 'тұз қышқылы HCl', ['күкірт қышқылы', 'азот қышқылы', 'сірке қышқылы', 'фосфор қышқылы']],
];
for (const [q, a, w] of FACTS) b.add(T, q, a, w, `${a}.`, 'easy');
for (const f of ['NaCl', 'KCl', 'HCl', 'CaCl2', 'AlCl3', 'FeCl3', 'KClO3', 'NaClO', 'Cl2O7', 'MgCl2', 'ZnCl2', 'BaCl2', 'CuCl2', 'NH4Cl', 'HClO4', 'KBr', 'NaBr', 'AgBr', 'KI', 'NaI', 'AgI', 'CaF2', 'NaF', 'HF', 'HBr', 'HI']) {
  const el = HAL.find((h) => new RegExp(h + '(?![a-z])').test(f))!;
  const w = omega(f, el);
  b.add(T, `${sub(f)} құрамындағы ${NAME[el]} элементінің массалық үлесі (%):`, fmt(w, 1), [100 - w, w / 2, w + 10, w * 0.8].filter((x) => x < 100).map((x) => fmt(x, 1)), `ω(${el}) = ${fmt(w, 1)}%.`, 'medium');
}
stoichItems(b, T, [
  'H2 + Cl2 = 2HCl', 'MnO2 + 4HCl = MnCl2 + Cl2 + 2H2O', '2NaCl + H2SO4 = Na2SO4 + 2HCl', 'Cl2 + 2KBr = 2KCl + Br2', 'Cl2 + 2KI = 2KCl + I2', 'AgNO3 + NaCl = AgCl + NaNO3',
  '2Fe + 3Cl2 = 2FeCl3', '2KMnO4 + 16HCl = 2KCl + 2MnCl2 + 5Cl2 + 8H2O', 'Br2 + 2NaI = 2NaBr + I2', 'Cl2 + 2NaOH = NaCl + NaClO + H2O', 'Zn + 2HCl = ZnCl2 + H2', 'Cu + Cl2 = CuCl2',
  '2Na + Cl2 = 2NaCl', 'CaF2 + H2SO4 = CaSO4 + 2HF', 'H2 + Br2 = 2HBr', 'AgNO3 + KBr = AgBr + KNO3', '2Al + 3Cl2 = 2AlCl3',
], 2);

export const questions = b.out;
