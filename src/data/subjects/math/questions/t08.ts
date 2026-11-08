import { Bank, MINUS, num, par, range, rng } from '../gen';

// 08 Екі айнымалысы бар сызықтық және сызықтық емес теңдеулер жүйелері.
const b = new Bank('math_t08', 'math@2026/topic/08');
const r = rng(808);
const term = (c: number, v: string, first: boolean) => {
  const abs = Math.abs(c);
  const body = `${abs === 1 ? '' : abs}${v}`;
  if (first) return c < 0 ? MINUS + body : body;
  return c < 0 ? `${MINUS} ${body}` : `+ ${body}`;
};
const eq = (a: number, c: number, d: number) => `${term(a, 'x', true)} ${term(c, 'y', false)} = ${num(d)}`;
const sys = (e1: string, e2: string) => `{ ${e1}; ${e2} }`;
const pt = (x: number, y: number) => `(${num(x)}; ${num(y)})`;

// Linear systems with integer solutions
const seen = new Set<string>();
for (let i = 0; i < 600 && b.size < 330; i++) {
  const x = r.int(-6, 8), y = r.int(-6, 8);
  const a1 = r.pick([1, 2, 3, -1, 4]), c1 = r.pick([1, -1, 2, -2, 3]), a2 = r.pick([1, 2, -1, 3, 5]), c2 = r.pick([1, -1, -2, 3, -3]);
  if (a1 * c2 - a2 * c1 === 0) continue;
  const d1 = a1 * x + c1 * y, d2 = a2 * x + c2 * y;
  const s = sys(eq(a1, c1, d1), eq(a2, c2, d2));
  if (seen.has(s)) continue;
  seen.add(s);
  const why = `Бір айнымалыны өрнектеп (немесе теңдеулерді қосып) шешеміз: x = ${num(x)}, y = ${num(y)}. Тексеру: ${a1}·${par(x)} + ${par(c1)}·${par(y)} = ${num(d1)}.`;
  const kind = i % 3;
  if (kind === 0) b.add(`${s} жүйесін шешіңіз.`, pt(x, y), [pt(y, x), pt(-x, y), pt(x, -y), pt(-x, -y)], why, 'easy');
  else if (kind === 1) b.add(`${s} жүйесінің шешімі (x; y) болса, x + y мәнін табыңыз.`, x + y, [x - y, x * y, y - x], why, 'medium');
  else b.add(`${s} жүйесінің шешімі (x; y) болса, x·y мәнін табыңыз.`, x * y, [x + y, -x * y, x * x + y], why, 'medium');
}
// Number of solutions of a linear system
for (const [a, c] of [[1, 2], [2, 3], [3, -1], [1, -4], [2, 5], [4, 1]]) for (const k of [2, 3]) for (const d of [3, 5, 6]) {
  const e1 = eq(a, c, d);
  b.add(`${sys(e1, eq(k * a, k * c, k * d))} жүйесінің неше шешімі бар?`, 'Шексіз көп', ['Бір шешім', 'Шешімі жоқ', 'Екі шешім'],
    `Екінші теңдеу біріншісін ${k}-ге көбейткенде шығады, яғни екеуі бір түзу — шешімі шексіз көп.`, 'medium');
  b.add(`${sys(e1, eq(k * a, k * c, k * d + 1))} жүйесінің неше шешімі бар?`, 'Шешімі жоқ', ['Бір шешім', 'Шексіз көп', 'Екі шешім'],
    `Коэффициенттер пропорционал (${a} : ${k * a} = ${c} : ${k * c}), бірақ бос мүшелер пропорционал емес — түзулер параллель, шешімі жоқ.`, 'medium');
}
// Find the parameter for which the system has no solution
for (const a of [1, 2, 3, 4]) for (const c of [1, 2, 3, 5, -2]) for (const k of [2, 3, 4]) {
  b.add(`a-ның қандай мәнінде { ${eq(a, c, 1)}; ${term(k * a, 'x', true)} + ay = 7 } жүйесінің шешімі болмайды?`, k * c, [c, -k * c, k * a],
    `Шешім болмауы үшін ${a}/${k * a} = ${par(c)}/a ≠ 1/7 болуы керек: a = ${num(k * c)}.`, 'hard');
}
// x + y = s, xy = p → x² + y²
for (const x of range(-4, 8)) for (const y of range(x + 1, 9)) {
  const s = x + y, p = x * y;
  if (p === 0) continue;
  b.add(`{ x + y = ${num(s)}; xy = ${num(p)} } жүйесінің шешімдері үшін x² + y² мәнін табыңыз.`, s * s - 2 * p, [s * s + 2 * p, s * s - p, s * s],
    `x² + y² = (x + y)² − 2xy = ${par(s)}² − 2·${par(p)} = ${num(s * s - 2 * p)}.`, 'medium');
  if (x > 0) b.add(`{ x + y = ${s}; xy = ${p} } жүйесінің x > y болатын шешімін табыңыз.`, pt(y, x), [pt(x, y), pt(-y, -x), pt(y, -x)],
    `x пен y — t² − ${s}t + ${p} = 0 теңдеуінің түбірлері: ${x} және ${y}. x > y болғандықтан (${y}; ${x}).`, 'medium');
}
// x − y = d, xy = p (positive solutions)
for (const y of range(1, 9)) for (const d of range(1, 6)) {
  const x = y + d;
  b.add(`{ x − y = ${d}; xy = ${x * y} } жүйесінің оң шешімі үшін x + y мәнін табыңыз.`, x + y, [x * y - d, 2 * x, d * 2, x + y + 2],
    `x = y + ${d}: (y + ${d})y = ${x * y}, y² + ${d}y − ${x * y} = 0, оң түбірі y = ${y}, x = ${x}; x + y = ${x + y}.`, 'hard');
}
// x² + y² = R², x + y = s
for (const [x, y] of [[3, 4], [6, 8], [5, 12], [1, 2], [2, 5], [1, 7], [4, 6], [2, 9]]) {
  const R2 = x * x + y * y, s = x + y;
  b.add(`{ x² + y² = ${R2}; x + y = ${s} } жүйесі үшін xy мәнін табыңыз.`, x * y, [R2 - s * s, s * s, (s * s + R2) / 2],
    `(x + y)² = x² + y² + 2xy: ${s * s} = ${R2} + 2xy, xy = ${x * y}.`, 'hard');
}
// Linear system word problems
for (const [p1, p2] of [[120, 80], [150, 90], [200, 150], [70, 40], [300, 250], [45, 30]]) for (const [n1, n2] of [[3, 2], [5, 4], [2, 6], [4, 3]]) {
  const total = p1 * n1 + p2 * n2;
  b.add(`${n1} дәптер мен ${n2} қалам бірге ${total} тг тұрады, ал 1 дәптер 1 қаламнан ${p1 - p2} тг қымбат. Бір дәптер қанша тұрады?`, p1, [p2, total / (n1 + n2), p1 + p2],
    `x — дәптер, y — қалам: { ${n1}x + ${n2}y = ${total}; x − y = ${p1 - p2} }. y = x − ${p1 - p2}: ${n1 + n2}x − ${n2 * (p1 - p2)} = ${total}, x = ${p1}.`, 'medium', 'тг');
}

export const questions = b.out;
