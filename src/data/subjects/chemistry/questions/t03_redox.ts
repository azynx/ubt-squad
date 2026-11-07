import { createBank, fmt, sample } from '../lib/bank';
import { EL, oxState, signed, sub, sup } from '../lib/chem';
import { coefficientItems } from '../lib/stoich';

// Topic 03: oxidation states, oxidising/reducing agents, electron balance, electrolysis
// (Химия 9, 10 — Оспанова т.б.). Oxidation states are computed from fixed states of the others.
const T = 'chemistry@2026/topic/03';
const b = createBank('chemistry_t03');

// [formula, element, overrides of fixed states]
const COMPOUNDS: [string, string, Record<string, number>?][] = [
  ['KMnO4', 'Mn'], ['K2MnO4', 'Mn'], ['MnO2', 'Mn'], ['MnO', 'Mn'], ['Mn2O7', 'Mn'], ['MnCl2', 'Mn', { Cl: -1 }],
  ['K2Cr2O7', 'Cr'], ['K2CrO4', 'Cr'], ['Cr2O3', 'Cr'], ['CrO3', 'Cr'], ['CrCl3', 'Cr', { Cl: -1 }], ['CrO', 'Cr'],
  ['HNO3', 'N'], ['HNO2', 'N'], ['NO2', 'N'], ['NO', 'N'], ['N2O', 'N'], ['N2O5', 'N'], ['N2O3', 'N'], ['NH3', 'N'], ['N2H4', 'N'], ['NaNO2', 'N'], ['KNO3', 'N'], ['Mg3N2', 'N'], ['NH4Cl', 'N', { Cl: -1 }],
  ['H2SO4', 'S'], ['H2SO3', 'S'], ['SO2', 'S'], ['SO3', 'S'], ['H2S', 'S'], ['Na2S', 'S'], ['Na2SO3', 'S'], ['K2SO4', 'S'], ['Na2S2O3', 'S'], ['Al2S3', 'S'],
  ['H3PO4', 'P'], ['P2O5', 'P'], ['P2O3', 'P'], ['PH3', 'P'], ['Ca3P2', 'P'], ['H3PO3', 'P'], ['Na3PO4', 'P'], ['PCl5', 'P', { Cl: -1 }], ['PCl3', 'P', { Cl: -1 }],
  ['HClO', 'Cl'], ['HClO2', 'Cl'], ['HClO3', 'Cl'], ['HClO4', 'Cl'], ['KClO3', 'Cl'], ['Cl2O7', 'Cl'], ['NaClO', 'Cl'], ['Cl2O', 'Cl'], ['KClO4', 'Cl'], ['HCl', 'Cl'], ['ClO2', 'Cl'],
  ['CO', 'C'], ['CO2', 'C'], ['CH4', 'C'], ['CaC2', 'C'], ['Al4C3', 'C'], ['H2CO3', 'C'], ['Na2CO3', 'C'], ['CH3OH', 'C'], ['HCOOH', 'C'], ['HCHO', 'C'], ['CCl4', 'C', { Cl: -1 }],
  ['Fe2O3', 'Fe'], ['FeO', 'Fe'], ['K2FeO4', 'Fe'], ['FeCl3', 'Fe', { Cl: -1 }], ['Fe(OH)2', 'Fe'], ['Fe(OH)3', 'Fe'],
  ['Cu2O', 'Cu'], ['CuO', 'Cu'], ['Cu(OH)2', 'Cu'], ['SiO2', 'Si'], ['SiH4', 'Si'], ['Na2SiO3', 'Si'], ['Mg2Si', 'Si'],
  ['H2O2', 'O', { H: 1 }], ['Na2O2', 'O'], ['OF2', 'O'], ['BaO2', 'O'], ['NaH', 'H'], ['CaH2', 'H'], ['H3BO3', 'B'], ['Na2B4O7', 'B'],
  ['HBrO3', 'Br'], ['KBrO3', 'Br'], ['HIO3', 'I'], ['KIO4', 'I'], ['H2SeO4', 'Se'], ['SeO2', 'Se'], ['SnO2', 'Sn'], ['PbO2', 'Pb'], ['PbO', 'Pb'], ['H2CrO4', 'Cr'], ['V2O5', 'V'], ['TiO2', 'Ti'],
];
// O, H as targets need their usual partner fixed; formulas with them are handled by oxState overrides
const states = COMPOUNDS.map(([f, el, fix]) => {
  const v = el === 'O' ? oxState(f, 'O', fix ?? {}) : el === 'H' ? oxState(f, 'H') : oxState(f, el, fix ?? {});
  return { f, el, v };
}).filter((x) => Number.isInteger(x.v));

