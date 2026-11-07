import { Bank, Frac, MINUS, num, range, rng } from '../gen';
import { TABLE_VALUES, neg, rad, trigVal, type TrigFn } from '../trig';

// 03 Тригонометрия.
const b = new Bank('math_t03', 'math@2026/topic/03');
const FNS: TrigFn[] = ['sin', 'cos', 'tg', 'ctg'];
const CO: Record<TrigFn, TrigFn> = { sin: 'cos', cos: 'sin', tg: 'ctg', ctg: 'tg' };
const r = rng(303);
const degStr = (d: number) => `${num(d)}°`;

// 1. Values at table angles (degrees and radians)
const angles = range(-360, 720, 15).filter((d) => d % 30 === 0 || d % 45 === 0);
let k = 0;
for (const fn of FNS) for (const d of angles) {
  const v = trigVal(fn, d);
  if (v === null) continue;
  const co = trigVal(CO[fn], d) ?? '1';
  const ref = v.startsWith(MINUS) ? neg(v) : v;
  const others = TABLE_VALUES.filter((x) => x !== v && x !== neg(v));
  const other = others[k++ % others.length], other2 = others[(k + 3) % others.length];
  const diff = d >= 0 && d <= 90 ? 'easy' : d > 0 && d <= 360 ? 'medium' : 'hard';
  const asRad = k % 2 === 0 && d % 15 === 0;
  const arg = asRad ? `(${rad(d)})` : ` ${degStr(d)}`;
  b.add(`${fn}${arg} мәнін табыңыз.`, v, [neg(v), co, ref, other, other2],
    `${fn}${arg} = ${v}. Келтіру формулалары мен ширектегі таңба бойынша есептейміз.`, diff);
}

// 2. One function from another (Pythagorean triples) in a given quarter
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
const Q = [
  { name: '(0; π/2)', s: 1, c: 1 }, { name: '(π/2; π)', s: 1, c: -1 },
  { name: '(π; 3π/2)', s: -1, c: -1 }, { name: '(3π/2; 2π)', s: -1, c: 1 },
];
for (const [p, q, h] of TRIPLES) for (const [x, y] of [[p, q], [q, p]]) for (const qu of Q) {
  const s = new Frac(qu.s * x, h), c = new Frac(qu.c * y, h);
  const quarterHard = qu.s < 0 || qu.c < 0 ? 'medium' : 'easy';
  b.add(`sin α = ${s}, α ∈ ${qu.name} болса, cos α мәнін табыңыз.`, c, [c.neg(), s.neg(), new Frac(x, y)],
    `cos²α = 1 − sin²α = 1 − ${x * x}/${h * h} = ${y * y}/${h * h}. ${qu.name} аралығында cos α ${qu.c > 0 ? 'оң' : 'теріс'}, сондықтан cos α = ${c}.`, quarterHard);
  b.add(`cos α = ${c}, α ∈ ${qu.name} болса, sin α мәнін табыңыз.`, s, [s.neg(), c.neg(), new Frac(y, x)],
    `sin²α = 1 − cos²α = ${x * x}/${h * h}. ${qu.name} аралығында sin α ${qu.s > 0 ? 'оң' : 'теріс'}, сондықтан sin α = ${s}.`, quarterHard);
  b.add(`sin α = ${s}, α ∈ ${qu.name} болса, tg α мәнін табыңыз.`, s.div(c), [s.div(c).neg(), c.div(s), new Frac(x, h)],
    `cos α = ${c}, tg α = sin α / cos α = ${s.div(c)}.`, 'medium');
  b.add(`sin α = ${s}, α ∈ ${qu.name} болса, sin 2α мәнін табыңыз.`, s.mul(c).mul(2), [s.mul(c).mul(2).neg(), s.mul(2), s.mul(c)],
    `cos α = ${c}; sin 2α = 2 sin α cos α = 2·(${s})·(${c}) = ${s.mul(c).mul(2)}.`, 'hard');
  if (qu.s > 0) b.add(`cos α = ${c}, α ∈ ${qu.name} болса, cos 2α мәнін табыңыз.`, c.mul(c).sub(s.mul(s)), [s.mul(s).sub(c.mul(c)), c.mul(2), c.mul(c).add(s.mul(s)).add(1)],
    `cos 2α = cos²α − sin²α = ${new Frac(y * y, h * h)} − ${new Frac(x * x, h * h)} = ${c.mul(c).sub(s.mul(s))}.`, 'hard');
}

