import { createBank, fmt, sample } from '../lib/bank';
import { EL, checkReactions, eqText, molar, sides, sub } from '../lib/chem';

// Topic 18: calculation problems — mass action law, parallel reactions, yield, kinetics, oleum,
// substitution on a metal plate, impurities, electrolysis. Every key is computed.
const T = 'chemistry@2026/topic/18';
const b = createBank('chemistry_t18');
const VM = 22.4;

// yield: practical = theoretical·η (given mass of the reactant)
const YIELD = checkReactions(['N2 + 3H2 = 2NH3', 'CaCO3 = CaO + CO2', '2SO2 + O2 = 2SO3', 'Fe2O3 + 3CO = 2Fe + 3CO2', 'C2H4 + H2O = C2H5OH', 'CH3COOH + C2H5OH = CH3COOC2H5 + H2O', 'C6H6 + HNO3 = C6H5NO2 + H2O', '4P + 5O2 = 2P2O5', 'CuO + H2 = Cu + H2O', 'Na2CO3 + 2HCl = 2NaCl + H2O + CO2']);
for (const eq of YIELD) {
  const [l, r] = sides(eq);
  const x = l[0], y = r[0];
  for (const n of [0.5, 1, 2, 3]) for (const eta of [60, 70, 75, 80, 85, 90]) {
    const mx = n * molar(x.f);
    const ny = (n * y.k) / x.k;
    const theo = y.gas ? ny * VM : ny * molar(y.f);
    const prac = (theo * eta) / 100;
    const unit = y.gas ? 'л' : 'г';
    b.add(T, `${eqText(eq)} реакциясы бойынша ${fmt(mx)} г ${sub(x.f)}-тан ${sub(y.f)} алынды. Өнім шығымы ${eta}% болса, ${y.gas ? 'көлемі (қ.ж., л)' : 'массасы (г)'}:`, `${fmt(prac)} ${unit}`,
      [theo, theo * (100 - eta) / 100, prac * 1.2, (n * (y.gas ? VM : molar(y.f)) * eta) / 100].map((v) => `${fmt(v)} ${unit}`),
      `Теориялық: ${fmt(theo)} ${unit}; практикалық = ${fmt(theo)}·${eta}/100 = ${fmt(prac)} ${unit}.`, 'medium');
    b.add(T, `${eqText(eq)} реакциясы бойынша ${fmt(mx)} г ${sub(x.f)}-тан ${fmt(prac)} ${unit} ${sub(y.f)} алынды. Өнімнің шығымы (%):`, `${eta}%`,
      [100 - eta, eta - 10, eta + 5, Math.round((prac / mx) * 100)].filter((v) => v > 0 && v <= 100 && v !== eta).map((v) => `${v}%`),
      `Теориялық ${fmt(theo)} ${unit}; η = ${fmt(prac)} / ${fmt(theo)} · 100% = ${eta}%.`, 'medium');
  }
}
// impurities: technical sample with ω(impurity)
const IMP: [string, string][] = [['CaCO3 = CaO + CO2', 'әктас'], ['Zn + 2HCl = ZnCl2 + H2', 'техникалық мырыш'], ['Fe + 2HCl = FeCl2 + H2', 'техникалық темір'], ['Mg + 2HCl = MgCl2 + H2', 'техникалық магний'], ['CaC2 + 2H2O = Ca(OH)2 + C2H2', 'техникалық кальций карбиді'], ['2Al + 6HCl = 2AlCl3 + 3H2', 'техникалық алюминий']];
for (const [eq, name] of IMP) {
  checkReactions([eq]);
  const [l, r] = sides(eq);
  const x = l[0], g = r.find((s) => s.gas)!;
  for (const m of [50, 100, 120, 200, 250, 400]) for (const w of [5, 10, 15, 20, 25]) {
    const pure = (m * (100 - w)) / 100;
    const V = (pure / molar(x.f)) * (g.k / x.k) * VM;
    b.add(T, `Құрамында ${w}% қоспасы бар ${m} г ${name} (${sub(x.f)}) реакцияға түсті: ${eqText(eq)}. Бөлінген ${sub(g.f)} көлемі (қ.ж., л):`, fmt(V),
      [(m / molar(x.f)) * (g.k / x.k) * VM, V * w / (100 - w), V * 2, V / 2].map((v) => fmt(v)),
      `Таза ${sub(x.f)}: ${m}·${100 - w}/100 = ${fmt(pure)} г; n = ${fmt(pure / molar(x.f), 3)} моль; V = ${fmt(V)} л.`, 'hard');
  }
}
// plate problems: M + salt → metal deposited; Δm = n·(M(dep)·k − M(plate))
const PLATES: [string, string, string, number][] = [['Fe', 'CuSO4', 'Cu', 1], ['Zn', 'CuSO4', 'Cu', 1], ['Cu', 'AgNO3', 'Ag', 2], ['Zn', 'AgNO3', 'Ag', 2], ['Fe', 'AgNO3', 'Ag', 2], ['Zn', 'Pb(NO3)2', 'Pb', 1], ['Mg', 'CuSO4', 'Cu', 1]];
for (const [p, salt, dep, k] of PLATES) {
  const d = EL[dep].ar * k - EL[p].ar;
  for (const n of [0.05, 0.1, 0.2, 0.25, 0.4, 0.5]) {
    const dm = n * d;
    const word = dm > 0 ? 'артты' : 'кеміді';
    b.add(T, `${p} пластинкасын ${sub(salt)} ерітіндісіне батырғанда оның массасы ${fmt(Math.abs(dm), 3)} г-ға ${word}. Пластинкаға бөлінген ${dep} массасы (г):`, fmt(n * k * EL[dep].ar, 3),
      [n * EL[dep].ar, Math.abs(dm), n * EL[p].ar, n * k * EL[dep].ar * 2].map((v) => fmt(v, 3)),
      `1 моль ${p} еріп, ${k} моль ${dep} бөлінгенде масса ${fmt(Math.abs(d))} г-ға ${word}; n(${p}) = ${fmt(Math.abs(dm), 3)} / ${fmt(Math.abs(d))} = ${fmt(n, 3)} моль; m(${dep}) = ${fmt(n * k * EL[dep].ar, 3)} г.`, 'hard');
    b.add(T, `${p} пластинкасын ${sub(salt)} ерітіндісіне батырғанда оның массасы ${fmt(Math.abs(dm), 3)} г-ға ${word}. Ерітіндіге өткен ${p} массасы (г):`, fmt(n * EL[p].ar, 3),
      [n * k * EL[dep].ar, Math.abs(dm), n * EL[p].ar * 2, n * EL[p].ar / 2].map((v) => fmt(v, 3)),
      `n(${p}) = ${fmt(Math.abs(dm), 3)} / ${fmt(Math.abs(d))} = ${fmt(n, 3)} моль; m = ${fmt(n * EL[p].ar, 3)} г.`, 'hard');
  }
}
// parallel reactions: mixture of two metals with HCl
const PAIRS: [string, number, string, number][] = [['Mg', 1, 'Zn', 1], ['Mg', 1, 'Al', 1.5], ['Zn', 1, 'Al', 1.5], ['Fe', 1, 'Al', 1.5], ['Mg', 1, 'Fe', 1], ['Zn', 1, 'Fe', 1]];
for (const [a, ka, c, kc] of PAIRS) for (const [na, nc] of [[0.1, 0.1], [0.1, 0.2], [0.2, 0.1], [0.2, 0.2], [0.3, 0.1], [0.1, 0.3], [0.5, 0.2], [0.2, 0.4]]) {
  const ma = na * EL[a].ar, mc = nc * EL[c].ar;
  const V = (na * ka + nc * kc) * VM;
  b.add(T, `${fmt(ma)} г ${a} және ${fmt(mc)} г ${c} қоспасы тұз қышқылының артық мөлшерімен әрекеттесті. Бөлінген сутектің көлемі (қ.ж., л):`, fmt(V),
    [(na + nc) * VM, V * 2, na * ka * VM, nc * kc * VM].map((v) => fmt(v)),
    `n(H₂) = ${fmt(na)}·${ka} + ${fmt(nc)}·${kc} = ${fmt(na * ka + nc * kc, 3)} моль; V = ${fmt(V)} л.`, 'hard');
  const w = (ma * 100) / (ma + mc);
  b.add(T, `${a} мен ${c} қоспасының ${fmt(ma + mc)} г-ы HCl-мен әрекеттескенде ${fmt(V)} л (қ.ж.) сутек бөлінді. Қоспадағы ${a}-дың массалық үлесі (%):`, fmt(w, 1),
    [100 - w, (na * 100) / (na + nc), w / 2, w + 10].filter((v) => v > 0 && v < 100).map((v) => fmt(v, 1)),
    `Теңдеулер жүйесі: x·${EL[a].ar} + y·${EL[c].ar} = ${fmt(ma + mc)}; ${ka}x + ${kc}y = ${fmt(V / VM, 3)} → x = ${fmt(na)}, y = ${fmt(nc)}; ω = ${fmt(w, 1)}%.`, 'hard');
}
// Cu does not react with HCl: mixture Zn/Fe/Mg + Cu
for (const a of ['Zn', 'Fe', 'Mg', 'Al']) for (const n of [0.1, 0.2, 0.3, 0.5]) for (const mcu of [3.2, 6.4, 12.8, 19.2]) {
  const k = a === 'Al' ? 1.5 : 1;
  const ma = n * EL[a].ar, V = n * k * VM;
  b.add(T, `${fmt(ma + mcu)} г ${a} мен мыс қоспасына тұз қышқылының артығын қосқанда ${fmt(V)} л (қ.ж.) сутек бөлінді. Қоспадағы мыстың массасы (г):`, fmt(mcu),
    [ma, ma + mcu - V, mcu * 2, (ma + mcu) / 2].map((v) => fmt(v)), `Мыс HCl-мен әрекеттеспейді. n(H₂) = ${fmt(n * k, 3)} моль → m(${a}) = ${fmt(ma)} г; m(Cu) = ${fmt(ma + mcu)} − ${fmt(ma)} = ${fmt(mcu)} г.`, 'hard');
}
// electrolysis: CuSO4 solution — volume of O2 per mass of Cu; NaCl solution — gases and NaOH
for (const mcu of [3.2, 6.4, 12.8, 16, 25.6, 32, 64]) {
  const n = mcu / 64;
  b.add(T, `CuSO₄ ерітіндісін электролиздегенде катодта ${fmt(mcu)} г мыс бөлінді. Анодта бөлінген оттектің көлемі (қ.ж., л):`, fmt((n / 2) * VM),
    [n * VM, n * VM * 2, (n / 4) * VM, mcu / 2].map((v) => fmt(v)), `2CuSO₄ + 2H₂O → 2Cu + O₂ + 2H₂SO₄; n(O₂) = ${fmt(n, 3)}/2 = ${fmt(n / 2, 3)} моль; V = ${fmt((n / 2) * VM)} л.`, 'hard');
}
for (const v of [1.12, 2.24, 4.48, 6.72, 11.2, 22.4]) {
  const n = v / VM;
  b.add(T, `NaCl ерітіндісін электролиздегенде катодта ${fmt(v)} л (қ.ж.) сутек бөлінді. Ерітіндіде түзілген NaOH массасы (г):`, fmt(n * 2 * 40),
    [n * 40, n * 4 * 40, n * 58.5, n * 2 * 58.5].map((x) => fmt(x)), `2NaCl + 2H₂O → H₂ + Cl₂ + 2NaOH; n(NaOH) = 2·${fmt(n, 3)} моль; m = ${fmt(n * 80)} г.`, 'hard');
  b.add(T, `NaCl ерітіндісін электролиздегенде катодта ${fmt(v)} л (қ.ж.) сутек бөлінді. Анодта бөлінген хлордың көлемі (қ.ж., л):`, fmt(v),
    [v * 2, v / 2, v * 1.5].map((x) => fmt(x)).concat(['0']), `2NaCl + 2H₂O → H₂ + Cl₂ + 2NaOH: H₂ мен Cl₂ көлемдері тең.`, 'medium');
}
// kinetics problems with temperature and time
for (const g of [2, 3]) for (const [t1, t2] of [[20, 50], [30, 60], [40, 80], [10, 40], [50, 70], [20, 60]]) for (const time of [2, 3, 5, 10]) {
  const k = g ** ((t2 - t1) / 10);
  const T1 = time * k;
  b.add(T, `${t1}°C-та реакция ${fmt(T1)} минутта аяқталады (γ = ${g}). ${t2}°C-та ол неше минутта аяқталады?`, `${fmt(time)} мин`,
    [T1 / g, T1 / ((t2 - t1) / 10), T1 * k, time * g].filter((v) => v !== time).map((v) => `${fmt(v)} мин`), `Жылдамдық ${g}^${(t2 - t1) / 10} = ${k} есе артады: ${fmt(T1)} / ${k} = ${fmt(time)} мин.`, 'hard');
}
// mass action: concentration after time (A → products), amount reacted
for (const c0 of [1, 1.5, 2, 3]) for (const v of [0.01, 0.02, 0.05]) for (const t of [10, 20, 30]) {
  const c = c0 - v * t;
  if (c <= 0) continue;
  b.add(T, `Заттың бастапқы концентрациясы ${fmt(c0)} моль/л, реакцияның орташа жылдамдығы ${fmt(v)} моль/(л·с). ${t} с өткеннен кейінгі концентрация (моль/л):`, fmt(c),
    [c0 + v * t, v * t, c0 - v, c / 2].filter((x) => x > 0).map((x) => fmt(x)), `c = c₀ − v·t = ${fmt(c0)} − ${fmt(v)}·${t} = ${fmt(c)} моль/л.`, 'medium');
}
// mass conservation / Avogadro: n, N, V, m conversions for common substances
const SUBST = ['H2', 'O2', 'N2', 'CO2', 'CH4', 'NH3', 'Cl2', 'SO2', 'H2S', 'HCl', 'CO', 'NO2', 'C2H6', 'C2H4', 'C3H8'];
for (const f of SUBST) {
  const M = molar(f);
  for (const n of sample([0.1, 0.2, 0.25, 0.5, 1.5, 2, 3, 4, 5], 4, f)) {
    b.add(T, `${fmt(n * M)} г ${sub(f)} газының қ.ж. көлемі (л):`, fmt(n * VM), [n * M / VM, n * VM * 2, (n * M) / 2, n * 22].map((x) => fmt(x)), `n = ${fmt(n * M)} / ${fmt(M)} = ${fmt(n)} моль; V = ${fmt(n)}·22,4 = ${fmt(n * VM)} л.`, 'easy');
    b.add(T, `${fmt(n * VM)} л (қ.ж.) ${sub(f)} газының массасы (г):`, fmt(n * M), [n * VM, M, n * M * 2, n * M / 2].map((x) => fmt(x)), `n = ${fmt(n * VM)} / 22,4 = ${fmt(n)} моль; m = ${fmt(n)}·${fmt(M)} = ${fmt(n * M)} г.`, 'easy');
    b.add(T, `${fmt(n * VM)} л (қ.ж.) ${sub(f)} құрамындағы молекулалар саны:`, `${fmt(n * 6.02, 3)}·10²³`, [n * 6.02 * 2, n, n * 6.02 / 2, n * 22.4].map((x) => `${fmt(x, 3)}·10²³`), `N = n·Nₐ = ${fmt(n)}·6,02·10²³.`, 'medium');
  }
}

export const questions = b.out;
