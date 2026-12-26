import { Bank, num, par, rng } from '../gen';

// 18 Кеңістіктегі векторлар мен түрлендірулер.
const b = new Bank('math_t18', 'math@2026/topic/18');
const r = rng(1818);
type V = [number, number, number];
const s = (v: V) => `(${v.map(num).join('; ')})`;
const add = (a: V, c: V, k = 1): V => [a[0] + k * c[0], a[1] + k * c[1], a[2] + k * c[2]];
const dot = (a: V, c: V) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
const rv = (): V => [r.int(-5, 6), r.int(-5, 6), r.int(-5, 6)];

for (let i = 0; i < 400 && b.size < 320; i++) {
  const A = rv(), B = rv(), k = r.pick([2, 3, -2, -1]);
  const kind = i % 5;
  if (kind === 0) b.add(`A${s(A)} және B${s(B)} нүктелері берілген. AB⃗ векторының координаталарын табыңыз.`, s(add(B, A, -1)), [s(add(A, B, -1)), s(add(A, B)), s([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2])],
    `AB⃗ = B − A = ${s(add(B, A, -1))}.`, 'easy');
  if (kind === 1) b.add(`A${s(A)} және B${s(B)} нүктелері берілген. AB кесіндісі ортасының координаталарын табыңыз.`, s([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2]), [s(add(B, A, -1)), s(add(A, B)), s([(B[0] - A[0]) / 2, (B[1] - A[1]) / 2, (B[2] - A[2]) / 2])],
    `Ортасы — координаталардың арифметикалық ортасы: ${s([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2])}.`, 'easy');
  if (kind === 2) b.add(`a⃗${s(A)} және b⃗${s(B)} векторларының скаляр көбейтіндісін табыңыз.`, dot(A, B), [dot(A, B) + A[2] * B[2] * -2 || dot(A, B) + 1, A[0] * B[0] + A[1] * B[1], dot(A, B) * -1],
    `a⃗·b⃗ = ${par(A[0])}·${par(B[0])} + ${par(A[1])}·${par(B[1])} + ${par(A[2])}·${par(B[2])} = ${num(dot(A, B))}.`, 'medium');
  if (kind === 3) b.add(`a⃗${s(A)} және b⃗${s(B)} берілген. a⃗ ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}b⃗ векторының координаталарын табыңыз.`, s(add(A, B, k)), [s(add(A, B, -k)), s(add(B, A, k)), s(add(A, B))],
    `a⃗ ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}b⃗ = ${s(add(A, B, k))}.`, 'easy');
  if (kind === 4) {
    const t = r.int(-4, 4);
    const P = [A[0] * 1, A[1], A[2]] as V, Q: V = [B[0], B[1], t];
    const need = -(P[0] * Q[0] + P[1] * Q[1]);
    if (P[2] === 0 || need % P[2] !== 0) continue;
    const m = need / P[2];
    b.add(`m-нің қандай мәнінде a⃗${s(P)} және b⃗(${num(Q[0])}; ${num(Q[1])}; m) векторлары перпендикуляр болады?`, m, [-m, m + P[2], need],
      `a⃗·b⃗ = 0: ${par(P[0])}·${par(Q[0])} + ${par(P[1])}·${par(Q[1])} + ${par(P[2])}·m = 0, m = ${num(m)}.`, 'hard');
  }
}
// Lengths with integer answers
const L: V[] = [];
for (let x = 0; x <= 12; x++) for (let y = x; y <= 12; y++) for (let z = y; z <= 12; z++) if (z > 0 && Number.isInteger(Math.sqrt(x * x + y * y + z * z)) && x + y > 0) L.push([x, y, z]);
L.forEach((v, i) => {
  const sg: V = [i % 2 ? -v[0] : v[0], v[1], i % 3 ? v[2] : -v[2]];
  const len = Math.sqrt(dot(v, v));
  b.add(`a⃗${s(sg)} векторының ұзындығын табыңыз.`, len, [v[0] + v[1] + v[2], len * len, Math.abs(sg[0] + sg[1] + sg[2]) || len + 2],
    `|a⃗| = √(${v.map((c) => c * c).join(' + ')}) = ${len}.`, 'medium');
  const A: V = [1, -2, 3];
  b.add(`A${s(A)} және B${s(add(A, sg))} нүктелерінің арақашықтығын табыңыз.`, len, [len + 1, v[0] + v[1] + v[2], len * len],
    `AB⃗ = ${s(sg)}, |AB| = ${len}.`, 'medium');
});
// Collinear vectors
for (const [p, q, w] of [[1, 2, 3], [2, -1, 4], [3, 1, -2], [1, -3, 2], [2, 4, 1], [-1, 2, 5]] as V[]) for (const k of [2, 3, -2]) {
  b.add(`m мен n-нің қандай мәндерінде a⃗${s([p, q, w])} және b⃗(${num(k * p)}; m; n) векторлары коллинеар болады?`, `m = ${num(k * q)}, n = ${num(k * w)}`, [`m = ${num(q)}, n = ${num(w)}`, `m = ${num(-k * q)}, n = ${num(-k * w)}`, `m = ${num(k * w)}, n = ${num(k * q)}`],
    `Коллинеар векторлар пропорционал: k = ${num(k * p)}/${par(p)} = ${num(k)}, сондықтан m = ${num(k * q)}, n = ${num(k * w)}.`, 'hard');
}
// Angle between vectors (table cosines)
const ANG: [V, V, number][] = [];
const cand: V[] = [[1, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1], [1, -1, 0], [2, 0, 0], [0, 0, 3], [1, 1, 2], [2, 1, 1], [-1, 1, 0], [0, -2, 2]];
for (let i = 0; i < cand.length; i++) for (let j = i + 1; j < cand.length; j++) {
  const a = cand[i], c = cand[j];
  const cs = dot(a, c) / Math.sqrt(dot(a, a) * dot(c, c));
  for (const [val, deg] of [[0, 90], [0.5, 60], [-0.5, 120], [Math.SQRT1_2, 45], [-Math.SQRT1_2, 135], [Math.sqrt(3) / 2, 30], [-Math.sqrt(3) / 2, 150]]) if (Math.abs(cs - val) < 1e-9) ANG.push([a, c, deg]);
}
for (const [a, c, deg] of ANG) {
  b.add(`a⃗${s(a)} және b⃗${s(c)} векторларының арасындағы бұрышты табыңыз.`, `${deg}°`, ['30°', '45°', '60°', '90°', '120°', '135°'].filter((x) => x !== `${deg}°`).slice(0, 3),
    `cos φ = a⃗·b⃗/(|a⃗|·|b⃗|) = ${num(dot(a, c))}/(√${dot(a, a)}·√${dot(c, c)}); бұл ${deg}°-тың косинусы.`, 'hard');
}
// Symmetry in space
for (const P of [[2, -3, 4], [-1, 5, 2], [3, 1, -6], [-4, -2, 7], [5, -5, 1], [6, 2, -3]] as V[]) {
  const [x, y, z] = P;
  const opts: [string, V, string][] = [
    ['координаталар басына', [-x, -y, -z], '(x; y; z) → (−x; −y; −z)'], ['Oxy жазықтығына', [x, y, -z], 'z таңбасы өзгереді'],
    ['Oxz жазықтығына', [x, -y, z], 'y таңбасы өзгереді'], ['Oyz жазықтығына', [-x, y, z], 'x таңбасы өзгереді'],
    ['Ox осіне', [x, -y, -z], 'y мен z таңбасы өзгереді'], ['Oy осіне', [-x, y, -z], 'x пен z таңбасы өзгереді'], ['Oz осіне', [-x, -y, z], 'x пен y таңбасы өзгереді'],
  ];
  opts.forEach(([nm, ans, why], i) => b.add(`M${s(P)} нүктесіне ${nm} қатысты симметриялы нүктені табыңыз.`, s(ans), opts.filter((_, j) => j !== i).slice(0, 4).map((o) => s(o[1])).filter((o) => o !== s(ans)).slice(0, 3), `${nm[0].toUpperCase() + nm.slice(1)} қатысты симметрияда ${why}: ${s(ans)}.`, i === 0 ? 'easy' : 'medium'));
  b.add(`M${s(P)} нүктесінің Oxy жазықтығына дейінгі қашықтығын табыңыз.`, Math.abs(z), [Math.abs(x), Math.abs(y), Math.abs(x) + Math.abs(y)].filter((v) => v !== Math.abs(z)), `Oxy жазықтығына дейінгі қашықтық |z| = ${Math.abs(z)}.`, 'medium');
}

export const questions = b.out;
