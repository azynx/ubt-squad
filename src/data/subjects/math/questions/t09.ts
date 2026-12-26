import { Bank, F, Frac, num, piStr, range } from '../gen';
import { arc } from '../trig';

// 09 Тригонометриялық, иррационал, көрсеткіштік және логарифмдік теңдеулер жүйелері.
const b = new Bank('math_t09', 'math@2026/topic/09');
const pt = (x: number | string, y: number | string) => `(${typeof x === 'number' ? num(x) : x}; ${typeof y === 'number' ? num(y) : y})`;
const SUB: Record<string, string> = { '2': '₂', '3': '₃', '5': '₅' };
const log = (a: number) => (a === 10 ? 'lg' : `log${SUB[String(a)]}`);

// Exponential systems: a^(x+y) = a^s, c^(x−y) = c^d
for (const [a, c] of [[2, 3], [3, 2], [2, 5], [5, 2], [3, 5]]) for (const x of range(0, 4)) for (const y of range(-1, 3)) {
  if (x === y) continue;
  const s = x + y, d = x - y;
  const v1 = s >= 0 ? num(a ** s) : `1/${a ** -s}`, v2 = d >= 0 ? num(c ** d) : `1/${c ** -d}`;
  b.add(`{ ${a}^(x + y) = ${v1}; ${c}^(x − y) = ${v2} } жүйесін шешіңіз.`, pt(x, y), [pt(y, x), pt(s, d), pt(-x, -y)],
    `x + y = ${num(s)}, x − y = ${num(d)}. Қоссақ: 2x = ${num(s + d)}, x = ${num(x)}; y = ${num(y)}.`, 'medium');
}
// a^x · a^y = a^s and x − y = d → xy
for (const a of [2, 3, 7]) for (const s of range(1, 6)) for (const d of [1, 3, -1]) {
  if ((s + d) % 2) continue;
  const x = (s + d) / 2, y = (s - d) / 2;
  b.add(`{ ${a}^x · ${a}^y = ${num(a ** s)}; x − y = ${num(d)} } жүйесінің шешімі (x; y) болса, x·y мәнін табыңыз.`, x * y, [x + y, x - y + 1, s * d],
    `${a}^(x + y) = ${a}^${s} ⇒ x + y = ${s}; x − y = ${num(d)} ⇒ x = ${num(x)}, y = ${num(y)}; xy = ${num(x * y)}.`, 'medium');
}
// Log systems: log_a x + log_a y = n, x − y = d
for (const a of [2, 3, 10]) for (const n of [1, 2, 3, 4]) {
  const P = a ** n;
  for (let y = 1; y * y < P; y++) {
    if (P % y) continue;
    const x = P / y, d = x - y;
    b.add(`{ ${log(a)} x + ${log(a)} y = ${n}; x − y = ${d} } жүйесін шешіңіз.`, pt(x, y), [pt(y, x), pt(-y, -x), pt(x + 1, y + 1)],
      `xy = ${a}${n > 1 ? '^' + n : ''} = ${P}, x = y + ${d}: y² + ${d}y − ${P} = 0, y = ${y} (теріс түбір анықталу облысына кірмейді); x = ${x}.`, 'hard');
  }
}
// log_a x − log_a y = n, x + y = s  (x = a^n·y)
for (const a of [2, 3, 5]) for (const n of [1, 2]) for (const y of range(1, 6)) {
  const x = a ** n * y, s = x + y;
  b.add(`{ ${log(a)} x − ${log(a)} y = ${n}; x + y = ${s} } жүйесін шешіңіз.`, pt(x, y), [pt(y, x), pt(x - y, y), pt(s - y * n, y * n)],
    `x/y = ${a ** n}, x = ${a ** n}y; ${a ** n + 1}y = ${s}, y = ${y}, x = ${x}.`, 'hard');
}
// Irrational systems: √x + √y = s, x − y = d
for (const u of range(2, 9)) for (const v of range(1, u - 1)) {
  const x = u * u, y = v * v;
  b.add(`{ √x + √y = ${u + v}; x − y = ${x - y} } жүйесін шешіңіз.`, pt(x, y), [pt(y, x), pt(u, v), pt(x + 1, y + 1)],
    `x − y = (√x − √y)(√x + √y), сондықтан √x − √y = ${x - y}/${u + v} = ${u - v}. Онда √x = ${u}, √y = ${v}; x = ${x}, y = ${y}.`, 'hard');
  if (u <= 6) b.add(`{ √x + √y = ${u + v}; √x − √y = ${u - v} } жүйесінің шешімі үшін x + y мәнін табыңыз.`, x + y, [u + v, (u + v) ** 2, x - y],
    `Қосып: 2√x = ${2 * u}, √x = ${u}; √y = ${v}. x + y = ${x} + ${y} = ${x + y}.`, 'medium');
}
// √(x + y) = s, x − y = d
for (const s of range(2, 6)) for (const d of [1, 3, 5, 7, -1, -3]) {
  const S = s * s;
  if ((S + d) % 2) continue;
  const x = (S + d) / 2, y = (S - d) / 2;
  b.add(`{ √(x + y) = ${s}; x − y = ${num(d)} } жүйесін шешіңіз.`, pt(x, y), [pt(y, x), pt((s + d) / 2, (s - d) / 2), pt(x + 1, y - 1)],
    `x + y = ${S}, x − y = ${num(d)}: x = ${num(x)}, y = ${num(y)}.`, 'medium');
}
// Trig systems: sin x + cos y = p + q, sin x − cos y = p − q, x ∈ [0; π/2], y ∈ [0; π]
const VALS = ['0', '1/2', '1', '−1/2', '−1'];
const fr = (v: string) => (v === '0' ? F(0) : v === '1' ? F(1) : v === '−1' ? F(-1) : v === '1/2' ? new Frac(1, 2) : new Frac(-1, 2));
for (const p of ['0', '1/2', '1']) for (const q of VALS) {
  const P = fr(p), Q = fr(q);
  const sx = arc('sin', p), cy = arc('cos', q);
  if (!sx || !cy) continue;
  b.add(`{ sin x + cos y = ${P.add(Q)}; sin x − cos y = ${P.sub(Q)} } жүйесінен sin x мәнін табыңыз.`, P, [Q, P.add(Q), P.sub(Q).neg()],
    `Теңдеулерді қосамыз: 2 sin x = ${P.mul(2)}, sin x = ${P}.`, 'medium');
  b.add(`{ sin x + cos y = ${P.add(Q)}; sin x − cos y = ${P.sub(Q)} }, x ∈ [0; π/2], y ∈ [0; π] болса, x + y мәнін табыңыз.`, piStr(sx.add(cy)), [piStr(sx.sub(cy).n < 0 ? cy.sub(sx) : sx.sub(cy)), piStr(sx.add(cy).add(new Frac(1, 2))), piStr(sx.add(F(1).sub(cy)))],
    `sin x = ${P}, cos y = ${Q}. Берілген аралықтарда x = ${piStr(sx)}, y = ${piStr(cy)}; x + y = ${piStr(sx.add(cy))}.`, 'hard');
}
// x + y = π/2 type
for (const [s, name] of [[new Frac(1, 2), 'π/2'], [F(1), 'π'], [new Frac(1, 3), 'π/3'], [new Frac(2, 3), '2π/3']] as [Frac, string][]) for (const d of [new Frac(1, 6), new Frac(1, 3), new Frac(1, 2), new Frac(1, 4)]) {
  if (d.value >= s.value) continue;
  const x = s.add(d).div(2), y = s.sub(d).div(2);
  b.add(`{ x + y = ${name}; x − y = ${piStr(d)} } жүйесін шешіңіз.`, pt(piStr(x), piStr(y)), [pt(piStr(y), piStr(x)), pt(piStr(s), piStr(d)), pt(piStr(x.mul(2)), piStr(y.mul(2)))],
    `Қосамыз: 2x = ${piStr(s.add(d))}, x = ${piStr(x)}; y = ${name} − x = ${piStr(y)}.`, 'easy');
}

export const questions = b.out;
