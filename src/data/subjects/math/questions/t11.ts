import { Bank, MINUS, num, poly, range, rng } from '../gen';

// 11 Сызықтық, бөлшек-рационал, сызықтық емес, көрсеткіштік, логарифмдік теңсіздіктер жүйелері.
const b = new Bank('math_t11', 'math@2026/topic/11');
const r = rng(1111);
const iv = (lo: number, hi: number, lc: boolean, hc: boolean) => `${lc ? '[' : '('}${num(lo)}; ${num(hi)}${hc ? ']' : ')'}`;
const ints = (lo: number, hi: number, lc: boolean, hc: boolean) => range(Math.ceil(lo), Math.floor(hi)).filter((x) => (x > lo || lc) && (x < hi || hc));

// Linear systems { ax + c > d1 ; ex + f ≤ d2 }  → lo < x ≤ hi
for (let i = 0; i < 400 && b.size < 300; i++) {
  const lo = r.int(-6, 5), hi = lo + r.int(1, 7);
  const a = r.pick([1, 2, 3, 4]), c = r.int(-9, 9), e = r.pick([1, 2, 3, 5]), f = r.int(-9, 9);
  const lc = r.next() < 0.5, hc = r.next() < 0.5;
  const s1 = `${poly([a, c])} ${lc ? '≥' : '>'} ${num(a * lo + c)}`;
  const s2 = `${poly([e, f])} ${hc ? '≤' : '<'} ${num(e * hi + f)}`;
  const sys = `{ ${s1}; ${s2} }`;
  const sol = iv(lo, hi, lc, hc);
  const list = ints(lo, hi, lc, hc);
  const kind = i % 4;
  const why = `Бірінші теңсіздіктен x ${lc ? '≥' : '>'} ${num(lo)}, екіншісінен x ${hc ? '≤' : '<'} ${num(hi)}. Ортақ бөлігі ${sol}${list.length ? `; бүтін шешімдері: ${list.map(num).join(', ')}` : ''}.`;
  if (kind === 0) b.add(`${sys} теңсіздіктер жүйесін шешіңіз.`, sol, [iv(lo, hi, !lc, !hc), `(${MINUS}∞; ${num(lo)}) ∪ (${num(hi)}; +∞)`, iv(-hi, -lo, lc, hc), iv(lo, hi + 1, lc, hc)], why, 'easy');
  else if (kind === 1 && list.length) b.add(`${sys} жүйесінің бүтін шешімдерінің санын табыңыз.`, list.length, [hi - lo + 1, hi - lo, list.length + 2], why, 'medium');
  else if (kind === 2 && list.length) b.add(`${sys} жүйесінің ең кіші бүтін шешімін табыңыз.`, list[0], [lo === list[0] ? lo - 1 : lo, list[list.length - 1], list[0] + 1], why, 'medium');
  else if (list.length >= 2) b.add(`${sys} жүйесінің бүтін шешімдерінің қосындысын табыңыз.`, list.reduce((s, x) => s + x, 0), [list.reduce((s, x) => s + x, 0) + lo, list.length, hi + lo], why, 'hard');
}
// No solutions
for (const a of range(-3, 4)) for (const g of [1, 2, 4]) {
  b.add(`{ x > ${num(a + g)}; x < ${num(a)} } жүйесін шешіңіз.`, 'Шешімі жоқ', [iv(a, a + g, false, false), `(${MINUS}∞; ${num(a)})`, `(${num(a + g)}; +∞)`],
    `x бір мезгілде ${num(a + g)}-тен үлкен және ${num(a)}-тен кіші бола алмайды — ортақ бөлігі бос.`, 'easy');
}
// Quadratic + linear
for (const r1 of range(-5, 3)) for (const r2 of range(r1 + 2, 7)) for (const c of [r1 + 1, Math.floor((r1 + r2) / 2), r2 - 1]) {
  if (c <= r1 || c >= r2) continue;
  const list = ints(c, r2, false, false);
  b.add(`{ ${poly([1, -(r1 + r2), r1 * r2])} < 0; x > ${num(c)} } жүйесін шешіңіз.`, iv(c, r2, false, false), [iv(r1, r2, false, false), iv(r1, c, false, false), iv(c, r2, true, true)],
    `Квадрат теңсіздіктің шешімі (${num(r1)}; ${num(r2)}); x > ${num(c)} шартымен қиылысуы (${num(c)}; ${num(r2)}).`, 'medium');
  if (list.length) b.add(`{ ${poly([1, -(r1 + r2), r1 * r2])} ≤ 0; x > ${num(c)} } жүйесінің бүтін шешімдерінің санын табыңыз.`, ints(c, r2, false, true).length, [r2 - r1 + 1, list.length, r2 - c + 1],
    `Шешімі (${num(c)}; ${num(r2)}], бүтін шешімдері: ${ints(c, r2, false, true).map(num).join(', ')}.`, 'hard');
}
// Exponential systems: a^x > a^p, c^x < c^q
for (const [a, c] of [[2, 3], [3, 2], [2, 5], [5, 2], [3, 3]]) for (const p of range(-1, 2)) for (const q of range(p + 1, p + 5)) {
  const v1 = p >= 0 ? num(a ** p) : `1/${a ** -p}`, v2 = num(c ** q);
  const list = ints(p, q, false, false);
  b.add(`{ ${a}^x > ${v1}; ${c}^x < ${v2} } жүйесін шешіңіз.`, iv(p, q, false, false), [iv(p, q, true, true), `(${MINUS}∞; ${num(p)}) ∪ (${num(q)}; +∞)`, iv(a ** Math.max(p, 0), c ** q, false, false)],
    `${v1} = ${a}^${num(p)}, ${v2} = ${c}^${q}. Негіздер > 1, сондықтан x > ${num(p)} және x < ${q}.`, 'medium');
  if (list.length) b.add(`{ ${a}^x > ${v1}; ${c}^x < ${v2} } жүйесінің бүтін шешімдерінің санын табыңыз.`, list.length, [q - p + 1, q - p, list.length + 2],
    `Шешімі (${num(p)}; ${q}), бүтін шешімдері: ${list.map(num).join(', ')}.`, 'medium');
}
// Log systems: log_2 x > p, log_2 x < q  (x > 0)
for (const [a, name] of [[2, 'log₂'], [3, 'log₃']] as [number, string][]) for (const p of range(0, 2)) for (const q of range(p + 1, p + 3)) {
  const lo = a ** p, hi = a ** q;
  const list = ints(lo, hi, false, false);
  b.add(`{ ${name} x > ${p}; ${name} x < ${q} } жүйесінің бүтін шешімдерінің санын табыңыз.`, list.length, [hi - lo + 1, q - p - 1 || q + p + 5, hi - lo],
    `${lo} < x < ${hi}; бүтін шешімдері ${list.length} (${num(lo + 1)}-ден ${num(hi - 1)}-ге дейін).`, 'hard');
  b.add(`{ ${name} x > ${p}; ${name} x < ${q} } жүйесін шешіңіз.`, iv(lo, hi, false, false), [iv(p, q, false, false), iv(0, hi, false, false), iv(lo, hi, true, true)],
    `${name} x > ${p} ⇒ x > ${lo}; ${name} x < ${q} ⇒ x < ${hi} (негіз > 1). Жауабы (${lo}; ${hi}).`, 'medium');
}
// Rational: { (x − a)/(x − c) < 0 ; x ≥ d }
for (const a of range(-4, 2)) for (const c of range(a + 2, a + 6)) {
  const d = a + 1;
  b.add(`{ (x − ${num(a)})/(x − ${num(c)}) < 0; x ≥ ${num(d)} } жүйесін шешіңіз.`.replace(/x − −(\d)/g, 'x + $1').replace('x − 0)', 'x)'), iv(d, c, true, false), [iv(a, c, false, false), iv(d, c, true, true), iv(a, d, false, true)],
    `Бөлшек ${num(a)} мен ${num(c)} арасында теріс: (${num(a)}; ${num(c)}). x ≥ ${num(d)} шартымен: [${num(d)}; ${num(c)}).`, 'hard');
}

export const questions = b.out;