for (const { f, el, v } of states) {
  const wrong = [v + 1, v - 1, v + 2, v - 2, -v, v + 3].filter((x) => x !== v && Math.abs(x) <= 8).map(signed);
  b.add(T, `${sub(f)} қосылысындағы ${el} элементінің тотығу дәрежесі:`, signed(v), wrong,
    `Молекуладағы тотығу дәрежелерінің қосындысы 0-ге тең; осыдан ${el}: ${signed(v)}.`, 'easy');
}
// highest / lowest among compounds of the same element
const byEl = new Map<string, typeof states>();
for (const s of states) byEl.set(s.el, [...(byEl.get(s.el) ?? []), s]);
for (const [el, list] of byEl) {
  if (list.length < 4) continue;
  for (let i = 0; i < 10; i++) {
    const pick = sample(list, 4, el + i);
    const vals = pick.map((x) => x.v);
    for (const mode of ['max', 'min'] as const) {
      const target = mode === 'max' ? Math.max(...vals) : Math.min(...vals);
      if (vals.filter((x) => x === target).length > 1) continue;
      const right = pick.find((x) => x.v === target)!;
      b.add(T, `${el} элементінің тотығу дәрежесі ең ${mode === 'max' ? 'жоғары' : 'төмен'} болатын қосылыс:`, sub(right.f), pick.filter((x) => x !== right).map((x) => sub(x.f)),
        pick.map((x) => `${sub(x.f)}: ${signed(x.v)}`).join('; ') + '.', 'medium');
    }
  }
}
// oxidiser / reducer by the oxidation state relative to the element's range
const RANGE: Record<string, [number, number]> = { N: [-3, 5], S: [-2, 6], Cl: [-1, 7], C: [-4, 4], P: [-3, 5], Mn: [0, 7], Cr: [0, 6], Br: [-1, 7], I: [-1, 7] };
for (const { f, el, v } of states) {
  const r = RANGE[el];
  if (!r) continue;
  const role = v === r[1] ? 'тек тотықтырғыш' : v === r[0] ? 'тек тотықсыздандырғыш' : 'тотықтырғыш та, тотықсыздандырғыш та';
  b.add(T, `${sub(f)} қосылысы ${el} элементі есебінен тотығу-тотықсыздану реакцияларында қандай қасиет көрсетеді?`, role,
    ['тек тотықтырғыш', 'тек тотықсыздандырғыш', 'тотықтырғыш та, тотықсыздандырғыш та', 'тотығу-тотықсыздану қасиетін көрсетпейді'].filter((x) => x !== role),
    `${el}: тотығу дәрежесі ${signed(v)}, мүмкін аралық ${signed(r[0])}…${signed(r[1])}. Ең жоғары — тек тотықтырғыш, ең төмен — тек тотықсыздандырғыш, аралық — екеуі де.`, 'medium');
}
// electron transitions
const TRANS: [string, number, number][] = [];
for (const [el, [lo, hi]] of Object.entries(RANGE)) {
  const pts = [...new Set([lo, 0, hi, ...states.filter((s) => s.el === el).map((s) => s.v)])].sort((a, c) => a - c);
  for (const a of pts) for (const c of pts) if (a !== c) TRANS.push([el, a, c]);
}
const st = (el: string, v: number) => el + sup(v === 0 ? '0' : (v > 0 ? '+' : '-') + Math.abs(v));
for (const [el, a, c] of TRANS) {
  const d = Math.abs(c - a);
  const proc = c > a ? 'тотығу' : 'тотықсыздану';
  const verb = c > a ? 'береді' : 'қосып алады';
  b.add(T, `${st(el, a)} → ${st(el, c)} үдерісінде неше электрон ауысады және бұл қандай үдеріс?`, `${d} e⁻ ${verb}, ${proc}`,
    [`${d} e⁻ ${c > a ? 'қосып алады' : 'береді'}, ${c > a ? 'тотықсыздану' : 'тотығу'}`, `${d + 1} e⁻ ${verb}, ${proc}`, `${Math.abs(a + c) || d + 2} e⁻ ${verb}, ${proc}`, `${d} e⁻ ${verb}, ${c > a ? 'тотықсыздану' : 'тотығу'}`],
    `Тотығу дәрежесі ${c > a ? 'артады' : 'кемиді'}: ${signed(a)} → ${signed(c)}, ${d} электрон ${verb} — ${proc}.`, 'medium');
}

