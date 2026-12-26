import { createBank, fmt, sample } from '../lib/bank';
import { molar, sub } from '../lib/chem';

// Topic 05: electrolytic dissociation, ionic equilibria, pH, hydrolysis of salts, solution
// concentration (Химия 8, 9, 10 — Оспанова т.б.; Усманова т.б.).
const T = 'chemistry@2026/topic/05';
const b = createBank('chemistry_t05');

// soluble salts: [formula, Kazakh name, base strong?, acid strong?, cation, n cations, anion, n anions]
const SALTS: [string, string, boolean, boolean, string, number, string, number][] = [
  ['NaCl', 'натрий хлориді', true, true, 'Na⁺', 1, 'Cl⁻', 1], ['KNO3', 'калий нитраты', true, true, 'K⁺', 1, 'NO₃⁻', 1], ['Na2SO4', 'натрий сульфаты', true, true, 'Na⁺', 2, 'SO₄²⁻', 1],
  ['KCl', 'калий хлориді', true, true, 'K⁺', 1, 'Cl⁻', 1], ['BaCl2', 'барий хлориді', true, true, 'Ba²⁺', 1, 'Cl⁻', 2], ['CaCl2', 'кальций хлориді', true, true, 'Ca²⁺', 1, 'Cl⁻', 2],
  ['NaNO3', 'натрий нитраты', true, true, 'Na⁺', 1, 'NO₃⁻', 1], ['K2SO4', 'калий сульфаты', true, true, 'K⁺', 2, 'SO₄²⁻', 1], ['Ba(NO3)2', 'барий нитраты', true, true, 'Ba²⁺', 1, 'NO₃⁻', 2],
  ['KBr', 'калий бромиді', true, true, 'K⁺', 1, 'Br⁻', 1], ['NaI', 'натрий йодиді', true, true, 'Na⁺', 1, 'I⁻', 1], ['LiCl', 'литий хлориді', true, true, 'Li⁺', 1, 'Cl⁻', 1],
  ['Na2CO3', 'натрий карбонаты', true, false, 'Na⁺', 2, 'CO₃²⁻', 1], ['K2CO3', 'калий карбонаты', true, false, 'K⁺', 2, 'CO₃²⁻', 1], ['Na2S', 'натрий сульфиді', true, false, 'Na⁺', 2, 'S²⁻', 1],
  ['K2S', 'калий сульфиді', true, false, 'K⁺', 2, 'S²⁻', 1], ['Na3PO4', 'натрий фосфаты', true, false, 'Na⁺', 3, 'PO₄³⁻', 1], ['K3PO4', 'калий фосфаты', true, false, 'K⁺', 3, 'PO₄³⁻', 1],
  ['CH3COONa', 'натрий ацетаты', true, false, 'Na⁺', 1, 'CH₃COO⁻', 1], ['CH3COOK', 'калий ацетаты', true, false, 'K⁺', 1, 'CH₃COO⁻', 1], ['Na2SO3', 'натрий сульфиті', true, false, 'Na⁺', 2, 'SO₃²⁻', 1],
  ['NaNO2', 'натрий нитриті', true, false, 'Na⁺', 1, 'NO₂⁻', 1], ['KNO2', 'калий нитриті', true, false, 'K⁺', 1, 'NO₂⁻', 1], ['Na2SiO3', 'натрий силикаты', true, false, 'Na⁺', 2, 'SiO₃²⁻', 1],
  ['NaF', 'натрий фториді', true, false, 'Na⁺', 1, 'F⁻', 1], ['K2SiO3', 'калий силикаты', true, false, 'K⁺', 2, 'SiO₃²⁻', 1],
  ['ZnCl2', 'мырыш хлориді', false, true, 'Zn²⁺', 1, 'Cl⁻', 2], ['CuSO4', 'мыс(II) сульфаты', false, true, 'Cu²⁺', 1, 'SO₄²⁻', 1], ['AlCl3', 'алюминий хлориді', false, true, 'Al³⁺', 1, 'Cl⁻', 3],
  ['FeCl3', 'темір(III) хлориді', false, true, 'Fe³⁺', 1, 'Cl⁻', 3], ['NH4Cl', 'аммоний хлориді', false, true, 'NH₄⁺', 1, 'Cl⁻', 1], ['(NH4)2SO4', 'аммоний сульфаты', false, true, 'NH₄⁺', 2, 'SO₄²⁻', 1],
  ['NH4NO3', 'аммоний нитраты', false, true, 'NH₄⁺', 1, 'NO₃⁻', 1], ['Al2(SO4)3', 'алюминий сульфаты', false, true, 'Al³⁺', 2, 'SO₄²⁻', 3], ['Fe2(SO4)3', 'темір(III) сульфаты', false, true, 'Fe³⁺', 2, 'SO₄²⁻', 3],
  ['CuCl2', 'мыс(II) хлориді', false, true, 'Cu²⁺', 1, 'Cl⁻', 2], ['Cu(NO3)2', 'мыс(II) нитраты', false, true, 'Cu²⁺', 1, 'NO₃⁻', 2], ['ZnSO4', 'мырыш сульфаты', false, true, 'Zn²⁺', 1, 'SO₄²⁻', 1],
  ['FeSO4', 'темір(II) сульфаты', false, true, 'Fe²⁺', 1, 'SO₄²⁻', 1], ['MgCl2', 'магний хлориді', false, true, 'Mg²⁺', 1, 'Cl⁻', 2], ['Pb(NO3)2', 'қорғасын(II) нитраты', false, true, 'Pb²⁺', 1, 'NO₃⁻', 2],
  ['Zn(NO3)2', 'мырыш нитраты', false, true, 'Zn²⁺', 1, 'NO₃⁻', 2], ['Al(NO3)3', 'алюминий нитраты', false, true, 'Al³⁺', 1, 'NO₃⁻', 3], ['FeCl2', 'темір(II) хлориді', false, true, 'Fe²⁺', 1, 'Cl⁻', 2],
  ['CrCl3', 'хром(III) хлориді', false, true, 'Cr³⁺', 1, 'Cl⁻', 3], ['MnSO4', 'марганец(II) сульфаты', false, true, 'Mn²⁺', 1, 'SO₄²⁻', 1], ['NiSO4', 'никель(II) сульфаты', false, true, 'Ni²⁺', 1, 'SO₄²⁻', 1],
];
const MEDIUM = (s: boolean, a: boolean) => (s && a ? 'бейтарап (pH = 7)' : s ? 'сілтілік (pH > 7)' : 'қышқылдық (pH < 7)');
const LITMUS = (s: boolean, a: boolean) => (s && a ? 'күлгін' : s ? 'көк' : 'қызыл');
const HYDRO = (s: boolean, a: boolean) => (s && a ? 'гидролизденбейді' : s ? 'анион бойынша' : 'катион бойынша');
const MEDIA = ['бейтарап (pH = 7)', 'сілтілік (pH > 7)', 'қышқылдық (pH < 7)'];

