import { cap, createBank, fmt, sample, shuffle } from '../lib/bank';
import { ELEMENTS, EL, blockOf, config, configText, levels, sub, sup } from '../lib/chem';

// Topic 01: atom structure, isotopes, electron configuration, chemical bond, crystal lattices.
const T = 'chemistry@2026/topic/01';
const b = createBank('chemistry_t01');

// Real nuclides (Z, A) — stable isotopes and well-known radioactive ones.
const NUCLIDES: [string, number][] = [
  ['H', 1], ['H', 2], ['H', 3], ['He', 3], ['He', 4], ['Li', 6], ['Li', 7], ['Be', 9], ['B', 10], ['B', 11],
  ['C', 12], ['C', 13], ['C', 14], ['N', 14], ['N', 15], ['O', 16], ['O', 17], ['O', 18], ['F', 19], ['Ne', 20],
  ['Ne', 22], ['Na', 23], ['Mg', 24], ['Mg', 25], ['Mg', 26], ['Al', 27], ['Si', 28], ['Si', 29], ['Si', 30], ['P', 31],
  ['S', 32], ['S', 33], ['S', 34], ['Cl', 35], ['Cl', 37], ['Ar', 36], ['Ar', 40], ['K', 39], ['K', 40], ['K', 41],
  ['Ca', 40], ['Ca', 42], ['Ca', 44], ['Fe', 54], ['Fe', 56], ['Fe', 57], ['Cu', 63], ['Cu', 65], ['Zn', 64], ['Zn', 66],
  ['Br', 79], ['Br', 81], ['Ag', 107], ['Ag', 109], ['I', 127], ['Sr', 90], ['Cs', 137], ['Co', 59], ['Ni', 58], ['Mn', 55],
];
const nuc = (s: string, a: number) => `${sup(String(a))}${s}`;

// protons / neutrons / electrons
for (const [s, a] of NUCLIDES) {
  const e = EL[s];
  const n = a - e.z;
  b.add(T, `${nuc(s, a)} атомының ядросындағы нейтрондар саны:`, String(n), [a, e.z, a + e.z, n + 1, n - 1].filter((x) => x >= 0).map(String),
    `Нейтрондар саны N = A − Z = ${a} − ${e.z} = ${n}.`, 'easy');
  b.add(T, `${nuc(s, a)} атомындағы протондар, нейтрондар және электрондар саны:`, `p = ${e.z}, n = ${n}, e = ${e.z}`,
    [`p = ${n}, n = ${e.z}, e = ${n}`, `p = ${e.z}, n = ${a}, e = ${e.z}`, `p = ${a}, n = ${n}, e = ${a}`, `p = ${e.z}, n = ${n}, e = ${a}`],
    `Протон саны = электрон саны = Z = ${e.z}; нейтрон = ${a} − ${e.z} = ${n}.`, 'easy');
  b.add(T, `Ядросында ${e.z} протон және ${n} нейтрон бар атом:`, nuc(s, a),
    shuffle(NUCLIDES.filter(([x, y]) => !(x === s && y === a)), s + a).slice(0, 6).map(([x, y]) => nuc(x, y)),
    `Z = ${e.z} — ${e.name} (${s}); A = ${e.z} + ${n} = ${a}.`, 'medium');
}
// isotope pairs: same Z, different A
for (const s of [...new Set(NUCLIDES.map((x) => x[0]))]) {
  const iso = NUCLIDES.filter((x) => x[0] === s);
  if (iso.length < 2) continue;
  const others = NUCLIDES.filter((x) => x[0] !== s);
  for (let i = 0; i + 1 < iso.length; i++) {
    const pair = `${nuc(s, iso[i][1])} және ${nuc(s, iso[i + 1][1])}`;
    const pool = sample(others, 12, s + i);
    const wrong: string[] = [];
    for (let k = 0; k + 1 < pool.length; k += 2) if (pool[k][0] !== pool[k + 1][0]) wrong.push(`${nuc(...pool[k])} және ${nuc(...pool[k + 1])}`);
    b.add(T, 'Изотоптар жұбын көрсетіңіз:', pair, wrong, `Изотоптардың протон саны (Z) бірдей, массалық саны әртүрлі: екеуі де ${EL[s].name}.`, 'easy');
  }
}
// ions: electrons
const IONS: [string, number][] = [['Na', 1], ['K', 1], ['Li', 1], ['Mg', 2], ['Ca', 2], ['Ba', 2], ['Al', 3], ['Fe', 2], ['Fe', 3], ['Cu', 2], ['Zn', 2], ['Ag', 1],
  ['Cl', -1], ['Br', -1], ['I', -1], ['F', -1], ['O', -2], ['S', -2], ['N', -3], ['P', -3], ['H', -1], ['H', 1]];