// balanced redox equations (each checked for atom balance)
const REDOX = [
  '3Cu + 8HNO3 = 3Cu(NO3)2 + 2NO + 4H2O', 'Cu + 4HNO3 = Cu(NO3)2 + 2NO2 + 2H2O', 'Cu + 2H2SO4 = CuSO4 + SO2 + 2H2O',
  'MnO2 + 4HCl = MnCl2 + Cl2 + 2H2O', '2KMnO4 + 16HCl = 2KCl + 2MnCl2 + 5Cl2 + 8H2O', 'K2Cr2O7 + 14HCl = 2KCl + 2CrCl3 + 3Cl2 + 7H2O',
  '4NH3 + 5O2 = 4NO + 6H2O', '4NH3 + 3O2 = 2N2 + 6H2O', '2H2S + 3O2 = 2SO2 + 2H2O', '2H2S + SO2 = 3S + 2H2O',
  '4FeS2 + 11O2 = 2Fe2O3 + 8SO2', 'Fe2O3 + 3CO = 2Fe + 3CO2', '2Al + Fe2O3 = Al2O3 + 2Fe', 'Cr2O3 + 2Al = Al2O3 + 2Cr',
  '2KClO3 = 2KCl + 3O2', '2KMnO4 = K2MnO4 + MnO2 + O2', '2KNO3 = 2KNO2 + O2', '4P + 5O2 = 2P2O5', 'Zn + 2HCl = ZnCl2 + H2',
  '2Fe + 3Cl2 = 2FeCl3', 'Cl2 + 2KI = 2KCl + I2', '8Al + 3Fe3O4 = 4Al2O3 + 9Fe', '4Zn + 10HNO3 = 4Zn(NO3)2 + NH4NO3 + 3H2O',
  '4Mg + 10HNO3 = 4Mg(NO3)2 + N2O + 5H2O', '5Mg + 12HNO3 = 5Mg(NO3)2 + N2 + 6H2O', 'C + 2H2SO4 = CO2 + 2SO2 + 2H2O', 'C + 4HNO3 = CO2 + 4NO2 + 2H2O',
  'S + 2HNO3 = H2SO4 + 2NO', '2SO2 + O2 = 2SO3', 'N2 + 3H2 = 2NH3', 'WO3 + 3H2 = W + 3H2O', '2Mg + CO2 = 2MgO + C',
  '3MnO2 + 4Al = 2Al2O3 + 3Mn', 'CuO + H2 = Cu + H2O', '2NaI + Cl2 = 2NaCl + I2', '2NO + O2 = 2NO2', '3Fe + 2O2 = Fe3O4', '2Ag + 2H2SO4 = Ag2SO4 + SO2 + 2H2O',
];
coefficientItems(b, T, REDOX, 'medium');

