import { createBank, fmt, sample } from '../lib/bank';
import { checkReactions, eqText, sides, sub } from '../lib/chem';

// Topic 04: reaction rate (mass action law, van't Hoff rule) and chemical equilibrium
// (Le Chatelier principle, equilibrium constant) — Химия 9, 10 (Оспанова т.б.).
const T = 'chemistry@2026/topic/04';
const b = createBank('chemistry_t04');

// van't Hoff: v2/v1 = γ^(ΔT/10)
for (const g of [2, 3, 4]) for (const dt of [10, 20, 30, 40, 50]) {
  const k = g ** (dt / 10);
  b.add(T, `Реакцияның температуралық коэффициенті ${g}. Температураны ${dt}°C-қа арттырғанда реакция жылдамдығы неше есе артады?`, String(k),
    [g * dt / 10, dt / 10, g * dt, k * g, k / g].filter((x) => x !== k && x > 1).map((x) => fmt(x)), `v₂/v₁ = γ^(ΔT/10) = ${g}^${dt / 10} = ${k}.`, dt > 20 ? 'medium' : 'easy');
  b.add(T, `Реакцияның температуралық коэффициенті ${g}. Температураны ${dt}°C-қа төмендеткенде реакция жылдамдығы неше есе кемиді?`, String(k),
    [g * dt / 10, dt / 10, k * g, g + dt / 10].filter((x) => x !== k && x > 1).map((x) => fmt(x)), `v₁/v₂ = ${g}^${dt / 10} = ${k}.`, 'medium');
  for (const t0 of [20, 30, 40, 60]) {
    const t1 = t0 + dt;
    b.add(T, `γ = ${g}. ${t0}°C-та реакция ${k * 30} минутта аяқталады. ${t1}°C-та ол неше минутта аяқталады?`, `${fmt(30)} мин`,
      [k * 30 * g, (k * 30) / g, k * 30 - dt, (k * 30) / (dt / 10)].filter((x) => x > 0 && x !== 30).map((x) => `${fmt(x)} мин`),
      `Жылдамдық ${k} есе артады, уақыт ${k} есе кемиді: ${k * 30} / ${k} = 30 мин.`, 'hard');
  }
}
// unknown γ from rate ratio
for (const g of [2, 3, 4]) for (const dt of [20, 30, 40]) {
  const k = g ** (dt / 10);
  b.add(T, `Температураны ${dt}°C-қа арттырғанда реакция жылдамдығы ${k} есе артты. Температуралық коэффициент неге тең?`, String(g),
    [2, 3, 4, 5, k / 10, dt / 10].filter((x) => x !== g && x > 1).map((x) => fmt(x)), `γ^${dt / 10} = ${k} → γ = ${g}.`, 'hard');
}
// average rate v = Δc / Δt
for (const c1 of [0.8, 1, 1.2, 1.5, 2, 2.4, 3]) for (const c2 of [0.2, 0.4, 0.5, 0.6]) for (const t of [10, 20, 25, 40, 50]) {
  if (c2 >= c1) continue;
  const v = (c1 - c2) / t;
  b.add(T, `Әрекеттесуші заттың концентрациясы ${t} с ішінде ${fmt(c1)} моль/л-ден ${fmt(c2)} моль/л-ге дейін кеміді. Реакцияның орташа жылдамдығы (моль/(л·с)):`, fmt(v, 4),
    [c1 / t, c2 / t, (c1 + c2) / t, (c1 - c2) * t].map((x) => fmt(x, 4)), `v = Δc / Δt = (${fmt(c1)} − ${fmt(c2)}) / ${t} = ${fmt(v, 4)} моль/(л·с).`, 'medium');
}
// mass action law: v = k·[A]^a·[B]^b (gaseous / dissolved reactants; solids are not written)
const RATE: { eq: string; orders: [string, number][] }[] = [
  { eq: '2NO + O2 = 2NO2', orders: [['NO', 2], ['O2', 1]] },
  { eq: 'H2 + I2 = 2HI', orders: [['H2', 1], ['I2', 1]] },
  { eq: '2SO2 + O2 = 2SO3', orders: [['SO2', 2], ['O2', 1]] },
  { eq: 'N2 + 3H2 = 2NH3', orders: [['N2', 1], ['H2', 3]] },
  { eq: '2H2 + O2 = 2H2O', orders: [['H2', 2], ['O2', 1]] },
  { eq: 'CO + Cl2 = COCl2', orders: [['CO', 1], ['Cl2', 1]] },
  { eq: '2CO + O2 = 2CO2', orders: [['CO', 2], ['O2', 1]] },
  { eq: 'H2 + Cl2 = 2HCl', orders: [['H2', 1], ['Cl2', 1]] },
  { eq: 'C + O2 = CO2', orders: [['O2', 1]] },
  { eq: '2C + O2 = 2CO', orders: [['O2', 1]] },
  { eq: 'S + O2 = SO2', orders: [['O2', 1]] },
  { eq: '4HCl + O2 = 2H2O + 2Cl2', orders: [['HCl', 4], ['O2', 1]] },
];
checkReactions(RATE.map((r) => r.eq));
const rateLaw = (o: [string, number][]) => 'v = k·' + o.map(([f, n]) => `[${sub(f)}]${n > 1 ? sup(n) : ''}`).join('·');
const sup = (n: number) => ['', '', '²', '³', '⁴'][n];
for (const r of RATE) {
  const right = rateLaw(r.orders);
  const [l] = sides(r.eq);
  const wrongs = [
    'v = k·' + l.map((x) => `[${sub(x.f)}]`).join('·'),
    'v = k·' + l.map((x) => `[${sub(x.f)}]${x.k > 1 ? sup(x.k) : ''}`).join('·'),
    'v = k·' + sides(r.eq)[1].map((x) => `[${sub(x.f)}]${x.k > 1 ? sup(x.k) : ''}`).join('·'),
    'v = k·' + r.orders.map(([f, n]) => `[${sub(f)}]${n > 1 ? '' : '²'}`).join('·'),
  ];
  b.add(T, `${eqText(r.eq)} реакциясы үшін әрекеттесуші массалар заңының өрнегі:`, right, wrongs,
    `Қатты заттардың концентрациясы жазылмайды; дәреже көрсеткіштері — коэффициенттер: ${right}.`, 'medium');
  for (const [f, n] of r.orders) for (const k of [2, 3, 4]) {
    b.add(T, `${eqText(r.eq)} реакциясында ${sub(f)} концентрациясын ${k} есе арттырғанда тура реакцияның жылдамдығы неше есе артады?`, String(k ** n),
      [k, k * n, k ** (n + 1), n, k + n].filter((x) => x !== k ** n && x > 1).map(String), `${right}; ${k}${sup(n) || ''} = ${k ** n} есе.`, 'medium');
  }
  const total = r.orders.reduce((s, [, n]) => s + n, 0);
  for (const k of [2, 3]) {
    b.add(T, `${eqText(r.eq)} жүйесінде қысымды ${k} есе арттырғанда тура реакцияның жылдамдығы неше есе артады?`, String(k ** total),
      [k, k * total, k ** (total + 1), k ** Math.max(1, total - 1)].filter((x) => x !== k ** total).map(String), `Барлық газ концентрациясы ${k} есе артады: ${k}^${total} = ${k ** total}.`, 'hard');
    b.add(T, `${eqText(r.eq)} жүйесінің көлемін ${k} есе кемітсе, тура реакцияның жылдамдығы неше есе артады?`, String(k ** total),
      [k, k * total, k ** (total + 1), total].filter((x) => x !== k ** total && x > 1).map(String), `Көлем ${k} есе кемісе, концентрациялар ${k} есе артады: ${k}^${total} = ${k ** total}.`, 'hard');
  }
}