const ionText = (s: string, c: number) => s + sup((Math.abs(c) > 1 ? String(Math.abs(c)) : '') + (c > 0 ? '+' : '-'));
for (const [s, c] of IONS) {
  const e = EL[s];
  const el = e.z - c;
  b.add(T, `${ionText(s, c)} ионындағы электрондар саны:`, String(el), [e.z, e.z + c, el + 1, el - 1, el + 2].filter((x) => x >= 0).map(String),
    `Атомда ${e.z} электрон; ${c > 0 ? `${c} электрон берсе` : `${-c} электрон қосып алса`}: ${e.z} ${c > 0 ? '−' : '+'} ${Math.abs(c)} = ${el}.`, 'easy');
}
// isoelectronic particles: ions with the same electron count as a noble gas
for (const gas of ['Ne', 'Ar']) {
  const zg = EL[gas].z;
  const same = IONS.filter(([s, c]) => EL[s].z - c === zg);
  const diff = IONS.filter(([s, c]) => EL[s].z - c !== zg);
  for (const [s, c] of same) {
    b.add(T, `${gas} атомымен электрондық құрылысы бірдей бөлшек:`, ionText(s, c), sample(diff, 5, gas + s + c).map(([x, y]) => ionText(x, y)),
      `${ionText(s, c)}: ${EL[s].z} − (${c}) = ${zg} электрон, ${gas}-да да ${zg} электрон.`, 'medium');
  }
}
// average relative atomic mass from isotope abundances
const MIX: [string, [number, number][]][] = [
  ['Cl', [[35, 75], [37, 25]]], ['B', [[10, 20], [11, 80]]], ['Cu', [[63, 73], [65, 27]]], ['Li', [[6, 7.5], [7, 92.5]]],
  ['Br', [[79, 50], [81, 50]]], ['Ga', [[69, 60], [71, 40]]], ['Ag', [[107, 52], [109, 48]]], ['Mg', [[24, 79], [25, 10], [26, 11]]],
];
for (const [s, iso] of MIX) {
  const ar = iso.reduce((t, [a, p]) => t + (a * p) / 100, 0);
  const desc = iso.map(([a, p]) => `${nuc(s, a)} (${fmt(p, 1)}%)`).join(', ');
  b.add(T, `Элемент изотоптарының үлесі: ${desc}. Орташа салыстырмалы атомдық массасы:`, fmt(ar, 2),
    [iso.reduce((t, [a]) => t + a, 0) / iso.length, iso[0][0], iso[iso.length - 1][0], ar + 0.5, ar - 0.4].map((x) => fmt(x, 2)),
    `Ar = ${iso.map(([a, p]) => `${a}·${fmt(p / 100, 3)}`).join(' + ')} = ${fmt(ar, 2)}.`, 'hard');
}
// hypothetical isotope mixtures (pure arithmetic, element named X)
for (const [a1, a2] of [[20, 22], [28, 30], [50, 52], [60, 62], [12, 14], [40, 44], [100, 102], [6, 8]]) {
  for (const p of [10, 20, 25, 30, 40, 60, 75, 80, 90]) {
    const ar = (a1 * p + a2 * (100 - p)) / 100;
    b.add(T, `X элементі екі изотоптан тұрады: ${sup(String(a1))}X (${p}%) және ${sup(String(a2))}X (${100 - p}%). X-тің орташа салыстырмалы атомдық массасы:`, fmt(ar, 2),
      [(a1 + a2) / 2, (a1 * (100 - p) + a2 * p) / 100, a1, a2, ar + 1].map((x) => fmt(x, 2)),
      `Ar = (${a1}·${p} + ${a2}·${100 - p}) / 100 = ${fmt(ar, 2)}.`, 'medium');
  }
}

