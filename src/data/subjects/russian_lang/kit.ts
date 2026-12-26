import type { LessonBlock, LessonStep, Visual, VisualPreset, SubjectQuestion } from '../types';

// Short builders for lesson steps. The player shuffles options, so the right option goes first.
export const card = (title: string, text: string, visual?: Visual): LessonStep => ({ kind: 'card', title, text, visual });
export const choice = (prompt: string, options: string[], explain?: string): LessonStep => ({ kind: 'choice', prompt, options, answer: 0, explain });
export const tf = (statement: string, answer: boolean, explain?: string): LessonStep => ({ kind: 'truefalse', statement, answer, explain });
export const match = (prompt: string, pairs: [string, string][]): LessonStep => ({ kind: 'match', prompt, pairs });
export const order = (prompt: string, items: string[]): LessonStep => ({ kind: 'order', prompt, items });
/** Fill the gap: the first option is the answer. */
export const fill = (sentence: string, options: string[]): LessonStep => ({ kind: 'fill', sentence, answer: options[0], options });

export const tbl = (...rows: [string, string][]): Visual => ({ kind: 'table', rows });
export const fx = (text: string, caption?: string): Visual => ({ kind: 'formula', text, caption });
export const anim = (preset: VisualPreset, caption?: string): Visual => ({ kind: 'anim', preset, caption });
export const icons = (...items: [string, string][]): Visual => ({ kind: 'icons', items: items.map(([icon, label]) => ({ icon, label })) });

export const block = (id: string, title: string, goal: string, steps: LessonStep[]): LessonBlock => ({ id, title, goal, steps });

// ---------- question generation helpers (deterministic, so the bank is stable between builds) ----------

/** Small seeded PRNG (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(r: () => number, xs: readonly T[], n: number, exclude: (x: T) => boolean = () => false): T[] {
  const pool = xs.filter((x) => !exclude(x));
  const out: T[] = [];
  const used = new Set<number>();
  while (out.length < n && used.size < pool.length) {
    const i = Math.floor(r() * pool.length);
    if (used.has(i)) continue;
    used.add(i);
    out.push(pool[i]);
  }
  return out;
}

/**
 * Collects questions for one topic file: ids are `${prefix}_0001…`, the key is rotated so it is
 * not always A, and an item whose text + options already exist is skipped.
 */