// Le Chatelier: [equation, ΔH sign (−1 exo, +1 endo, 0 unknown), gas moles left, gas moles right]
const EQ: [string, number, number, number][] = [
  ['N2 + 3H2 = 2NH3', -1, 4, 2], ['2SO2 + O2 = 2SO3', -1, 3, 2], ['N2 + O2 = 2NO', 1, 2, 2], ['CO + H2O = CO2 + H2', -1, 2, 2],
  ['2NO + O2 = 2NO2', -1, 3, 2], ['N2O4 = 2NO2', 1, 1, 2], ['CaCO3 = CaO + CO2', 1, 0, 1], ['C + CO2 = 2CO', 1, 1, 2],
  ['2CO + O2 = 2CO2', -1, 3, 2], ['CH4 + H2O = CO + 3H2', 1, 2, 4], ['PCl5 = PCl3 + Cl2', 1, 1, 2], ['4HCl + O2 = 2H2O + 2Cl2', -1, 5, 4],
  ['H2 + Cl2 = 2HCl', -1, 2, 2], ['2H2 + O2 = 2H2O', -1, 3, 2], ['CO + 2H2 = CH3OH', -1, 3, 1], ['C2H4 + H2 = C2H6', -1, 2, 1], ['H2 + I2 = 2HI', 0, 2, 2],
];
checkReactions(EQ.map((e) => e[0]));
const RIGHT = 'тура реакция бағытына (оңға)', LEFT = 'кері реакция бағытына (солға)', NONE = 'ығыспайды';
for (const [eq, dh, gl, gr] of EQ) {
  const shown = `${eqText(eq).replace('→', '⇄')}${dh ? `, ΔH ${dh < 0 ? '< 0' : '> 0'}` : ''}`;
  const changes: [string, string, string][] = [
    ['қысымды арттырғанда', gl > gr ? RIGHT : gl < gr ? LEFT : NONE, 'Қысым артқанда тепе-теңдік газ молекулалары аз жаққа ығысады.'],
    ['қысымды төмендеткенде', gl > gr ? LEFT : gl < gr ? RIGHT : NONE, 'Қысым кемігенде тепе-теңдік газ молекулалары көп жаққа ығысады.'],
    ['катализатор қосқанда', NONE, 'Катализатор тура және кері реакцияны бірдей жылдамдатады, тепе-теңдікті ығыстырмайды.'],
  ];
  if (dh) {
    changes.push(['температураны арттырғанда', dh > 0 ? RIGHT : LEFT, 'Температура артқанда тепе-теңдік эндотермиялық реакция бағытына ығысады.']);
    changes.push(['температураны төмендеткенде', dh > 0 ? LEFT : RIGHT, 'Температура төмендегенде тепе-теңдік экзотермиялық реакция бағытына ығысады.']);
  }
  const [l, r] = sides(eq);
  const solid = new Set(['C', 'CaCO3', 'CaO']);
  for (const x of l.filter((s) => !solid.has(s.f))) changes.push([`${sub(x.f)} концентрациясын арттырғанда`, RIGHT, 'Бастапқы заттың концентрациясы артса, тепе-теңдік оңға ығысады.']);
  for (const x of r.filter((s) => !solid.has(s.f))) {
    changes.push([`${sub(x.f)} концентрациясын арттырғанда`, LEFT, 'Өнімнің концентрациясы артса, тепе-теңдік солға ығысады.']);
    changes.push([`${sub(x.f)}-ты жүйеден шығарып отырғанда`, RIGHT, 'Өнімді жүйеден шығарса, тепе-теңдік оңға ығысады.']);
  }
  for (const [c, ans, why] of changes) {
    b.add(T, `${shown} жүйесінде ${c} тепе-теңдік қалай ығысады?`, ans, [RIGHT, LEFT, NONE, 'алдымен оңға, кейін солға'].filter((x) => x !== ans), why, 'medium');
  }
  const rightOnes = changes.filter((c) => c[1] === RIGHT).map((c) => c[0]);
  const others = changes.filter((c) => c[1] !== RIGHT).map((c) => c[0]);
  for (const c of rightOnes) {
    if (others.length < 3) break;
    b.add(T, `${shown} жүйесінде тепе-теңдікті оңға (өнім түзілу жағына) ығыстыратын жағдай:`, c, sample(others, 3, eq + c), changes.find((x) => x[0] === c)![2], 'medium');
  }
  if (rightOnes.length >= 2 && others.length >= 3) {
    b.addMulti(T, `${shown} жүйесінде тепе-теңдікті оңға ығыстыратын жағдайларды таңдаңыз:`, rightOnes.slice(0, 3), others, 'Ле Шателье принципі: жүйе сыртқы әсерді әлсірететін бағытқа ығысады.', 'hard');
  }
}
// equilibrium constant from equilibrium concentrations
const KC: [string, string[], number[], string[], number[]][] = [
  ['H2 + I2 = 2HI', ['H2', 'I2'], [1, 1], ['HI'], [2]], ['N2 + 3H2 = 2NH3', ['N2', 'H2'], [1, 3], ['NH3'], [2]], ['2SO2 + O2 = 2SO3', ['SO2', 'O2'], [2, 1], ['SO3'], [2]],
  ['CO + Cl2 = COCl2', ['CO', 'Cl2'], [1, 1], ['COCl2'], [1]], ['N2O4 = 2NO2', ['N2O4'], [1], ['NO2'], [2]], ['CO + H2O = CO2 + H2', ['CO', 'H2O'], [1, 1], ['CO2', 'H2'], [1, 1]],
];
const CONC = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 2];
for (const [eq, re, rk, pr, pk] of KC) {
  for (let i = 0; i < 18; i++) {
    const cr = sample(CONC, re.length, eq + i + 'r'), cp = sample(CONC, pr.length, eq + i + 'p');
    const K = cp.reduce((s, c, j) => s * c ** pk[j], 1) / cr.reduce((s, c, j) => s * c ** rk[j], 1);
    const conds = [...re.map((f, j) => `[${sub(f)}] = ${fmt(cr[j])}`), ...pr.map((f, j) => `[${sub(f)}] = ${fmt(cp[j])}`)].join(', ');
    const naive = cp.reduce((s, c) => s * c, 1) / cr.reduce((s, c) => s * c, 1);
    b.add(T, `${eqText(eq).replace('→', '⇄')} жүйесінде тепе-теңдік концентрациялар (моль/л): ${conds}. Тепе-теңдік константасы:`, fmt(K, 3),
      [naive, 1 / K, K * 2, K / 2].map((x) => fmt(x, 3)), `K = ${pr.map((f, j) => `[${sub(f)}]${pk[j] > 1 ? sup(pk[j]) : ''}`).join('·')} / ${re.map((f, j) => `[${sub(f)}]${rk[j] > 1 ? sup(rk[j]) : ''}`).join('·')} = ${fmt(K, 3)}.`, 'hard');
  }
}
// initial concentration from equilibrium (N2 + 3H2 ⇄ 2NH3)
for (const n2 of [0.5, 1, 1.5, 2]) for (const h2 of [1, 2, 3]) for (const nh3 of [0.4, 0.6, 0.8, 1]) {
  const n0 = n2 + nh3 / 2, h0 = h2 + (3 * nh3) / 2;
  b.add(T, `N₂ + 3H₂ ⇄ 2NH₃ жүйесінде тепе-теңдік концентрациялар: [N₂] = ${fmt(n2)}, [H₂] = ${fmt(h2)}, [NH₃] = ${fmt(nh3)} моль/л. Азоттың бастапқы концентрациясы:`, `${fmt(n0)} моль/л`,
    [n2 + nh3, n2, n2 + nh3 / 3, h0].map((x) => `${fmt(x)} моль/л`), `${fmt(nh3)} моль/л NH₃ түзілуге ${fmt(nh3 / 2)} моль/л N₂ жұмсалды: ${fmt(n2)} + ${fmt(nh3 / 2)} = ${fmt(n0)}.`, 'hard');
  b.add(T, `N₂ + 3H₂ ⇄ 2NH₃ жүйесінде тепе-теңдік концентрациялар: [N₂] = ${fmt(n2)}, [H₂] = ${fmt(h2)}, [NH₃] = ${fmt(nh3)} моль/л. Сутектің бастапқы концентрациясы:`, `${fmt(h0)} моль/л`,
    [h2 + nh3, h2 + nh3 / 2, h2 + 3 * nh3, n0].map((x) => `${fmt(x)} моль/л`), `${fmt(nh3)} моль/л NH₃ түзілуге ${fmt(1.5 * nh3)} моль/л H₂ жұмсалды: ${fmt(h2)} + ${fmt(1.5 * nh3)} = ${fmt(h0)}.`, 'hard');
}
// factors and classification
const FACTS: [string, string, string[]][] = [
  ['Химиялық реакция жылдамдығына әсер етпейтін фактор:', 'ыдыстың түсі', ['температура', 'концентрация', 'катализатор', 'заттың жанасу беті']],
  ['Гетерогенді реакция:', 'Zn + 2HCl → ZnCl₂ + H₂', ['H₂ + Cl₂ → 2HCl', '2NO + O₂ → 2NO₂', 'N₂ + 3H₂ → 2NH₃', 'HCl + NaOH → NaCl + H₂O']],
  ['Гомогенді реакция:', '2SO₂ + O₂ → 2SO₃', ['C + O₂ → CO₂', 'Fe + CuSO₄ → FeSO₄ + Cu', 'CaCO₃ → CaO + CO₂', 'Zn + H₂SO₄ → ZnSO₄ + H₂']],
  ['Реакцияны баяулататын заттар:', 'ингибиторлар', ['катализаторлар', 'промоторлар', 'ферменттер', 'тотықтырғыштар']],
  ['Биологиялық катализаторлар:', 'ферменттер', ['гормондар', 'витаминдер', 'ингибиторлар', 'липидтер']],
  ['Химиялық тепе-теңдік күйінде:', 'тура және кері реакциялардың жылдамдықтары тең', ['реакция тоқтайды', 'өнімдердің концентрациясы нөлге тең', 'тура реакция жылдамдығы ең жоғары', 'тек кері реакция жүреді']],
  ['Ле Шателье принципін тұжырымдаған:', 'А. Ле Шателье', ['Я. Вант-Гофф', 'К. Гульдберг', 'Д. Менделеев', 'С. Аррениус']],
  ['Температура 10°C-қа артқанда жылдамдық 2–4 есе артатынын анықтаған ереже:', 'Вант-Гофф ережесі', ['Ле Шателье принципі', 'Авогадро заңы', 'Гесс заңы', 'Марковников ережесі']],
  ['Экзотермиялық реакцияда:', 'жылу бөлінеді', ['жылу сіңіріледі', 'жылу өзгермейді', 'тек жарық бөлінеді', 'ΔH > 0']],
  ['Эндотермиялық реакция:', 'CaCO₃ → CaO + CO₂', ['C + O₂ → CO₂', 'CH₄ + 2O₂ → CO₂ + 2H₂O', 'H₂ + Cl₂ → 2HCl', '2H₂ + O₂ → 2H₂O']],
];
for (const [q, a, w] of FACTS) b.add(T, q, a, w, `${a}.`, 'easy');

export const questions = b.out;