// electron configurations, Z = 1…36
const Z36 = ELEMENTS.filter((e) => e.z <= 36);
for (const e of Z36) {
  const lv = levels(e.z);
  const others = Z36.filter((x) => x.z !== e.z && Math.abs(x.z - e.z) <= 4);
  b.add(T, `${cap(e.name)} (${e.sym}) атомының электрондық конфигурациясы:`, configText(e.z), others.map((x) => configText(x.z)),
    `Z = ${e.z}, электрондар саны ${e.z}: ${configText(e.z)}.`, e.z > 20 ? 'hard' : 'medium');
  b.add(T, `Электрондық конфигурациясы ${configText(e.z)} элемент:`, `${e.sym} (${e.name})`, others.map((x) => `${x.sym} (${x.name})`),
    `Электрондар саны ${e.z} → реттік нөмірі ${e.z}: ${e.name}.`, 'medium');
  b.add(T, `${e.sym} атомының энергетикалық деңгейлердегі электрондардың таралуы:`, lv.join(', '),
    [lv.slice().reverse().join(', '), levels(Math.max(1, e.z - 1)).join(', '), levels(e.z + 1).join(', '), [...lv.slice(0, -1), lv[lv.length - 1] + 2].join(', ')],
    `${e.name}: Z = ${e.z}, деңгейлер бойынша ${lv.join(', ')}.`, 'easy');
  const last = lv[lv.length - 1];
  b.add(T, `${cap(e.name)} атомының сыртқы энергетикалық деңгейіндегі электрондар саны:`, String(last),
    [1, 2, 3, 4, 5, 6, 7, 8].filter((x) => x !== last).map(String).slice(0, 5).reverse(),
    `${configText(e.z)} — сыртқы (${lv.length}-) деңгейде ${last} электрон.`, 'easy');
  const unpaired = config(e.z).reduce((t, [o, n]) => {
    const orbs = o[1] === 's' ? 1 : o[1] === 'p' ? 3 : 5;
    return t + (n <= orbs ? n : 2 * orbs - n);
  }, 0);
  b.add(T, `Негізгі күйдегі ${e.sym} атомындағы жұптаспаған электрондар саны:`, String(unpaired),
    [0, 1, 2, 3, 4, 5, 6].filter((x) => x !== unpaired).map(String).slice(0, 4),
    `${configText(e.z)}: Хунд ережесі бойынша жұптаспаған электрон ${unpaired}.`, 'hard');
  const block = blockOf(e.z);
  b.add(T, `${cap(e.name)} (${e.sym}) қай электрондық тұқымдасқа жатады?`, `${block}-элемент`, ['s-элемент', 'p-элемент', 'd-элемент', 'f-элемент'],
    `Соңғы электрон ${block}-орбитальға орналасады: ${configText(e.z)}.`, 'medium');
}
// number of orbitals / max electrons on a level
for (const n of [1, 2, 3, 4]) {
  b.add(T, `${n}-энергетикалық деңгейдегі электрондардың ең көп саны:`, String(2 * n * n), [n * n, 2 * n, n + 2, 4 * n, 2 * n * n + 2].map(String), `N = 2n² = 2·${n * n} = ${2 * n * n}.`, 'easy');
  b.add(T, `${n}-энергетикалық деңгейдегі орбитальдар саны:`, String(n * n), [2 * n * n, 2 * n, n, n + 1, n * n + 2].map(String), `Орбитальдар саны n² = ${n * n}.`, 'medium');
}
for (const [sub_, orbs] of [['s', 1], ['p', 3], ['d', 5], ['f', 7]] as const) {
  b.add(T, `${sub_}-деңгейшедегі орбитальдар саны:`, String(orbs), ['1', '3', '5', '7', '2'].filter((x) => x !== String(orbs)), `${sub_}: ${orbs} орбиталь, ең көбі ${2 * orbs} электрон.`, 'easy');
  b.add(T, `${sub_}-деңгейшеге сыятын электрондардың ең көп саны:`, String(2 * orbs), ['2', '6', '10', '14', '8'].filter((x) => x !== String(2 * orbs)), `Әр орбитальда 2 электрон: ${orbs}·2 = ${2 * orbs}.`, 'easy');
}

