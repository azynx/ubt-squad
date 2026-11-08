import { bank, items, pairs, rng } from '../gen/kit';

// 05 Компьютердің логикалық негіздері. Expressions are random trees; keys come from evaluating them.
const b = bank('cs_log', 'cs@2026/topic/05');
const r = rng(5005);

type E = { s: string; f: (v: Record<string, boolean>) => boolean; leaf?: boolean };
const V = (n: string): E => ({ s: n, f: (v) => v[n], leaf: true });
const not = (a: E): E => ({ s: `¬${a.leaf ? a.s : `(${a.s})`}`, f: (v) => !a.f(v), leaf: true });
const bin = (op: string, fn: (x: boolean, y: boolean) => boolean) => (a: E, c: E): E => ({ s: `${a.leaf ? a.s : `(${a.s})`} ${op} ${c.leaf ? c.s : `(${c.s})`}`, f: (v) => fn(a.f(v), c.f(v)) });
const and = bin('∧', (x, y) => x && y), or = bin('∨', (x, y) => x || y), imp = bin('→', (x, y) => !x || y), eqv = bin('≡', (x, y) => x === y);
const OPS = [and, or, imp, eqv, and, or];

function expr(vars: string[], depth: number): E {
  if (depth === 0 || r.next() < 0.25) {
    const v = V(r.pick(vars));
    return r.next() < 0.3 ? not(v) : v;
  }
  const e = r.pick(OPS)(expr(vars, depth - 1), expr(vars, depth - 1));
  return r.next() < 0.15 ? not(e) : e;
}
const rows = (vars: string[]) => Array.from({ length: 2 ** vars.length }, (_, i) => Object.fromEntries(vars.map((n, k) => [n, Boolean((i >> (vars.length - 1 - k)) & 1)])));
const bit = (x: boolean) => (x ? '1' : '0');
const showVals = (v: Record<string, boolean>) => Object.entries(v).map(([k, x]) => `${k} = ${bit(x)}`).join(', ');

// How many rows of the truth table give F = 1
for (let i = 0; i < 160; i++) {
  const vars = i % 3 === 0 ? ['A', 'B'] : ['A', 'B', 'C'];
  const e = expr(vars, 2);
  if (!vars.every((n) => e.s.includes(n))) continue;
  const all = rows(vars);
  const k = all.filter((v) => e.f(v)).length;
  const N = all.length;
  b.pick(`F = ${e.s} өрнегінің ақиқаттық кестесінде неше жолда F = 1 болады?`, String(k),
    [N - k, k + 1, k - 1, N, k + 2].filter((x) => x >= 0 && x <= N && x !== k).map(String),
    `Барлық ${N} жиынды тексереміз: F = 1 болатындары ${k}, F = 0 болатындары ${N - k}.`, vars.length === 2 ? 'medium' : 'hard');
}

// Which expression is true for the given values (exactly one true)
for (let i = 0; i < 150; i++) {
  const vars = ['A', 'B', 'C'];
  const v = rows(vars)[r.int(0, 7)];
  const pool: E[] = [];
  for (let t = 0; t < 40 && pool.length < 12; t++) pool.push(expr(vars, 2));
  const tr = pool.filter((e) => e.f(v));
  const fa = pool.filter((e) => !e.f(v));
  if (!tr.length || fa.length < 3) continue;
  const right = tr[0].s;
  b.pick(`${showVals(v)} болғанда қай өрнектің мәні ақиқат (1)?`, right, fa.map((e) => e.s), `${right} = 1; қалғандары ${showVals(v)} жиынында 0-ге тең.`, 'medium');
}

// Value of an expression for given values, asked as "which set makes F false" (one false set among true ones)
for (let i = 0; i < 100; i++) {
  const vars = ['A', 'B', 'C'];
  const e = expr(vars, 2);
  const all = rows(vars);
  const zero = all.filter((v) => !e.f(v));
  const one = all.filter((v) => e.f(v));
  if (zero.length !== 1 || one.length < 3) continue;
  b.pick(`F = ${e.s}. Қай жиында F = 0 болады?`, showVals(zero[0]), one.map(showVals), `Тек ${showVals(zero[0])} жиынында F жалған.`, 'hard');
}

// Integer predicates: for which X is the statement true
const preds: [string, (x: number) => boolean][] = [];
for (const a of [2, 3, 4, 5, 6, 7]) for (const c of [8, 9, 10, 12]) {
  preds.push([`(X > ${a}) ∧ ¬(X > ${c})`, (x) => x > a && !(x > c)]);
  preds.push([`¬(X < ${a}) ∧ (X < ${c})`, (x) => !(x < a) && x < c]);
  preds.push([`(X < ${a}) ∨ (X > ${c})`, (x) => x < a || x > c]);
  preds.push([`¬((X > ${a}) → (X > ${c}))`, (x) => !(!(x > a) || x > c)]);
}
for (const [s, p] of preds) {
  const cand = [1, 3, 5, 7, 9, 11, 13, 15, 2, 4, 6, 8, 10, 12, 14];
  const yes = cand.filter(p), no = cand.filter((x) => !p(x));
  if (!yes.length || no.length < 3) continue;
  const right = yes[(s.length * 7) % yes.length];
  b.pick(`Қай X бүтін саны үшін «${s}» пікірі ақиқат?`, String(right), no.slice((s.length * 3) % Math.max(1, no.length - 3)).concat(no).map(String), `X = ${right} қойсақ, пікір ақиқат; ал басқа нұсқаларда жалған.`, 'medium');
}