// 3. Expressions with squares of table values
const SQ: Record<string, Frac> = { '0': new Frac(0), '1/2': new Frac(1, 4), '√2/2': new Frac(1, 2), '√3/2': new Frac(3, 4), '1': new Frac(1), '√3': new Frac(3), '√3/3': new Frac(1, 3) };
const sq = (v: string) => SQ[v.startsWith(MINUS) ? neg(v) : v];
const acute = [0, 30, 45, 60, 90];
for (let i = 0; i < 140; i++) {
  const [f1, f2] = [r.pick(['sin', 'cos'] as TrigFn[]), r.pick(['tg', 'ctg', 'sin', 'cos'] as TrigFn[])];
  const [x, y] = [r.pick(acute), r.pick(acute)];
  const [a, c] = [r.int(1, 6), r.int(1, 6)];
  const v1 = trigVal(f1, x), v2 = trigVal(f2, y);
  if (v1 === null || v2 === null) continue;
  const res = sq(v1).mul(a).add(sq(v2).mul(c));
  const t = (m: number, f: string, d: number) => `${m === 1 ? '' : m}${f}²${d}°`;
  b.add(`${t(a, f1, x)} + ${t(c, f2, y)} өрнегінің мәнін табыңыз.`, res, [res.add(1), res.sub(new Frac(1, 2)), new Frac(a + c), res.mul(2)],
    `${f1}²${x}° = ${sq(v1)}, ${f2}²${y}° = ${sq(v2)}; ${a}·${sq(v1)} + ${c}·${sq(v2)} = ${res}.`, 'medium');
}
// sin²x + cos²x = 1 and 1 + tg²x = 1/cos²x
for (const m of range(2, 12)) for (const x of ['α', '17°', '2x', '35°']) {
  b.add(`${m}sin²${x} + ${m}cos²${x} өрнегінің мәнін табыңыз.`, m, [2 * m, m * m, 1],
    `${m}(sin²${x} + cos²${x}) = ${m}·1 = ${m}.`, 'easy');
}
for (const [p, q, h] of TRIPLES) {
  const t = new Frac(p, q);
  b.add(`tg α = ${t} және α — сүйір бұрыш болса, 1 + tg²α өрнегінің мәнін табыңыз.`, new Frac(h * h, q * q), [t.mul(t), new Frac(q * q, h * h), t.add(1)],
    `1 + tg²α = 1 + ${p * p}/${q * q} = ${h * h}/${q * q}.`, 'medium');
}

// 4. Reduction formulas (checked numerically at α = 20°)
const val = (fn: TrigFn, x: number) => { const rr = (x * Math.PI) / 180; return fn === 'sin' ? Math.sin(rr) : fn === 'cos' ? Math.cos(rr) : fn === 'tg' ? Math.tan(rr) : 1 / Math.tan(rr); };
const SHIFTS: [string, string, (a: number) => number][] = [
  ['π/2 − α', '90° − α', (a) => 90 - a], ['π/2 + α', '90° + α', (a) => 90 + a], ['π − α', '180° − α', (a) => 180 - a],
  ['π + α', '180° + α', (a) => 180 + a], ['3π/2 − α', '270° − α', (a) => 270 - a], ['3π/2 + α', '270° + α', (a) => 270 + a],
  ['2π − α', '360° − α', (a) => 360 - a], ['−α', '−α', (a) => -a],
];
for (const fn of FNS) for (const [rs, ds, f] of SHIFTS) for (const form of [rs, ds]) {
  if (form === ds && rs === '−α') continue;
  const target = val(fn, f(20));
  const cands = [`${fn} α`, `${MINUS}${fn} α`, `${CO[fn]} α`, `${MINUS}${CO[fn]} α`];
  const vals = [val(fn, 20), -val(fn, 20), val(CO[fn], 20), -val(CO[fn], 20)];
  const idx = vals.findIndex((x) => Math.abs(x - target) < 1e-9);
  if (idx < 0) continue;
  b.add(`${fn}(${form}) өрнегін ықшамдаңыз.`, cands[idx], cands.filter((_, i) => i !== idx),
    `Келтіру формуласы: ${fn}(${form}) = ${cands[idx]}. ${rs === '−α' ? 'cos — жұп функция, ал sin, tg, ctg — тақ функциялар' : /π\/2|90°|270°/.test(form) ? 'π/2 немесе 3π/2 арқылы келтіргенде функция атауы өзгереді' : 'π немесе 2π арқылы келтіргенде функция атауы сақталады'}; таңба бастапқы функцияның сол ширектегі таңбасымен анықталады.`, 'medium');
}

// 5. Degrees ↔ radians
for (const d of range(15, 720, 15)) {
  const wrongs = [rad(180 - d === 0 ? 360 : 180 - d), rad(d * 2), rad(d / 2 === Math.round(d / 2) ? d / 2 : d + 15)];
  b.add(`${d}° бұрышын радианмен өрнектеңіз.`, rad(d), wrongs, `${d}° = ${d}·π/180 = ${rad(d)}.`, d <= 180 ? 'easy' : 'medium');
  if (d <= 360) b.add(`${rad(d)} радиан неше градусқа тең?`, `${d}°`, [`${180 - d === 0 ? 90 : Math.abs(180 - d)}°`, `${d * 2}°`, `${d + 30}°`, `${d + 45}°`],
    `π рад = 180°, сондықтан ${rad(d)} = ${d}°.`, 'easy');
}
// 6. Sign of a function in a quarter
for (const fn of FNS) for (const d of [100, 130, 170, 200, 250, 260, 290, 310, 340, 400, 500, 600]) {
  const x = val(fn, d);
  b.add(`${fn} ${d}° санының таңбасын анықтаңыз.`, x > 0 ? 'Оң' : 'Теріс', [x > 0 ? 'Теріс' : 'Оң', 'Нөлге тең', 'Анықталмаған'],
    `${d}° бұрышы ${Math.floor((((d % 360) + 360) % 360) / 90) + 1}-ширекте жатыр; ол жерде ${fn} ${x > 0 ? 'оң' : 'теріс'}.`, 'medium');
}

export const questions = b.out;
