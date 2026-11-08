import { createBank, fmt, sample } from '../lib/bank';
import { molar, omega, sub } from '../lib/chem';
import { ALL, atoms } from '../lib/organic';

// Topic 19: finding the molecular formula from combustion products, mass fractions and gas
// density; plus yield, mixtures and kinetics in organic problems. Every key is computed.
const T = 'chemistry@2026/topic/19';
const b = createBank('chemistry_t19');
const POOL = ALL.filter((m) => m.n <= 6);
const near = (m: (typeof POOL)[number]) => POOL.filter((x) => x.molecular !== m.molecular && (x.series === m.series || Math.abs(molar(x.molecular) - molar(m.molecular)) <= 16));

for (const m of POOL) {
  const a = atoms(m.molecular);
  const M = molar(m.molecular);
  const wrong = near(m).map((x) => sub(x.molecular));
  // from combustion products of a given amount
  for (const n of sample([0.05, 0.1, 0.2, 0.25, 0.5], 2, m.molecular)) {
    const mass = n * M, co2 = n * a.C * 44, h2o = (n * a.H * 18) / 2;
    const nN = a.N ? `, ${fmt((n * a.N * 22.4) / 2, 3)} л азот` : '';
    b.add(T, `Массасы ${fmt(mass, 3)} г органикалық зат жанғанда ${fmt(co2, 3)} г CO₂, ${fmt(h2o, 3)} г H₂O${nN} түзілді. Заттың буының сутек бойынша тығыздығы ${fmt(M / 2, 2)}. Заттың молекулалық формуласы:`, sub(m.molecular), wrong,
      `M = 2·${fmt(M / 2, 2)} = ${fmt(M)}; n(зат) = ${fmt(n, 3)}; n(C) = ${fmt(co2 / 44, 3)}, n(H) = ${fmt((2 * h2o) / 18, 3)}${a.O ? '; қалған масса оттекке тиесілі' : ''} → ${sub(m.molecular)}.`, 'hard');
  }
  // from mass fractions and density
  const parts = ['C', 'H', 'O', 'N'].filter((e) => a[e]).map((e) => `${e} — ${fmt(omega(m.molecular, e), 2)}%`).join(', ');
  b.add(T, `Заттың құрамы: ${parts}. Буының сутек бойынша тығыздығы ${fmt(M / 2, 2)}. Молекулалық формуласы:`, sub(m.molecular), wrong,
    `M = ${fmt(M)}; атомдар саны = M·ω / Ar → ${sub(m.molecular)}.`, 'hard');
  b.add(T, `Заттың құрамы: ${parts}. Буының ауа бойынша тығыздығы ${fmt(M / 29, 3)}. Молекулалық формуласы:`, sub(m.molecular), wrong,
    `M = 29·${fmt(M / 29, 3)} ≈ ${fmt(M)}; атомдар саны = M·ω / Ar → ${sub(m.molecular)}.`, 'hard');
}
// alkane / alkene / alkyne from density only
for (const s of ['alkane', 'alkene', 'alkyne', 'alcohol', 'acid']) {
  const list = ALL.filter((x) => x.series === s);
  for (const m of list) {
    const M = molar(m.molecular);
    for (const [gas, Mg] of [['сутек', 2], ['гелий', 4], ['ауа', 29], ['оттек', 32]] as const) {
      b.add(T, `${list[0].general.replace('CₙH', 'CₙH')} жалпы формулалы заттың ${gas} бойынша тығыздығы ${fmt(M / Mg, 3)}. Заттың формуласы:`, sub(m.molecular), list.filter((x) => x !== m).map((x) => sub(x.molecular)),
        `M = ${Mg}·${fmt(M / Mg, 3)} = ${fmt(M)} → n = ${m.n}: ${sub(m.molecular)}.`, 'medium');
    }
  }
}
// volume of CO2 and number n of the homologue from combustion
for (const m of ALL.filter((x) => x.series === 'alkane' && x.n <= 6)) for (const v of [2.24, 4.48, 1.12]) {
  b.add(T, `Алканның ${fmt(v)} л (қ.ж.) жанғанда ${fmt(v * m.n)} л CO₂ түзілді. Алканның формуласы:`, sub(m.molecular), ALL.filter((x) => x.series === 'alkane' && x !== m && x.n <= 7).map((x) => sub(x.molecular)),
    `V(CO₂) / V(алкан) = ${m.n} → n = ${m.n}: ${sub(m.molecular)}.`, 'medium');
}
// mixtures of two gases: average molar mass → volume fraction
const GAS: [string, number][] = [['CH₄', 16], ['C₂H₆', 30], ['C₂H₄', 28], ['C₃H₈', 44], ['H₂', 2], ['CO₂', 44], ['N₂', 28], ['O₂', 32]];
for (let i = 0; i < GAS.length; i++) for (let j = i + 1; j < GAS.length; j++) {
  const [a, ma] = GAS[i], [c, mc] = GAS[j];
  if (ma === mc) continue;
  for (const x of [20, 25, 40, 50, 60, 75]) {
    const Mavg = (ma * x + mc * (100 - x)) / 100;
    b.add(T, `${a} мен ${c} қоспасының сутек бойынша тығыздығы ${fmt(Mavg / 2, 3)}. Қоспадағы ${a}-ның көлемдік үлесі (%):`, `${x}%`,
      [100 - x, x + 10, x - 10, 50].filter((v) => v > 0 && v < 100 && v !== x).map((v) => `${v}%`), `M(орт) = ${fmt(Mavg, 3)}; ${ma}·φ + ${mc}·(1 − φ) = ${fmt(Mavg, 3)} → φ = ${x}%.`, 'hard');
  }
}
// yield in organic syntheses
const SYN: [string, string, number, string, number][] = [['бензолдан', 'нитробензол', 78, 'C₆H₅NO₂', 123], ['этиленнен', 'этанол', 28, 'C₂H₅OH', 46], ['ацетиленнен (Кучеров)', 'сірке альдегиді', 26, 'CH₃CHO', 44], ['нитробензолдан', 'анилин', 123, 'C₆H₅NH₂', 93], ['сірке қышқылынан (этанолмен)', 'этилацетат', 60, 'CH₃COOC₂H₅', 88], ['кальций карбидінен', 'ацетилен (масса)', 64, 'C₂H₂', 26]];
for (const [from, prod, M1, f, M2] of SYN) for (const m of [39, 52, 78, 104, 156, 260, 312]) for (const eta of [70, 80, 90]) {
  const p = (m / M1) * M2 * eta / 100;
  b.add(T, `${m} г ${from} ${prod} (${f}) алынды, шығымы ${eta}%. Алынған өнімнің массасы (г):`, fmt(p), [(m / M1) * M2, p * 1.1, (m * eta) / 100, (m / M1) * M2 * (100 - eta) / 100].map((v) => fmt(v)),
    `n = ${m} / ${M1} = ${fmt(m / M1, 3)} моль; m(теор.) = ${fmt((m / M1) * M2)} г; ${eta}% → ${fmt(p)} г.`, 'hard');
}

export const questions = b.out;