// Truth table column → operation
const cols: [string, string, string][] = [
  ['0001', 'конъюнкция (A ∧ B)', 'Тек екеуі де 1 болғанда 1.'], ['0111', 'дизъюнкция (A ∨ B)', 'Тек екеуі де 0 болғанда 0.'],
  ['1101', 'импликация (A → B)', 'Тек 1 → 0 жағдайында 0.'], ['1001', 'эквиваленция (A ≡ B)', 'Мәндер тең болғанда 1.'],
  ['1110', '¬(A ∧ B)', 'Конъюнкцияның терістеуі.'], ['1000', '¬(A ∨ B)', 'Дизъюнкцияның терістеуі.'], ['0110', '¬(A ≡ B)', 'Мәндер әртүрлі болғанда 1.'],
];
for (const [col, name, why] of cols)
  b.pick(`A, B мәндері 00, 01, 10, 11 ретімен берілгенде F бағаны ${col.split('').join(', ')}. F қай операция?`, name, cols.map((c) => c[1]).filter((x) => x !== name), why, 'medium');
for (const n of [1, 2, 3, 4, 5, 6])
  b.pick(`${n} айнымалысы бар логикалық өрнектің ақиқаттық кестесінде неше жол (мәндер жиыны) бар?`, String(2 ** n), [String(n * 2), String(n * n), String(2 ** (n + 1))].concat(String(2 ** n + 1)), `Жолдар саны 2ⁿ = 2^${n} = ${2 ** n}.`, 'easy');

const laws: [string, string, string[]][] = [
  ['¬(A ∧ B)', '¬A ∨ ¬B', ['¬A ∧ ¬B', 'A ∨ B', '¬A ∧ B']], ['¬(A ∨ B)', '¬A ∧ ¬B', ['¬A ∨ ¬B', 'A ∧ B', 'A ∨ ¬B']],
  ['A → B', '¬A ∨ B', ['A ∨ ¬B', '¬A ∧ B', 'A ∧ ¬B']], ['¬¬A', 'A', ['¬A', '0', '1']], ['A ∨ ¬A', '1', ['0', 'A', '¬A']], ['A ∧ ¬A', '0', ['1', 'A', '¬A']],
  ['A ∧ (A ∨ B)', 'A', ['B', 'A ∧ B', 'A ∨ B']], ['A ∨ (A ∧ B)', 'A', ['B', 'A ∨ B', '¬A']], ['A ∧ 1', 'A', ['1', '0', '¬A']], ['A ∨ 1', '1', ['A', '0', '¬A']],
  ['A ∧ 0', '0', ['A', '1', '¬A']], ['A ∨ 0', 'A', ['0', '1', '¬A']], ['¬(A → B)', 'A ∧ ¬B', ['¬A ∧ B', '¬A ∨ B', 'A ∨ ¬B']], ['A ≡ B', '(A → B) ∧ (B → A)', ['A → B', '(A ∧ B) ∨ ¬A', 'A ∨ B']],
];
for (const [e, right, wrong] of laws) b.pick(`${e} өрнегіне мәндес өрнек:`, right, wrong, `Логика алгебрасының заңдары бойынша ${e} = ${right}.`, 'medium');

pairs(b, [['Конъюнктор', 'ЖӘНЕ (AND) операциясын орындайтын вентиль'], ['Дизъюнктор', 'НЕМЕСЕ (OR) операциясын орындайтын вентиль'], ['Инвертор', 'ЕМЕС (терістеу) операциясын орындайтын вентиль'], ['Сумматор', 'екілік сандарды қосатын логикалық схема']],
  (l) => `${l} деген не?`, (r2) => `«${r2}» қалай аталады?`, (l, r2) => `ҰТО терминдері: ${l} — ${r2}.`, 'easy');
pairs(b, [['Конъюнкция', 'логикалық көбейту (ЖӘНЕ)'], ['Дизъюнкция', 'логикалық қосу (НЕМЕСЕ)'], ['Инверсия', 'логикалық терістеу (ЕМЕС)'], ['Импликация', 'логикалық салдар (ЕГЕР…ОНДА)'], ['Эквиваленция', 'мәндестік (СОНДА ТЕК СОНДА ҒАНА)']],
  (l) => `«${l}» операциясының басқа атауы:`, (r2) => `«${r2}» операциясы қалай аталады?`, (l, r2) => `${l} — ${r2}.`, 'easy');

items(b, [
  ['Дизъюнкция қашан жалған болады?', 'Екі пікір де жалған болғанда ғана', ['Екі пікір де ақиқат болғанда', 'Бір пікір жалған болғанда', 'Ешқашан'], 'ҰТО терминдері: дизъюнкция — бастапқы екі пікір жалған болғанда ғана жалған.', 'easy'],
  ['Импликация A → B қашан жалған?', 'A = 1, B = 0 болғанда', ['A = 0, B = 1 болғанда', 'A = 0, B = 0 болғанда', 'A = 1, B = 1 болғанда'], 'Ақиқаттан жалған шықпайды.', 'medium'],
  ['Пікір дегеніміз:', 'Ақиқат не жалған екенін айтуға болатын хабарлы сөйлем', ['Кез келген сұраулы сөйлем', 'Леп белгісі бар сөйлем', 'Тек математикалық формула'], '«Астана — Қазақстанның астанасы» — ақиқат пікір.', 'easy'],
  ['Логикалық операциялардың орындалу реті (жақшасыз):', 'Терістеу, конъюнкция, дизъюнкция, импликация, эквиваленция', ['Дизъюнкция, конъюнкция, терістеу', 'Импликация, терістеу, конъюнкция', 'Солдан оңға қарай кез келген'], 'Алдымен ¬, сосын ∧, ∨, →, ≡.', 'medium'],
]);

export const questions = b.out;