// electrolysis of aqueous solutions with inert electrodes (activity series rule, Химия 10)
const CATHODE: Record<string, string> = { Li: 'H2', K: 'H2', Na: 'H2', Ca: 'H2', Ba: 'H2', Mg: 'H2', Al: 'H2', Zn: 'Zn, H2', Fe: 'Fe, H2', Ni: 'Ni, H2', Sn: 'Sn, H2', Pb: 'Pb, H2', Cu: 'Cu', Ag: 'Ag', Hg: 'Hg' };
const ANODE: Record<string, string> = { Cl: 'Cl2', Br: 'Br2', I: 'I2', SO4: 'O2', NO3: 'O2', F: 'O2' };
const SALTS: [string, string, string][] = [
  ['NaCl', 'Na', 'Cl'], ['KCl', 'K', 'Cl'], ['KBr', 'K', 'Br'], ['NaBr', 'Na', 'Br'], ['KI', 'K', 'I'], ['NaI', 'Na', 'I'], ['CaCl2', 'Ca', 'Cl'], ['BaCl2', 'Ba', 'Cl'], ['MgCl2', 'Mg', 'Cl'], ['AlCl3', 'Al', 'Cl'], ['LiCl', 'Li', 'Cl'],
  ['Na2SO4', 'Na', 'SO4'], ['K2SO4', 'K', 'SO4'], ['MgSO4', 'Mg', 'SO4'], ['NaNO3', 'Na', 'NO3'], ['KNO3', 'K', 'NO3'], ['Ca(NO3)2', 'Ca', 'NO3'], ['NaF', 'Na', 'F'], ['KF', 'K', 'F'],
  ['CuSO4', 'Cu', 'SO4'], ['CuCl2', 'Cu', 'Cl'], ['Cu(NO3)2', 'Cu', 'NO3'], ['CuBr2', 'Cu', 'Br'], ['AgNO3', 'Ag', 'NO3'], ['Hg(NO3)2', 'Hg', 'NO3'],
  ['ZnSO4', 'Zn', 'SO4'], ['ZnCl2', 'Zn', 'Cl'], ['FeSO4', 'Fe', 'SO4'], ['FeCl2', 'Fe', 'Cl'], ['NiSO4', 'Ni', 'SO4'], ['NiCl2', 'Ni', 'Cl'], ['SnCl2', 'Sn', 'Cl'], ['Pb(NO3)2', 'Pb', 'NO3'],
];
const prod = (x: string) => x.split(', ').map(sub).join(' және ');
const ALL_CAT = [...new Set(Object.values(CATHODE))];
const ALL_AN = [...new Set(Object.values(ANODE))];
for (const [f, m, a] of SALTS) {
  const c = CATHODE[m], an = ANODE[a];
  b.add(T, `${sub(f)} сулы ерітіндісін инертті электродтармен электролиздегенде катодта бөлінетін зат:`, prod(c), [...ALL_CAT.filter((x) => x !== c).map(prod), sub(m)].filter((x) => x !== prod(c)),
    `${m} кернеу қатарындағы орнына қарай катодта ${prod(c)} бөлінеді.`, 'medium');
  b.add(T, `${sub(f)} сулы ерітіндісін инертті электродтармен электролиздегенде анодта бөлінетін зат:`, sub(an), [...ALL_AN.filter((x) => x !== an).map(sub), 'H₂', 'SO₂'],
    an === 'O2' ? 'Оттекті қышқыл қалдықтары мен F⁻ тотықпайды — су тотығып, O₂ бөлінеді.' : `Оттексіз қышқыл қалдығы ${a}⁻ тотығады — ${sub(an)} бөлінеді.`, 'medium');
  if (['Cl', 'Br', 'I'].includes(a) && ['Li', 'Na', 'K', 'Ca', 'Ba', 'Mg'].includes(m)) b.add(T, `${sub(f)} балқымасын электролиздегенде катодта бөлінетін зат:`, m, [prod(c) === m ? 'H₂' : prod(c), 'H₂', 'O₂', sub(an)].filter((x) => x !== m),
    `Балқымада тек ${m}-иондары тотықсызданады: катодта ${m}.`, 'easy');
}
for (const pair of [['H2', 'Cl2'], ['H2', 'O2'], ['Cu', 'O2'], ['Cu', 'Cl2'], ['Ag', 'O2'], ['H2', 'Br2'], ['H2', 'I2']]) {
  const right = SALTS.filter(([, m, a]) => CATHODE[m] === pair[0] && ANODE[a] === pair[1]);
  const wrong = SALTS.filter(([, m, a]) => !(CATHODE[m] === pair[0] && ANODE[a] === pair[1]));
  for (const [f] of right) b.add(T, `Сулы ерітіндісін электролиздегенде катодта ${sub(pair[0])}, анодта ${sub(pair[1])} бөлінетін тұз:`, sub(f), sample(wrong, 3, f + pair.join()).map((x) => sub(x[0])),
    `${sub(f)}: катодта ${sub(pair[0])}, анодта ${sub(pair[1])}.`, 'hard');
}
// Faraday's law m = M·I·t / (z·F), F = 96500 Кл/моль
const FMET: [string, number][] = [['Cu', 2], ['Ag', 1], ['Zn', 2], ['Ni', 2]];
for (const [m, z] of FMET) for (const I of [2, 4, 5, 10]) for (const t of [965, 1930, 3860, 9650]) {
  const mass = (EL[m].ar * I * t) / (z * 96500);
  b.add(T, `${m}-тұзының ерітіндісін ${I} А ток күшімен ${t} с электролиздегенде катодта қанша грамм ${m} бөлінеді? (F = 96500 Кл/моль, ${m}${sup(z > 1 ? z + '+' : '+')})`, `${fmt(mass, 3)} г`,
    [mass * z, mass / 2, (EL[m].ar * I * t) / 96500 / (z === 1 ? 2 : 1), mass * 1.5, mass + 1].map((x) => `${fmt(x, 3)} г`),
    `m = M·I·t / (z·F) = ${EL[m].ar}·${I}·${t} / (${z}·96500) = ${fmt(mass, 3)} г.`, 'hard');
}
// facts
const FACTS: [string, string, string[]][] = [
  ['Тотықтырғыш дегеніміз —', 'электрон қосып алатын бөлшек', ['электрон беретін бөлшек', 'протон беретін бөлшек', 'тотығу дәрежесін арттыратын бөлшек', 'катализатор']],
  ['Тотығу дегеніміз —', 'электрон беру үдерісі', ['электрон қосып алу үдерісі', 'оттектің бөлінуі', 'тотығу дәрежесінің кемуі', 'протон қосып алу']],
  ['Электролиз кезінде катодта жүретін үдеріс:', 'тотықсыздану', ['тотығу', 'гидролиз', 'диссоциация', 'бейтараптану']],
  ['Электролиз кезінде анодта жүретін үдеріс:', 'тотығу', ['тотықсыздану', 'гидролиз', 'полимерлену', 'бейтараптану']],
  ['Жай заттардағы элементтердің тотығу дәрежесі:', '0', ['+1', '−1', '+2', 'топ нөміріне тең']],
  ['Алюминийді өнеркәсіпте алу әдісі:', 'Al₂O₃ балқымасын (криолитпен) электролиздеу', ['AlCl₃ ерітіндісін электролиздеу', 'Al₂O₃-ті көміртекпен тотықсыздандыру', 'Al₂O₃-ті сутекпен тотықсыздандыру', 'боксит ерітіндісін қыздыру']],
  ['Натрийді өнеркәсіпте алу әдісі:', 'NaCl балқымасын электролиздеу', ['NaCl ерітіндісін электролиздеу', 'Na₂O-ны көмірмен тотықсыздандыру', 'NaOH ерітіндісін қыздыру', 'Na₂CO₃-ті ыдырату']],
  ['NaCl ерітіндісін электролиздегенде ерітіндіде жиналатын зат:', 'NaOH', ['HCl', 'Na', 'NaClO₃', 'Na₂O']],
  ['CuSO₄ ерітіндісін электролиздегенде ерітіндіде жиналатын зат:', 'H₂SO₄', ['Cu(OH)₂', 'CuO', 'SO₂', 'H₂S']],
];
for (const [q, a, w] of FACTS) b.add(T, q, a, w, `${a}.`, 'easy');

export const questions = b.out;
