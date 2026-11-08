import { bank, items, rng } from '../gen/kit';

// 04 Есептеу жүйелері: conversions, arithmetic, comparisons. Keys come from Number.toString / parseInt.
const b = bank('cs_ns', 'cs@2026/topic/04');
const r = rng(4004);
const S = (n: number, base: number) => n.toString(base).toUpperCase();
const sub = (base: number) => String(base).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('');
const w = (n: number, base: number) => `${S(n, base)}${sub(base)}`;
const NAMES: Record<number, string> = { 2: 'екілік', 8: 'сегіздік', 10: 'ондық', 16: 'он алтылық' };

/** Wrong options written in the target base: neighbours, reversed digits, the number read in base 10. */
function wrongIn(n: number, base: number): string[] {
  const s = S(n, base);
  const cand = [S(n + 1, base), S(Math.max(1, n - 1), base), s.split('').reverse().join(''), S(n * 2, base), S(n + base, base), S(n, base === 2 ? 8 : 2)];
  return cand.filter((x) => x !== s);
}

const used = new Set<string>();
function conv(n: number, from: number, to: number, d: 'easy' | 'medium' | 'hard') {
  const key = `${n}:${from}:${to}`;
  if (used.has(key)) return;
  used.add(key);
  b.pick(`${w(n, from)} санын ${NAMES[to]} санау жүйесіне аударыңыз.`, S(n, to), wrongIn(n, to),
    `${w(n, from)} = ${n}₁₀ = ${w(n, to)}.${from === 2 && (to === 8 || to === 16) ? ` Екілік цифрларды оңнан ${to === 8 ? 'үштен' : 'төрттен'} топтаймыз.` : ''}`, d);
}

for (let i = 0; i < 90; i++) conv(r.int(5, 255), 10, 2, 'easy');
for (let i = 0; i < 90; i++) conv(r.int(5, 255), 2, 10, 'easy');
for (let i = 0; i < 50; i++) conv(r.int(8, 511), 10, 8, 'medium');
for (let i = 0; i < 50; i++) conv(r.int(8, 511), 8, 10, 'medium');
for (let i = 0; i < 50; i++) conv(r.int(16, 1023), 10, 16, 'medium');
for (let i = 0; i < 50; i++) conv(r.int(16, 1023), 16, 10, 'medium');
for (let i = 0; i < 40; i++) conv(r.int(8, 511), 2, 8, 'medium');
for (let i = 0; i < 40; i++) conv(r.int(16, 1023), 2, 16, 'medium');
for (let i = 0; i < 40; i++) conv(r.int(16, 1023), 16, 2, 'medium');
for (let i = 0; i < 30; i++) conv(r.int(8, 511), 8, 2, 'medium');
for (let i = 0; i < 20; i++) conv(r.int(64, 2047), 8, 16, 'hard');
for (let i = 0; i < 20; i++) conv(r.int(64, 2047), 16, 8, 'hard');

const ops: [string, (a: number, c: number) => number][] = [['+', (a, c) => a + c], ['−', (a, c) => a - c], ['·', (a, c) => a * c]];
for (let i = 0; i < 120; i++) {
  const [sym, fn] = ops[i % 3];
  const base = [2, 2, 8, 16][i % 4];
  let a = r.int(sym === '·' ? 3 : 10, sym === '·' ? 31 : 200);
  let c = r.int(sym === '·' ? 2 : 5, sym === '·' ? 15 : 150);
  if (sym === '−' && c >= a) [a, c] = [c + 1, a];
  const res = fn(a, c);
  b.pick(`Есептеңіз: ${w(a, base)} ${sym} ${w(c, base)} = ? (жауап ${NAMES[base]} жүйеде)`, S(res, base), wrongIn(res, base),
    `${a}₁₀ ${sym} ${c}₁₀ = ${res}₁₀ = ${w(res, base)}.`, base === 2 && sym !== '·' ? 'medium' : 'hard');
}

for (let i = 0; i < 70; i++) {
  const n = r.int(10, 1023);
  const ones = S(n, 2).split('').filter((c) => c === '1').length;
  const zeros = S(n, 2).length - ones;
  if (i % 2) b.num(`${n}₁₀ санының екілік жазбасында неше бірлік (1) бар?`, ones, [zeros || ones + 2, S(n, 2).length, ones + 1], '', `${n}₁₀ = ${w(n, 2)}: бірліктер саны ${ones}.`, 'medium');
  else if (zeros > 0) b.num(`${n}₁₀ санының екілік жазбасында неше нөл (0) бар?`, zeros, [ones, S(n, 2).length, zeros + 1], '', `${n}₁₀ = ${w(n, 2)}: нөлдер саны ${zeros}.`, 'medium');
}

