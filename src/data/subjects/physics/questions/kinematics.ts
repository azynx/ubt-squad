import type { SubjectQuestion } from '../../types';

// Reference generator: numbers vary, the key is computed, distractors are typical mistakes.
// Because the answer is calculated, every generated item is correct by construction.
const T = 'physics@2026/topic/01';
const fmt = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');

/** Four distinct options: answer first, then the first distinct distractors. */
function options(answer: number, wrong: number[], unit: string): string[] | null {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of [answer, ...wrong]) {
    const s = `${fmt(v)} ${unit}`;
    if (v <= 0 || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
    if (out.length === 4) return out;
  }
  return null;
}

const out: SubjectQuestion[] = [];
let n = 0;
function add(text: string, opts: string[] | null, explanation: string, difficulty: SubjectQuestion['difficulty']) {
  if (!opts) return;
  // Rotate the key so it is not always A; the player shuffles options anyway.
  const shift = n % 4;
  const rotated = [...opts.slice(shift), ...opts.slice(0, shift)];
  out.push({ id: `physics_kin_${String(++n).padStart(4, '0')}`, topicId: T, text, options: rotated,
    answer: (4 - shift) % 4, explanation, difficulty });
}

// km/h → m/s
for (const kmh of [18, 36, 54, 72, 90, 108, 126, 144]) {
  add(`${kmh} км/сағ неше м/с-қа тең?`, options(kmh / 3.6, [kmh * 3.6, kmh / 36, kmh / 3.6 + 5], 'м/с'),
    `${kmh} ÷ 3,6 = ${fmt(kmh / 3.6)} м/с.`, 'easy');
}
// s = v·t
for (const [v, t] of [[5, 12], [12, 15], [20, 30], [8, 45], [25, 40], [15, 60]]) {
  add(`Дене ${v} м/с тұрақты жылдамдықпен ${t} с қозғалды. Ол қанша жол жүрді?`,
    options(v * t, [v + t, v * t / 2, t / v * 100], 'м'), `s = v·t = ${v}·${t} = ${v * t} м.`, 'easy');
}
// a = (v − v0) / t
for (const [v0, v, t] of [[0, 20, 4], [5, 25, 5], [10, 30, 10], [2, 14, 3], [0, 36, 6], [8, 20, 4]]) {
  const a = (v - v0) / t;
  add(`Дене жылдамдығын ${t} с ішінде ${v0} м/с-тан ${v} м/с-қа дейін бірқалыпты арттырды. Үдеуі қандай?`,
    options(a, [v / t, (v + v0) / t, (v - v0) * t], 'м/с²'), `a = (${v} − ${v0}) / ${t} = ${fmt(a)} м/с².`, 'medium');
}
// s = a·t² / 2 from rest
for (const [a, t] of [[2, 5], [3, 4], [4, 6], [1, 10], [5, 3], [6, 5]]) {
  const s = (a * t * t) / 2;
  add(`Тыныштықтан ${a} м/с² үдеумен қозғалған дене ${t} с ішінде қанша жол жүреді?`,
    options(s, [a * t * t, a * t, (a * t) / 2], 'м'), `s = a·t² / 2 = ${a}·${t * t} / 2 = ${fmt(s)} м.`, 'medium');
}
// free fall
for (const t of [1, 2, 3, 4, 5]) {
  const h = (10 * t * t) / 2;
  add(`Тыныштықтан еркін түскен дене ${t} с ішінде қанша биіктіктен құлайды? (g = 10 м/с²)`,
    options(h, [10 * t * t, 10 * t, h + 10], 'м'), `h = g·t² / 2 = 10·${t * t} / 2 = ${fmt(h)} м.`, 'medium');
}
// centripetal acceleration
for (const [v, r] of [[4, 2], [6, 3], [10, 5], [8, 4], [12, 6], [20, 10]]) {
  const a = (v * v) / r;
  add(`Радиусы ${r} м шеңбер бойымен ${v} м/с жылдамдықпен қозғалған дененің центрге тартқыш үдеуі қандай?`,
    options(a, [v / r, v * r, (v * v) / (2 * r)], 'м/с²'), `a = v² / R = ${v * v} / ${r} = ${fmt(a)} м/с².`, 'hard');
}
// period from N turns
for (const [N, t] of [[10, 2], [20, 5], [50, 10], [30, 6], [100, 25]]) {
  add(`Дөңгелек ${t} с ішінде ${N} айналым жасайды. Айналу периоды қандай?`,
    options(t / N, [N / t, t * N, t / N * 10], 'с'), `T = t / N = ${t} / ${N} = ${fmt(t / N)} с.`, 'medium');
}

export const questions = out;