for (const [f, name, sb, sa, cat, nc, an, na] of SALTS) {
  const why = sb && sa ? 'Күшті негіз бен күшті қышқылдан түзілген тұз гидролизденбейді.' : sb ? 'Күшті негіз бен әлсіз қышқылдан түзілген — анион бойынша гидролиз, OH⁻ жиналады.' : 'Әлсіз негіз бен күшті қышқылдан түзілген — катион бойынша гидролиз, H⁺ жиналады.';
  b.add(T, `${name} (${sub(f)}) ерітіндісінің ортасы:`, MEDIUM(sb, sa), [...MEDIA.filter((x) => x !== MEDIUM(sb, sa)), 'әлсіз сілтілік, pH = 7'], why, 'easy');
  b.add(T, `${sub(f)} ерітіндісінде лакмус қандай түске боялады?`, LITMUS(sb, sa), ['күлгін', 'көк', 'қызыл', 'сары'].filter((x) => x !== LITMUS(sb, sa)), why, 'easy');
  b.add(T, `${sub(f)} тұзының гидролизі:`, HYDRO(sb, sa), ['гидролизденбейді', 'анион бойынша', 'катион бойынша', 'катион және анион бойынша толық'].filter((x) => x !== HYDRO(sb, sa)), why, 'medium');
  const ions = nc + na;
  b.add(T, `1 моль ${sub(f)} толық диссоциацияланғанда түзілетін иондардың жалпы зат мөлшері:`, `${ions} моль`, [1, 2, 3, 4, 5, 6].filter((x) => x !== ions).map((x) => `${x} моль`).slice(0, 5),
    `${sub(f)} → ${nc > 1 ? nc : ''}${cat} + ${na > 1 ? na : ''}${an}: барлығы ${ions} моль ион.`, 'easy');
  b.add(T, `${sub(f)} диссоциациясының теңдеуі:`, `${sub(f)} → ${nc > 1 ? nc : ''}${cat} + ${na > 1 ? na : ''}${an}`,
    [`${sub(f)} → ${na > 1 ? na : ''}${cat} + ${nc > 1 ? nc : ''}${an}`, `${sub(f)} → ${cat} + ${an}`, `${sub(f)} → ${nc + 1}${cat} + ${an}`, `${sub(f)} → ${cat} + ${na + 1}${an}`].filter((x, i, arr) => arr.indexOf(x) === i),
    `Катион: ${nc} × ${cat}, анион: ${na} × ${an}.`, 'medium');
}
// pick the salt with a given medium
for (const target of MEDIA) {
  const right = SALTS.filter(([, , sb, sa]) => MEDIUM(sb, sa) === target);
  const wrong = SALTS.filter(([, , sb, sa]) => MEDIUM(sb, sa) !== target);
  for (const r of right) {
    b.add(T, `Ерітіндісінің ортасы ${target} болатын тұз:`, sub(r[0]), sample(wrong, 3, r[0] + target).map((x) => sub(x[0])), `${sub(r[0])}: ${MEDIUM(r[2], r[3])}.`, 'medium');
  }
  for (let i = 0; i < 8; i++) {
    b.addMulti(T, `Ерітіндісінің ортасы ${target} болатын тұздарды таңдаңыз:`, sample(right, 3, target + i).map((x) => sub(x[0])), sample(wrong, 3, target + 'w' + i).map((x) => sub(x[0])), 'Тұздың қандай негіз бен қышқылдан түзілгенін анықтаңыз.', 'hard');
  }
}
for (let i = 0; i < 30; i++) {
  const pick = [SALTS.filter((s) => s[2] && s[3]), SALTS.filter((s) => s[2] && !s[3]), SALTS.filter((s) => !s[2] && s[3])].map((g, j) => sample(g, 1, `mt${i}${j}`)[0]);
  b.addMatch(T, 'Тұз бен оның ерітіндісінің ортасын сәйкестендіріңіз:', pick.map((s) => [sub(s[0]), MEDIUM(s[2], s[3])] as [string, string]), pick.map((s) => `${sub(s[0])} — ${MEDIUM(s[2], s[3])}`).join('; '), 'medium');
}
// strong and weak electrolytes
const STRONG = ['HCl', 'HNO3', 'H2SO4', 'HBr', 'HI', 'HClO4', 'NaOH', 'KOH', 'Ba(OH)2', 'LiOH', 'NaCl', 'KNO3', 'CuSO4'];
const WEAK = ['CH3COOH', 'H2CO3', 'H2S', 'HNO2', 'H2SO3', 'NH3·H2O', 'HF', 'H2SiO3', 'HCN', 'H2O'];
for (const s of STRONG) b.add(T, 'Күшті электролит:', sub(s), sample(WEAK, 3, s).map(sub), `${sub(s)} суда толық диссоциацияланады — күшті электролит.`, 'easy');
for (const w of WEAK) b.add(T, 'Әлсіз электролит:', sub(w), sample(STRONG, 3, w).map(sub), `${sub(w)} ішінара диссоциацияланады — әлсіз электролит.`, 'easy');
const NONEL = ['C₁₂H₂₂O₁₁ (сахароза)', 'C₂H₅OH (этанол)', 'C₆H₁₂O₆ (глюкоза)', 'O₂', 'CH₄', 'C₆H₆ (бензол)'];
for (const n of NONEL) b.add(T, 'Бейэлектролит:', n, sample([...STRONG, ...WEAK.slice(0, 5)], 3, n).map(sub), `${n} ерітіндісі мен балқымасы ток өткізбейді.`, 'easy');
// degree of dissociation α = n(dissociated)/n(total)
for (const total of [50, 100, 200, 250, 400, 500]) for (const pct of [2, 5, 10, 20, 25, 40, 60, 80]) {
  const d = (total * pct) / 100;
  b.add(T, `Электролиттің әрбір ${total} молекуласының ${d}-і иондарға ыдырады. Диссоциациялану дәрежесі:`, `${pct}%`, [total / d, 100 - pct, pct / 10, pct * 2].filter((x) => x !== pct).map((x) => `${fmt(x)}%`),
    `α = ${d} / ${total} · 100% = ${pct}%.`, 'easy');
}
// pH of strong acid / base
for (let n = 1; n <= 13; n++) {
  b.add(T, `HCl ерітіндісіндегі [H⁺] = 10⁻${sup(n)} моль/л. Ерітіндінің pH мәні:`, String(n), [14 - n, n + 1, n - 1, 10 * n].filter((x) => x !== n && x >= 0).map(String), `pH = −lg[H⁺] = ${n}.`, 'medium');
  b.add(T, `NaOH ерітіндісіндегі [OH⁻] = 10⁻${sup(n)} моль/л. Ерітіндінің pH мәні:`, String(14 - n), [n, 14 - n + 1, 14 - n - 1, 7].filter((x) => x !== 14 - n && x >= 0).map(String), `pOH = ${n}, pH = 14 − ${n} = ${14 - n}.`, 'medium');
}
for (const c of [0.1, 0.01, 0.001, 0.0001]) {
  const n = Math.round(-Math.log10(c));
  b.add(T, `${fmt(c, 4)} М HCl ерітіндісінің pH мәні:`, String(n), [14 - n, n + 1, n * 10, 7].filter((x) => x !== n).map(String), `[H⁺] = ${fmt(c, 4)} = 10⁻${sup(n)}; pH = ${n}.`, 'medium');
  b.add(T, `${fmt(c, 4)} М KOH ерітіндісінің pH мәні:`, String(14 - n), [n, 14 - n + 1, 7, 14].filter((x) => x !== 14 - n).map(String), `[OH⁻] = 10⁻${sup(n)}; pOH = ${n}; pH = ${14 - n}.`, 'medium');
}
function sup(n: number) { return [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join(''); }

// solution concentration: ω = m(solute)/m(solution); dilution; mixing; molarity
const SOLUTES = ['NaCl', 'KNO3', 'NaOH', 'CuSO4', 'H2SO4', 'KCl', 'Na2CO3', 'HCl', 'C6H12O6'];
for (const s of SOLUTES) {
  for (const [ms, mw] of [[10, 90], [20, 80], [15, 135], [25, 225], [30, 170], [40, 160], [5, 95], [12, 188], [50, 200], [8, 192], [36, 164], [45, 255]]) {
    const w = (ms * 100) / (ms + mw);
    b.add(T, `${ms} г ${sub(s)} ${mw} г суда ерітілді. Ерітіндідегі ${sub(s)}-тың массалық үлесі (%):`, fmt(w, 2), [(ms * 100) / mw, w * 2, 100 - w, ms].map((x) => fmt(x, 2)),
      `ω = m(зат) / m(ерітінді) = ${ms} / (${ms} + ${mw}) · 100% = ${fmt(w, 2)}%.`, 'easy');
  }
  for (const [m, w] of [[200, 10], [150, 20], [300, 5], [250, 8], [400, 15], [120, 25], [80, 40], [500, 2]]) {
    const ms = (m * w) / 100;
    b.add(T, `${w}%-дық ${m} г ${sub(s)} ерітіндісін дайындау үшін қажетті ${sub(s)} массасы:`, `${fmt(ms)} г`, [m - ms, (m * 100) / w, ms * 2, ms / 2].map((x) => `${fmt(x)} г`),
      `m(зат) = ${m} · ${w} / 100 = ${fmt(ms)} г.`, 'easy');
    for (const add of [50, 100, 200]) {
      const w2 = (ms * 100) / (m + add);
      b.add(T, `${w}%-дық ${m} г ${sub(s)} ерітіндісіне ${add} г су қосылды. Жаңа ерітіндідегі массалық үлес (%):`, fmt(w2, 2), [(ms * 100) / add, w / 2, (ms * 100) / m, w - (add * w) / 1000].map((x) => fmt(x, 2)),
        `m(зат) = ${fmt(ms)} г; m(ерітінді) = ${m + add} г; ω = ${fmt(w2, 2)}%.`, 'medium');
    }
  }
}
for (const [m1, w1, m2, w2] of [[100, 10, 200, 25], [200, 5, 300, 20], [150, 20, 50, 40], [250, 8, 250, 12], [100, 30, 400, 5], [300, 15, 200, 10], [120, 25, 80, 50], [400, 2, 100, 12]]) {
  const w = (m1 * w1 + m2 * w2) / (m1 + m2);
  b.add(T, `${w1}%-дық ${m1} г және ${w2}%-дық ${m2} г ерітінділер араластырылды. Алынған ерітіндідегі массалық үлес (%):`, fmt(w, 2), [(w1 + w2) / 2, w1 + w2, (m1 * w1 + m2 * w2) / 100, w + 2].map((x) => fmt(x, 2)),
    `ω = (${m1}·${w1} + ${m2}·${w2}) / (${m1} + ${m2}) = ${fmt(w, 2)}%.`, 'medium');
}
for (const s of ['NaOH', 'NaCl', 'H2SO4', 'KOH', 'HNO3', 'CuSO4', 'KCl']) {
  const M = molar(s);
  for (const [n, v] of [[0.5, 0.5], [0.2, 1], [1, 2], [0.1, 0.25], [0.4, 0.2], [2, 4]]) {
    const c = n / v, m = n * M;
    b.add(T, `${fmt(v)} л ерітіндіде ${fmt(m)} г ${sub(s)} бар (M = ${fmt(M)} г/моль). Ерітіндінің молярлық концентрациясы:`, `${fmt(c)} моль/л`, [m / v, n * v, c * 2, c / 2].map((x) => `${fmt(x)} моль/л`),
      `n = ${fmt(m)} / ${fmt(M)} = ${fmt(n)} моль; C = n / V = ${fmt(c)} моль/л.`, 'medium');
  }
}
// ionic equations
const IONIC: [string, string][] = [
  ['NaOH + HCl', 'H⁺ + OH⁻ → H₂O'], ['BaCl₂ + Na₂SO₄', 'Ba²⁺ + SO₄²⁻ → BaSO₄↓'], ['AgNO₃ + NaCl', 'Ag⁺ + Cl⁻ → AgCl↓'], ['Na₂CO₃ + 2HCl', 'CO₃²⁻ + 2H⁺ → H₂O + CO₂↑'],
  ['CuSO₄ + 2NaOH', 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓'], ['FeCl₃ + 3KOH', 'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓'], ['NH₄Cl + NaOH', 'NH₄⁺ + OH⁻ → NH₃↑ + H₂O'], ['Na₂S + 2HCl', 'S²⁻ + 2H⁺ → H₂S↑'],
  ['AgNO₃ + KBr', 'Ag⁺ + Br⁻ → AgBr↓'], ['CaCl₂ + Na₂CO₃', 'Ca²⁺ + CO₃²⁻ → CaCO₃↓'], ['ZnCl₂ + 2NaOH', 'Zn²⁺ + 2OH⁻ → Zn(OH)₂↓'], ['AlCl₃ + 3NaOH', 'Al³⁺ + 3OH⁻ → Al(OH)₃↓'],
];
for (const [mol, ion] of IONIC) b.add(T, `${mol} реакциясының қысқартылған иондық теңдеуі:`, ion, IONIC.filter((x) => x[1] !== ion).map((x) => x[1]).filter((_, i) => i % 3 === ion.length % 3), `Ерімейтін, газ немесе әлсіз электролит түзетін иондар ғана жазылады: ${ion}.`, 'medium');
for (const [mol, ion] of IONIC) b.add(T, `${ion} қысқартылған иондық теңдеуіне сәйкес келетін реакция:`, mol, IONIC.filter((x) => x[1] !== ion).map((x) => x[0]).slice(0, 7).reverse(), `${mol}: ${ion}.`, 'medium');

export const questions = b.out;