/** Same normalisation as scripts/check-subjects.ts, so the bank never emits what the check rejects. */
export const normText = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[«»"'.,!?:;()\-–—_\s]+/g, ' ').trim();

export class Bank {
  readonly out: SubjectQuestion[] = [];
  private seen = new Set<string>();
  private n = 0;
  constructor(private prefix: string, private topicId: string) {}
  /** options[0] is the right answer. Returns false when skipped. */
  add(text: string, options: string[], explanation: string, difficulty: SubjectQuestion['difficulty']): boolean {
    const norm = options.map((o) => normText(o));
    if (new Set(norm).size !== options.length || options.length < 3 || norm.some((x) => !x)) return false;
    const key = normText(text) + '|' + [...norm].sort().join('|');
    if (this.seen.has(key)) return false;
    this.seen.add(key);
    const shift = this.n % options.length;
    const rotated = [...options.slice(shift), ...options.slice(0, shift)];
    this.out.push({
      id: `${this.prefix}_${String(++this.n).padStart(4, '0')}`,
      topicId: this.topicId,
      text,
      options: rotated,
      answer: (options.length - shift) % options.length,
      explanation,
      difficulty,
    });
    return true;
  }
  /** Multiple-answer item: `right` are the keys, `wrong` the rest. */
  addMulti(text: string, right: string[], wrong: string[], explanation: string, difficulty: SubjectQuestion['difficulty']): boolean {
    const all = [...right, ...wrong];
    const norm = all.map((o) => normText(o));
    if (new Set(norm).size !== all.length || right.length < 2) return false;
    const key = normText(text) + '|' + [...norm].sort().join('|');
    if (this.seen.has(key)) return false;
    this.seen.add(key);
    // interleave deterministically
    const r = rng(this.n * 7919 + all.length);
    const idx = all.map((_, i) => i).sort(() => r() - 0.5);
    const options = idx.map((i) => all[i]);
    const answer = idx.map((i, pos) => (i < right.length ? pos : -1)).filter((p) => p >= 0);
    this.out.push({ id: `${this.prefix}_${String(++this.n).padStart(4, '0')}`, topicId: this.topicId, text, options, answer, explanation, difficulty });
    return true;
  }
}

/**
 * "Find the item of category X" generator. `items` are [shown text, category, why].
 * For each item it makes up to `perItem` questions with distractors from other categories.
 */
export function oddOneByCategory(
  bank: Bank,
  items: readonly (readonly [string, string, string])[],
  prompt: (category: string) => string,
  opts: { perItem?: number; seed?: number; difficulty?: SubjectQuestion['difficulty']; nOptions?: number } = {},
) {
  const { perItem = 4, seed = 1, difficulty = 'easy', nOptions = 4 } = opts;
  const r = rng(seed);
  for (const [shown, cat, why] of items) {
    for (let k = 0; k < perItem; k++) {
      const others = pick(r, items, nOptions - 1, (x) => x[1] === cat || x[0] === shown);
      if (others.length < nOptions - 1) break;
      bank.add(prompt(cat), [shown, ...others.map((o) => o[0])], why, difficulty);
    }
  }
}

/** "What is X?" generator: the answer is the item's category; distractors are other category names. */
export function askCategory(
  bank: Bank,
  items: readonly (readonly [string, string, string])[],
  prompt: (shown: string) => string,
  categories: readonly string[],
  opts: { perItem?: number; seed?: number; difficulty?: SubjectQuestion['difficulty']; nOptions?: number } = {},
) {
  const { perItem = 2, seed = 2, difficulty = 'easy', nOptions = 4 } = opts;
  const r = rng(seed);
  for (const [shown, cat, why] of items) {
    for (let k = 0; k < perItem; k++) {
      const wrong = pick(r, categories, Math.min(nOptions - 1, categories.length - 1), (c) => c === cat);
      if (wrong.length < 2) break;
      bank.add(prompt(shown), [cat, ...wrong], why, difficulty);
    }
  }
}

export type Item = readonly [string, string, string];

/**
 * Parses a checked rule table: { category: "shown — why; shown — why" }.
 * `why` may be omitted; then the explanation is "shown → category".
 */
export function groups(spec: Record<string, string>): Item[] {
  const out: Item[] = [];
  for (const [cat, list] of Object.entries(spec)) {
    for (const raw of list.split(';')) {
      const e = raw.trim();
      if (!e) continue;
      // The explanation follows the first ' — '. A dash inside the shown text is written with a
      // no-break space before it (' — '), so it is not taken for the separator.
      const cut = e.indexOf(' — ');
      const shown = (cut < 0 ? e : e.slice(0, cut)).trim();
      const why = cut < 0 ? '' : e.slice(cut + 3).trim();
      out.push([shown, cat, why ? `${shown}: ${why}.` : `${shown} → ${cat}.`]);
    }
  }
  return out;
}

export interface DrillOpts {
  /** "Find the item of category X" prompt. */
  find?: (cat: string) => string;
  /** "Which category is X?" prompt; options are category labels. */
  ask?: (shown: string) => string;
  /** Multiple-answer prompt "Find all items of category X". */
  multi?: (cat: string) => string;
  odd?: number;
  askN?: number;
  multiN?: number;
  seed?: number;
  /** Category labels used as options in `ask`; defaults to all categories in the table. */
  labels?: string[];
  diff?: [SubjectQuestion['difficulty'], SubjectQuestion['difficulty'], SubjectQuestion['difficulty']];
}

/** Runs the three generators over one table. */
export function drill(bank: Bank, items: Item[], o: DrillOpts) {
  const cats = o.labels ?? [...new Set(items.map((i) => i[1]))];
  const [d1, d2, d3] = o.diff ?? ['easy', 'easy', 'medium'];
  const seed = o.seed ?? items.length;
  if (o.find) oddOneByCategory(bank, items, o.find, { perItem: o.odd ?? 3, seed, difficulty: d1 });
  if (o.ask && cats.length >= 3) askCategory(bank, items, o.ask, cats, { perItem: o.askN ?? 1, seed: seed + 1, difficulty: d2 });
  if (o.multi) {
    const r = rng(seed + 2);
    for (const cat of cats) {
      const mine = items.filter((i) => i[1] === cat);
      const other = items.filter((i) => i[1] !== cat);
      if (mine.length < 2 || other.length < 3) continue;
      for (let k = 0; k < (o.multiN ?? 6); k++) {
        const right = pick(r, mine, 2 + (k % 2));
        const wrong = pick(r, other, 5 - right.length);
        bank.addMulti(o.multi(cat), right.map((x) => x[0]), wrong.map((x) => x[0]),
          right.map((x) => x[2]).join(' '), d3);
      }
    }
  }
}

/**
 * Norm tables: [right form, wrong form, note?]. Makes "which is correct" items (right + its wrong
 * twin + other wrong forms) and "where is the mistake" items (one wrong + other right forms).
 */
export function normPairs(
  bank: Bank,
  pairs: readonly (readonly [string, string, string?])[],
  o: { right: string; wrong: string; per?: number; seed?: number; diff?: [SubjectQuestion['difficulty'], SubjectQuestion['difficulty']] },
) {
  const r = rng(o.seed ?? pairs.length * 31);
  const [d1, d2] = o.diff ?? ['easy', 'medium'];
  pairs.forEach(([ok, bad, note], i) => {
    const why = `Правильно: ${ok}.${note ? ' ' + note : ''}`;
    for (let k = 0; k < (o.per ?? 2); k++) {
      const others = pick(r, pairs, 2, (p) => p === pairs[i]);
      if (others.length < 2) return;
      bank.add(o.right, [ok, bad, ...others.map((p) => p[1])], why, d1);
      const others3 = pick(r, pairs, 3, (p) => p === pairs[i]);
      if (others3.length === 3) bank.add(o.wrong, [bad, ...others3.map((p) => p[0])], `Ошибка: «${bad}». ${why}`, d2);
    }
  });
}
