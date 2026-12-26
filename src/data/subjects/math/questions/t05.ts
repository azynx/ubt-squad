import { Bank, Frac, MINUS, num, par, poly, range, rng, signed } from '../gen';

// 05 Сызықтық, квадрат және бөлшек-рационал теңдеулер.
const b = new Bank('math_t05', 'math@2026/topic/05');
const r = rng(505);
const pair = (x: number, y: number) => `${num(Math.min(x, y))}; ${num(Math.max(x, y))}`;

// ax + c = d
for (let i = 0; i < 160; i++) {
  const a = r.pick([2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]), x0 = r.int(-9, 12), c = r.int(-20, 20);
  if (c === 0 || x0 === 0) continue;
  const d = a * x0 + c;
  b.add(`${poly([a, c])} = ${num(d)} теңдеуін шешіңіз.`, x0, [new Frac(d + c, a), -x0, new Frac(d, a).sub(c)],
    `${poly([a, 0])} = ${num(d)} ${c > 0 ? MINUS : '+'} ${Math.abs(c)} = ${num(d - c)}, x = ${num(d - c)} : ${par(a)} = ${num(x0)}.`, 'easy');
}
// a(x − p) = x + s
for (const a of [2, 3, 4, 5]) for (const p of range(-4, 5)) for (const x0 of [-3, 1, 2, 4, 6]) {
  if (p === 0) continue;
  const s = a * (x0 - p) - x0;
  b.add(`${a}(x ${signed(-p)}) = x ${signed(s)} теңдеуінің түбірін табыңыз.`, x0, [new Frac(s + p, a - 1), new Frac(s + a * p, a + 1), -x0],
    `Жақшаны ашамыз: ${a}x ${signed(-a * p)} = x ${signed(s)}; ${a - 1}x = ${num(s + a * p)}; x = ${num(x0)}.`, 'easy');
}
// Quadratic with integer roots
for (const r1 of range(-8, 8)) for (const r2 of range(r1, 9)) {
  if (r1 === 0 && r2 === 0) continue;
  const B = -(r1 + r2), C = r1 * r2;
  const eq = `${poly([1, B, C])} = 0`;
  if (r1 !== r2) {
    b.add(`${eq} теңдеуінің түбірлерін табыңыз.`, pair(r1, r2), [pair(-r1, -r2), pair(r1, -r2), pair(-r1, r2)],
      `D = ${par(B)}² − 4·${par(C)} = ${B * B - 4 * C}; x = (${num(-B)} ± ${Math.sqrt(B * B - 4 * C)})/2, яғни ${num(r1)} және ${num(r2)}.`, Math.abs(r1) + Math.abs(r2) > 9 ? 'medium' : 'easy');
    b.add(`${eq} теңдеуінің үлкен түбірін табыңыз.`, Math.max(r1, r2), [Math.min(r1, r2), -Math.max(r1, r2), -Math.min(r1, r2), B],
      `Түбірлері ${num(r1)} және ${num(r2)}; үлкені ${num(Math.max(r1, r2))}.`, 'easy');
  } else {
    b.add(`${eq} теңдеуінің түбірін табыңыз.`, r1, [-r1, 2 * r1, r1 * r1],
      `${poly([1, B, C])} = (x ${signed(-r1)})², D = 0, x = ${num(r1)}.`, 'medium');
  }
}
// Vieta for ax² + bx + c with leading coefficient k
for (const k of [2, 3, 4, 5]) for (const r1 of range(-5, 5)) for (const r2 of range(r1 + 1, 6)) {
  if ((r1 + r2 + k) % 3) continue;
  const B = -k * (r1 + r2), C = k * r1 * r2;
  const eq = `${poly([k, B, C])} = 0`;
  b.add(`${eq} теңдеуінің түбірлерінің қосындысын табыңыз.`, r1 + r2, [-(r1 + r2), B, new Frac(C, k)],
    `Виет теоремасы: x₁ + x₂ = −b/a = ${num(-B)}/${k} = ${num(r1 + r2)}.`, 'medium');
  b.add(`${eq} теңдеуінің түбірлерінің көбейтіндісін табыңыз.`, r1 * r2, [-(r1 * r2), C, r1 + r2],
    `Виет теоремасы: x₁·x₂ = c/a = ${num(C)}/${k} = ${num(r1 * r2)}.`, 'medium');
}
// x1² + x2², 1/x1 + 1/x2
for (const r1 of range(-6, 6)) for (const r2 of range(r1 + 1, 7)) {
  if (r1 === 0 || r2 === 0) continue;
  const p = -(r1 + r2), q = r1 * r2;
  const eq = `${poly([1, p, q])} = 0`;
  b.add(`x₁ және x₂ — ${eq} теңдеуінің түбірлері. x₁² + x₂² мәнін табыңыз.`, p * p - 2 * q, [p * p + 2 * q, p * p - q, q * q],
    `x₁ + x₂ = ${num(-p)}, x₁x₂ = ${num(q)}; x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ = ${p * p} − ${par(2 * q)} = ${num(p * p - 2 * q)}.`, 'hard');
  if ((r1 + r2) % 2 === 0) b.add(`x₁ және x₂ — ${eq} теңдеуінің түбірлері. 1/x₁ + 1/x₂ мәнін табыңыз.`, new Frac(-p, q), [new Frac(q, -p || 1), new Frac(p, q), new Frac(1, q)],
    `1/x₁ + 1/x₂ = (x₁ + x₂)/(x₁x₂) = ${num(-p)}/${par(q)} = ${new Frac(-p, q)}.`, 'hard');
}
// Discriminant and the number of roots
for (let i = 0; i < 90; i++) {
  const a = r.pick([1, 2, 3, -1, -2]), B = r.int(-9, 9), C = r.int(-9, 9);
  const D = B * B - 4 * a * C;
  b.add(`${poly([a, B, C])} = 0 теңдеуінің дискриминантын табыңыз.`, D, [B * B + 4 * a * C, B * B - 2 * a * C, B - 4 * a * C],
    `D = b² − 4ac = ${par(B)}² − 4·${par(a)}·${par(C)} = ${num(D)}.`, 'easy');
  const n = D > 0 ? 'Екі түбір' : D === 0 ? 'Бір түбір' : 'Түбірі жоқ';
  b.add(`${poly([a, B, C])} = 0 теңдеуінің неше нақты түбірі бар?`, n, ['Екі түбір', 'Бір түбір', 'Түбірі жоқ', 'Шексіз көп'].filter((x) => x !== n),
    `D = ${num(D)}${D > 0 ? ' > 0 — екі түбір' : D === 0 ? ' = 0 — бір түбір' : ' < 0 — нақты түбірі жоқ'}.`, 'medium');
}
// Incomplete quadratics
for (const a of [1, 2, 3, 4, 5]) for (const k of range(1, 9)) {
  b.add(`${poly([a, -a * k, 0])} = 0 теңдеуінің түбірлерін табыңыз.`, pair(0, k), [pair(0, -k), pair(-k, k), `${a * k}`],
    `${a === 1 ? '' : a}x(x − ${k}) = 0, сондықтан x = 0 немесе x = ${k}.`, 'easy');
  b.add(`${poly([a, 0, -a * k * k])} = 0 теңдеуінің түбірлерін табыңыз.`, pair(-k, k), [pair(0, k), `${k}`, `${k * k}`],
    `x² = ${k * k}, x = ±${k}.`, 'easy');
}
// (x + a)/(x − c) = k
for (const c of range(-4, 5)) for (const k of [2, 3, -1, -2, 4]) for (const x0 of [-5, -2, 1, 3, 7]) {
  if (x0 === c) continue;
  const a = k * (x0 - c) - x0;
  if (a === 0 || c === 0) continue;
  b.add(`(x ${signed(a)})/(x ${signed(-c)}) = ${num(k)} теңдеуін шешіңіз.`, x0, [new Frac(a - k * c, k - 1), -x0, new Frac(a + c, k)],
    `x ≠ ${num(c)}. x ${signed(a)} = ${num(k)}(x ${signed(-c)}); ${num(k - 1)}x = ${num(a + k * c)}; x = ${num(x0)}.`, 'medium');
}
// Extraneous root
for (const k of range(1, 9)) {
  b.add(`(x² − ${k * k})/(x − ${k}) = 0 теңдеуін шешіңіз.`, MINUS + k, [`${k}`, `±${k}`, 'Түбірі жоқ'],
    `Алымы нөлге тең: x = ±${k}. Бірақ x = ${k} болғанда бөлім нөлге айналады, сондықтан тек x = −${k}.`, 'hard');
}
for (const p of range(-4, 5)) for (const q of range(-4, 5)) {
  if (p === q || p === 0 || q === 0) continue;
  b.add(`(${poly([1, -(p + q), p * q])})/(x ${signed(-p)}) = 0 теңдеуін шешіңіз.`, q, [p, pair(p, q), -q],
    `Алымының түбірлері ${num(p)} және ${num(q)}. x = ${num(p)} бөлімді нөлге айналдырады, сондықтан x = ${num(q)}.`, 'hard');
}

export const questions = b.out;