for (let i = 0; i < 40; i++) {
  const n = r.int(3, 100000);
  const len = S(n, 2).length;
  b.num(`${n}₁₀ санының екілік жазбасында неше цифр бар?`, len, [len + 1, len - 1, String(n).length], '', `2^${len - 1} = ${2 ** (len - 1)} ≤ ${n} < 2^${len} = ${2 ** len}, сондықтан ${len} цифр.`, 'hard');
}

for (let i = 0; i < 50; i++) {
  const vals = [r.int(20, 255), r.int(20, 255), r.int(20, 255), r.int(20, 255)];
  if (new Set(vals).size < 4) continue;
  const bases = [2, 8, 16, 10];
  const shown = vals.map((v, k) => w(v, bases[(k + i) % 4]));
  const max = Math.max(...vals);
  const iMax = vals.indexOf(max);
  const min = Math.min(...vals);
  const big = i % 2 === 0;
  const right = big ? shown[iMax] : shown[vals.indexOf(min)];
  b.pick(`Сандардың ішіндегі ең ${big ? 'үлкені' : 'кішісі'}: ${shown.join(', ')}`, right, shown.filter((x) => x !== right),
    `Ондыққа аударамыз: ${shown.map((s, k) => `${s} = ${vals[k]}`).join('; ')}.`, 'hard');
}

for (const [num, base] of [['100', 7], ['100', 5], ['121', 4], ['101', 3], ['11', 9], ['1000', 3], ['24', 6], ['33', 5], ['210', 4], ['55', 7], ['100', 9], ['17', 8], ['1010', 3], ['144', 5], ['31', 12]] as [string, number][]) {
  const val = parseInt(num, base);
  b.num(`${num}ₓ = ${val}₁₀ болса, санау жүйесінің негізі x неге тең?`, base, [base + 1, base - 1, base + 2], '', `${num}${sub(base)} = ${val}₁₀, сондықтан x = ${base}.`, 'hard');
}

for (let i = 0; i < 30; i++) {
  const n = r.int(30, 999);
  const base = [3, 4, 5, 6, 7, 9][i % 6];
  const last = n % base;
  b.pick(`${n}₁₀ санын ${base}-дік санау жүйесінде жазғанда соңғы цифры қандай?`, String(last),
    [String((last + 1) % base), String((last + 2) % base), String(n % 10)].concat([String((last + 3) % base)]), `Соңғы цифр — ${base}-ке бөлгендегі қалдық: ${n} mod ${base} = ${last}. (${n}₁₀ = ${S(n, base)}${sub(base)})`, 'hard');
}

items(b, [
  ['Позициялық санау жүйесінде цифрдың мәні неге тәуелді?', 'Цифрдың санда тұрған орнына (позициясына)', ['Тек цифрдың өзіне', 'Санның ұзындығына ғана', 'Санның таңбасына'], 'Мысалы, 555 санында әр «5» әртүрлі мәнді білдіреді.', 'easy'],
  ['Позициялық емес санау жүйесіне мысал:', 'Рим санау жүйесі', ['Екілік жүйе', 'Сегіздік жүйе', 'Он алтылық жүйе'], 'Рим жүйесінде X барлық жерде 10-ды білдіреді.', 'easy'],
  ['Он алтылық санау жүйесінде қолданылатын символдар:', '0–9 цифрлары және A, B, C, D, E, F әріптері', ['Тек 0 және 1', '0–7 цифрлары', '0–9 цифрлары ғана'], 'ҰТО терминдері: он алтылық санау жүйесі.', 'easy'],
  ['Сегіздік санау жүйесінде қолданылатын цифрлар:', '0-ден 7-ге дейін', ['0-ден 8-ге дейін', '1-ден 8-ге дейін', '0 және 1'], 'Негізі 8 болса, цифрлар 0…7.', 'easy'],
  ['Он алтылық жүйедегі F цифры ондық жүйеде:', '15', ['16', '14', '10'], 'A = 10, B = 11, …, F = 15.', 'easy'],
  ['Екілік санның оң жағына бір нөл жазса, сан:', '2 есе артады', ['10 есе артады', '1-ге артады', 'Өзгермейді'], 'Барлық разряд бір позицияға солға жылжиды.', 'medium'],
  ['Бір сегіздік цифр неше екілік цифрмен (триада) жазылады?', '3', ['4', '2', '8'], '8 = 2³.', 'easy'],
  ['Бір он алтылық цифр неше екілік цифрмен (тетрада) жазылады?', '4', ['3', '2', '16'], '16 = 2⁴.', 'easy'],
]);

export const questions = b.out;