// chemical bond (facts from Химия 8, 10 — Оспанова т.б.)
const BONDS: [string, string][] = [
  ['NaCl', 'иондық'], ['KF', 'иондық'], ['CaO', 'иондық'], ['MgCl2', 'иондық'], ['Na2O', 'иондық'], ['K2S', 'иондық'], ['CaF2', 'иондық'], ['LiF', 'иондық'], ['BaCl2', 'иондық'], ['KBr', 'иондық'], ['NaF', 'иондық'], ['MgO', 'иондық'], ['KI', 'иондық'], ['CaCl2', 'иондық'],
  ['HCl', 'коваленттік полюсті'], ['H2O', 'коваленттік полюсті'], ['NH3', 'коваленттік полюсті'], ['H2S', 'коваленттік полюсті'], ['CO2', 'коваленттік полюсті'], ['CH4', 'коваленттік полюсті'], ['SO2', 'коваленттік полюсті'], ['HF', 'коваленттік полюсті'], ['HBr', 'коваленттік полюсті'], ['PH3', 'коваленттік полюсті'], ['CCl4', 'коваленттік полюсті'], ['SiO2', 'коваленттік полюсті'], ['NO', 'коваленттік полюсті'], ['HI', 'коваленттік полюсті'],
  ['H2', 'коваленттік полюссіз'], ['O2', 'коваленттік полюссіз'], ['N2', 'коваленттік полюссіз'], ['Cl2', 'коваленттік полюссіз'], ['F2', 'коваленттік полюссіз'], ['Br2', 'коваленттік полюссіз'], ['I2', 'коваленттік полюссіз'], ['O3', 'коваленттік полюссіз'], ['P4', 'коваленттік полюссіз'],
  ['Na', 'металдық'], ['Fe', 'металдық'], ['Cu', 'металдық'], ['Al', 'металдық'], ['Mg', 'металдық'], ['K', 'металдық'], ['Ca', 'металдық'], ['Zn', 'металдық'], ['Ag', 'металдық'],
];
const KINDS = ['иондық', 'коваленттік полюсті', 'коваленттік полюссіз', 'металдық'];
for (const [f, k] of BONDS) {
  b.add(T, `${sub(f)} затындағы химиялық байланыс түрі:`, k, [...KINDS, 'сутектік'].filter((x) => x !== k),
    k === 'иондық' ? 'Типтік металл мен типтік бейметалл арасында — иондық байланыс.' : k === 'металдық' ? 'Металдарда — металдық байланыс.' : k === 'коваленттік полюссіз' ? 'Бір бейметалдың атомдары арасында — коваленттік полюссіз байланыс.' : 'Электртерістілігі әртүрлі бейметалдар арасында — коваленттік полюсті байланыс.', 'easy');
}
for (const k of KINDS) {
  const right = BONDS.filter((x) => x[1] === k);
  const wrong = BONDS.filter((x) => x[1] !== k);
  for (const [f] of right) {
    b.add(T, `Байланысы ${k} болатын зат:`, sub(f), sample(wrong, 3, f + k).map((x) => sub(x[0])), `${sub(f)} — ${k} байланыс.`, 'easy');
  }
  for (let i = 0; i < 6; i++) {
    const r = sample(right, 3, k + i), w = sample(wrong, 3, k + 'w' + i);
    b.addMulti(T, `Химиялық байланысы ${k} болатын заттарды таңдаңыз:`, r.map((x) => sub(x[0])), w.map((x) => sub(x[0])), `${r.map((x) => sub(x[0])).join(', ')} — ${k}.`, 'medium');
  }
}
// crystal lattices
const LATTICE: [string, string][] = [
  ['ас тұзы NaCl', 'иондық'], ['кальций оксиді CaO', 'иондық'], ['калий фториді KF', 'иондық'], ['натрий гидроксиді NaOH', 'иондық'], ['калий нитраты KNO₃', 'иондық'],
  ['мұз H₂O', 'молекулалық'], ['құрғақ мұз CO₂', 'молекулалық'], ['йод I₂', 'молекулалық'], ['қант C₁₂H₂₂O₁₁', 'молекулалық'], ['қатты оттек O₂', 'молекулалық'], ['нафталин C₁₀H₈', 'молекулалық'],
  ['алмаз C', 'атомдық'], ['графит C', 'атомдық'], ['кремний Si', 'атомдық'], ['кварц SiO₂', 'атомдық'], ['бор B', 'атомдық'],
  ['темір Fe', 'металдық'], ['мыс Cu', 'металдық'], ['алюминий Al', 'металдық'], ['натрий Na', 'металдық'],
];
const LAT = ['иондық', 'молекулалық', 'атомдық', 'металдық'];
for (const [s, k] of LATTICE) {
  b.add(T, `Қатты күйдегі ${s} затының кристалдық торы:`, k, LAT.filter((x) => x !== k), `${s} — ${k} кристалдық тор.`, 'easy');
}
for (const k of LAT) for (const [s] of LATTICE.filter((x) => x[1] === k)) {
  b.add(T, `${k[0].toUpperCase() + k.slice(1)} кристалдық торлы зат:`, s, sample(LATTICE.filter((x) => x[1] !== k), 3, s).map((x) => x[0]), `${s} — ${k} тор.`, 'easy');
}
const LATPROP: [string, string][] = [['иондық', 'балқу температурасы жоғары, ерітіндісі мен балқымасы ток өткізеді'], ['молекулалық', 'балқу температурасы төмен, ұшқыш'], ['атомдық', 'өте қатты, балқу температурасы өте жоғары, суда ерімейді'], ['металдық', 'жылу мен электр тогын жақсы өткізеді, созылғыш']];
for (const [k, p] of LATPROP) {
  b.add(T, `${k[0].toUpperCase() + k.slice(1)} кристалдық торлы заттарға тән қасиет:`, p, LATPROP.filter((x) => x[0] !== k).map((x) => x[1]), `${k}: ${p}.`, 'medium');
}
// hybridization and geometry (Химия 10, Оспанова т.б.)
const HYB: [string, string, string, string][] = [
  ['CH4', 'sp³', 'тетраэдр', '109°28′'], ['NH3', 'sp³', 'үшбұрышты пирамида', '107°'], ['H2O', 'sp³', 'бұрыштық', '104,5°'],
  ['BF3', 'sp²', 'жазық үшбұрыш', '120°'], ['C2H4', 'sp²', 'жазық', '120°'], ['BeCl2', 'sp', 'сызықтық', '180°'],
  ['CO2', 'sp', 'сызықтық', '180°'], ['C2H2', 'sp', 'сызықтық', '180°'], ['C2H6', 'sp³', 'тетраэдрлік (әр көміртек)', '109°28′'],
];
for (const [f, h, g, a] of HYB) {
  b.add(T, `${sub(f)} молекуласындағы орталық атомның гибридтену түрі:`, h, ['sp', 'sp²', 'sp³', 'sp³d'].filter((x) => x !== h), `${sub(f)}: ${h}-гибридтену, пішіні — ${g}, бұрыш ${a}.`, 'medium');
  b.add(T, `${sub(f)} молекуласындағы валенттік бұрыш:`, a, ['180°', '120°', '109°28′', '107°', '104,5°'].filter((x) => x !== a), `${sub(f)}: ${h}, ${g}, ${a}.`, 'medium');
}
// sigma and pi bonds in simple molecules
const SIGMA: [string, number, number][] = [['N2', 1, 2], ['O2', 1, 1], ['CO2', 2, 2], ['HCN', 2, 2], ['C2H4', 5, 1], ['C2H2', 3, 2], ['C2H6', 7, 0], ['CH4', 4, 0], ['H2O', 2, 0], ['NH3', 3, 0], ['Cl2', 1, 0], ['HCOOH', 4, 1], ['C3H6', 8, 1], ['C3H4', 6, 2]];
for (const [f, s, p] of SIGMA) {
  const name = f === 'C3H6' ? 'пропен ' : f === 'C3H4' ? 'пропин ' : f === 'HCOOH' ? 'құмырсқа қышқылы ' : '';
  b.add(T, `${name}${sub(f)} молекуласындағы σ- және π-байланыстар саны:`, `${s}σ, ${p}π`,
    [`${s + p}σ, 0π`, `${s}σ, ${p + 1}π`, `${s - 1 > 0 ? s - 1 : s + 1}σ, ${p}π`, `${p}σ, ${s}π`, `${s + 1}σ, ${p}π`], `${sub(f)}: ${s} σ-байланыс, ${p} π-байланыс. Қос байланыс = 1σ + 1π, үш байланыс = 1σ + 2π.`, 'hard');
}
// valence by structure, electronegativity: more polar bond
const ENS = ELEMENTS.filter((e) => e.en && e.z <= 53 && e.group !== 18);
for (let i = 0; i < 60; i++) {
  const pick = sample(ENS.filter((e) => e.sym !== 'H'), 4, 'en' + i);
  const best = pick.reduce((a, c) => (c.en! > a.en! ? c : a));
  if (pick.filter((e) => e.en === best.en).length > 1) continue;
  b.add(T, `Электртерістілігі ең жоғары элемент: ${pick.map((e) => e.sym).join(', ')}`, best.sym, pick.filter((e) => e !== best).map((e) => e.sym),
    `Полинг шкаласы бойынша: ${pick.map((e) => `${e.sym} ${fmt(e.en!, 2)}`).join(', ')}.`, 'medium');
}
for (let i = 0; i < 40; i++) {
  const hal = sample(['F', 'Cl', 'Br', 'I', 'O'], 4, 'pol' + i);
  const best = hal.reduce((a, c) => (EL[c].en! > EL[a].en! ? c : a));
  const f = (x: string) => (x === 'O' ? 'H₂O' : `H${x}`);
  b.add(T, `Байланыстың полюстілігі ең жоғары молекула:`, f(best), hal.filter((x) => x !== best).map(f),
    `Полюстілік сутек пен элементтің электртерістілік айырымына тәуелді; ең электртеріс — ${best}.`, 'medium');
}
// matching blocks
for (let i = 0; i < 30; i++) {
  const pick = sample(BONDS, 8, 'm' + i);
  const kinds = new Map<string, string>();
  for (const [f, k] of pick) if (!kinds.has(k)) kinds.set(k, f);
  const pairs = [...kinds.entries()].slice(0, 4).map(([k, f]) => [sub(f), k] as [string, string]);
  if (pairs.length >= 3) b.addMatch(T, 'Зат пен химиялық байланыс түрін сәйкестендіріңіз:', pairs, pairs.map((p) => `${p[0]} — ${p[1]}`).join('; '), 'medium');
}
for (let i = 0; i < 20; i++) {
  const pick = sample(Z36, 3, 'cfg' + i);
  b.addMatch(T, 'Элемент пен электрондық конфигурацияны сәйкестендіріңіз:', pick.map((e) => [e.sym, configText(e.z)] as [string, string]), pick.map((e) => `${e.sym}: ${configText(e.z)}`).join('; '), 'hard');
}

export const questions = b.out;
