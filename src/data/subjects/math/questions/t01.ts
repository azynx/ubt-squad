import { Bank, Frac, num, range, rng } from '../gen';

// 01 Түбірлер, санды және әріпті өрнектер, бүтін және бөлшек өрнектер.
const b = new Bank('math_t01', 'math@2026/topic/01');
const SQF = [2, 3, 5, 6, 7, 10, 11];
const isSq = (n: number) => Number.isInteger(Math.sqrt(n));

// √(k²m) = k√m
for (const m of SQF) for (const k of range(2, 10)) {
  const n = k * k * m;
  b.add(`√${n} өрнегінде көбейткішті түбір белгісінің алдына шығарыңыз.`, `${k}√${m}`,
    [`${m}√${k}`, `${k * k}√${m}`, `${k}√${m * k}`, `${k + 1}√${m}`],
    `${n} = ${k * k}·${m}, сондықтан √${n} = √${k * k}·√${m} = ${k}√${m}.`, k <= 5 ? 'easy' : 'medium');
}
// k√m = √(k²m)
for (const m of SQF) for (const k of range(2, 7)) {
  b.add(`${k}√${m} санын түбір белгісінің астына енгізіңіз.`, `√${k * k * m}`, [`√${k * m}`, `√${k * m * m}`, `√${2 * k * m}`],
    `${k}√${m} = √(${k}²·${m}) = √${k * k * m}.`, 'easy');
}
// √(mu²)·√(mv²) = muv
for (const m of [2, 3, 5, 6, 7]) for (const u of range(1, 4)) for (const v of range(u + 1, 6)) {
  const a = m * u * u, c = m * v * v, r = m * u * v;
  b.add(`√${a} · √${c} көбейтіндісінің мәнін табыңыз.`, r, [u * v, r * m, m + u * v, a + c],
    `√${a}·√${c} = √${a * c} = ${r}.`, 'easy');
}
// √a : √b
for (const m of [2, 3, 5, 6, 7]) for (const k of range(2, 6)) {
  const a = m * k * k;
  b.add(`√${a} : √${m} бөліндісінің мәнін табыңыз.`, k, [k * k, a - m, `√${k}`],
    `√${a} : √${m} = √(${a} : ${m}) = √${k * k} = ${k}.`, 'easy');
}
// (√a + √c)(√a − √c) = a − c
const nonSq = range(2, 30).filter((x) => !isSq(x));
for (let i = 0; i < nonSq.length; i += 2) for (let j = 1; j < 6; j++) {
  const a = nonSq[i] + 0, c = nonSq[(i + j * 3) % nonSq.length];
  if (a === c) continue;
  b.add(`(√${a} + √${c})(√${a} − √${c}) өрнегінің мәнін табыңыз.`, a - c, [a + c, c - a, (a - c) * 2],
    `Квадраттар айырымы: (√${a})² − (√${c})² = ${a} − ${c} = ${num(a - c)}.`, 'medium');
}
// (√a + √c)² with a = mu², c = mv²
for (const m of [2, 3, 5]) for (const u of range(1, 4)) for (const v of range(u + 1, 5)) {
  const a = m * u * u, c = m * v * v, r = a + c + 2 * m * u * v;
  b.add(`(√${a} + √${c})² өрнегінің мәнін табыңыз.`, r, [a + c, a + c + m * u * v, a + c - 2 * m * u * v],
    `(√${a} + √${c})² = ${a} + 2√${a * c} + ${c} = ${a} + ${2 * m * u * v} + ${c} = ${r}.`, 'hard');
}
// Rationalising k·m/√m = k√m
for (const m of SQF) for (const k of range(1, 6)) {
  const c = k * m;
  b.add(`${c}/√${m} бөлшегінің бөліміндегі иррационалдықтан арылыңыз.`, k === 1 ? `√${m}` : `${k}√${m}`,
    [`${c}√${m}`, `${c * m}`, `√${c}`, `${c}/${m}`],
    `${c}/√${m} = ${c}√${m}/${m} = ${k === 1 ? '' : k}√${m}.`, 'medium');
}
// c/(√a + √d) with a − d = c → √a − √d
for (const c of range(1, 4)) for (const d of nonSq.slice(0, 14)) {
  const a = d + c;
  if (isSq(a)) continue;
  b.add(`${c}/(√${a} + √${d}) бөлшегінің бөліміндегі иррационалдықтан арылыңыз.`, `√${a} − √${d}`,
    [`√${a} + √${d}`, `(√${a} − √${d})/${c + 1}`, `√${a - d}`, `${c}(√${a} − √${d})`],
    `Алым мен бөлімді (√${a} − √${d})-ға көбейтеміз: бөлім ${a} − ${d} = ${c}, сондықтан нәтиже √${a} − √${d}.`, 'hard');
}
// Fraction arithmetic
const r = rng(101);
const opsSeen = new Set<string>();
for (let i = 0; i < 260 && b.size < 520; i++) {
  const q1 = r.int(2, 12), q2 = r.int(2, 12), p1 = r.int(1, q1 - 1), p2 = r.int(1, q2 - 1);
  const op = r.pick(['+', '−', '·', ':'] as const);
  const key = `${p1}/${q1}${op}${p2}/${q2}`;
  if (opsSeen.has(key)) continue;
  opsSeen.add(key);
  const A = new Frac(p1, q1), B = new Frac(p2, q2);
  if (op === '+') {
    b.add(`${p1}/${q1} + ${p2}/${q2} қосындысын табыңыз.`, A.add(B), [new Frac(p1 + p2, q1 + q2), new Frac(p1 + p2, q1 * q2), A.add(B).add(new Frac(1, q1 * q2))],
      `Ортақ бөлімге келтіреміз: ${p1 * q2}/${q1 * q2} + ${p2 * q1}/${q1 * q2} = ${A.add(B)}.`, 'easy');
  } else if (op === '−') {
    b.add(`${p1}/${q1} − ${p2}/${q2} айырмасын табыңыз.`, A.sub(B), [new Frac(p1 - p2, q1 - q2 || 1), B.sub(A), A.add(B)],
      `Ортақ бөлімге келтіреміз: ${p1 * q2}/${q1 * q2} − ${p2 * q1}/${q1 * q2} = ${A.sub(B)}.`, 'easy');
  } else if (op === '·') {
    b.add(`${p1}/${q1} · ${p2}/${q2} көбейтіндісін табыңыз.`, A.mul(B), [A.div(B), new Frac(p1 * p2, q1 + q2), A.add(B)],
      `Алымды алымға, бөлімді бөлімге көбейтеміз: ${p1 * p2}/${q1 * q2} = ${A.mul(B)}.`, 'easy');
  } else {
    b.add(`${p1}/${q1} : ${p2}/${q2} бөліндісін табыңыз.`, A.div(B), [A.mul(B), B.div(A), new Frac(p1 * p2, q1 * q2 + 1)],
      `Бөлуді кері бөлшекке көбейтумен ауыстырамыз: ${p1}/${q1} · ${q2}/${p2} = ${A.div(B)}.`, 'medium');
  }
}
// Values of literal expressions
for (const a of range(-4, 6)) for (const c of range(-3, 5)) {
  if (a === c || a === 0 || c === 0) continue;
  b.add(`a = ${num(a)}, b = ${num(c)} болғанда a² − 2ab + b² өрнегінің мәнін табыңыз.`, (a - c) ** 2,
    [a * a + c * c, (a + c) ** 2, a * a - c * c], `a² − 2ab + b² = (a − b)² = (${num(a)} − ${num(c)})² = ${num((a - c) ** 2)}.`, Math.abs(a) + Math.abs(c) > 6 ? 'medium' : 'easy');
}
for (const a of range(2, 9)) for (const c of range(1, a - 1)) {
  b.add(`a = ${a}, b = ${c} болғанда (a² − b²)/(a − b) өрнегінің мәнін табыңыз.`, a + c, [a - c, a * a - c * c, (a * a + c * c) / (a - c)],
    `(a² − b²)/(a − b) = a + b = ${a} + ${c} = ${a + c}.`, 'medium');
}
// Order of operations
for (let i = 0; i < 60; i++) {
  const x = r.int(10, 60), y = r.int(2, 9), z = r.int(2, 9), e = r.int(2, 6), w = e * r.int(2, 9);
  const v = x - y * z + w / e;
  b.add(`${x} − ${y}·${z} + ${w} : ${e} өрнегінің мәнін табыңыз.`, v, [((x - y) * z + w) / e, (x - y) * z + w / e, x - y * z + w * e],
    `Алдымен көбейту мен бөлу: ${y}·${z} = ${y * z}, ${w} : ${e} = ${w / e}; содан кейін ${x} − ${y * z} + ${w / e} = ${num(v)}.`, 'easy');
}
// Greatest of k√m numbers
const pool = SQF.flatMap((m) => range(2, 6).map((k) => ({ k, m, v: k * k * m })));
for (let i = 0; i < 50; i++) {
  const four: typeof pool = [];
  while (four.length < 4) {
    const p = r.pick(pool);
    if (!four.some((f) => f.v === p.v)) four.push(p);
  }
  const best = four.reduce((x, y) => (y.v > x.v ? y : x));
  const s = (p: (typeof pool)[number]) => `${p.k}√${p.m}`;
  b.add(`${four.map(s).join('; ')} сандарының ең үлкенін табыңыз.`, s(best), four.filter((f) => f !== best).map(s),
    `Әр санды түбір астына енгіземіз: ${four.map((f) => `${s(f)} = √${f.v}`).join(', ')}. Ең үлкені — ${s(best)}.`, 'medium');
}

export const questions = b.out;
