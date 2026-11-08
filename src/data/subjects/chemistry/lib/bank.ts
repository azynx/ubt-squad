import type { SubjectQuestion } from '../../types';

// Question-bank helper for generated items. Every item gets a deterministic option order
// (seeded by its text), so ids, options and keys are identical on every load.

export type Difficulty = SubjectQuestion['difficulty'];

export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Deterministic pseudo-random generator (mulberry32). */
export function rng(seed: number | string) {
  let s = typeof seed === 'string' ? hash(seed) : seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], seed: string): T[] {
  const a = [...items];
  const r = rng(seed);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** k items from a pool, deterministic for the seed. */
export function sample<T>(pool: readonly T[], k: number, seed: string): T[] {
  return shuffle(pool, seed).slice(0, k);
}

const norm = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[«»"'.,!?:;()\-–—_\s]+/g, ' ').trim();

/** Number with a decimal comma, rounded to `d` digits. */
export function fmt(n: number, d = 2): string {
  const r = Math.round(n * 10 ** d) / 10 ** d;
  return String(Object.is(r, -0) ? 0 : r).replace('.', ',');
}

/** Capitalises the first letter (Kazakh locale). */
export const cap = (s: string) => s.charAt(0).toLocaleUpperCase('kk') + s.slice(1);

export function createBank(prefix: string) {
  const out: SubjectQuestion[] = [];
  const seen = new Set<string>();
  let n = 0;

  function push(topicId: string, text: string, options: string[], answer: number | number[], explanation: string, difficulty: Difficulty) {
    const key = norm(text + ' | ' + [...options].sort().join(' | '));
    if (seen.has(key)) return false;
    seen.add(key);
    out.push({ id: `${prefix}_${String(++n).padStart(4, '0')}`, topicId, text, options, answer, explanation, difficulty });
    return true;
  }

  /**
   * Single-choice item: the right option plus the first three distinct distractors
   * (four options). Returns false when there are not enough distinct distractors.
   */
  function add(topicId: string, text: string, correct: string, wrong: string[], explanation: string, difficulty: Difficulty = 'medium', count = 4): boolean {
    const used = new Set([norm(correct)]);
    const picked: string[] = [];
    for (const w of wrong) {
      const k = norm(w);
      if (!w.trim() || used.has(k)) continue;
      used.add(k);
      picked.push(w);
      if (picked.length === count - 1) break;
    }
    if (picked.length < Math.min(3, count - 1)) return false;
    const opts = shuffle([correct, ...picked], text + correct);
    return push(topicId, text, opts, opts.indexOf(correct), explanation, difficulty);
  }

  /** Multiple-answer item (ҰБТ "бір немесе бірнеше дұрыс жауап"): 2–3 right options among 6. */
  function addMulti(topicId: string, text: string, right: string[], wrong: string[], explanation: string, difficulty: Difficulty = 'hard'): boolean {
    const r = [...new Set(right)];
    const w = [...new Set(wrong)].filter((x) => !r.includes(x));
    if (r.length < 2 || r.length + w.length < 5) return false;
    const opts = shuffle([...r, ...w.slice(0, 6 - r.length)], text + r.join());
    const keys = r.map((x) => opts.indexOf(x)).sort((a, b) => a - b);
    return push(topicId, text, opts, keys, explanation, difficulty);
  }

  /**
   * Matching item (ҰБТ "сәйкестендіру"): pairs are shown in the text, options are
   * letter codes such as "1–B, 2–A, 3–C"; one code is right, three are permutations.
   */
  function addMatch(topicId: string, title: string, pairs: [string, string][], explanation: string, difficulty: Difficulty = 'medium'): boolean {
    if (pairs.length < 3 || new Set(pairs.map((p) => norm(p[1]))).size !== pairs.length) return false;
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const right = shuffle(pairs.map((p) => p[1]), title + pairs.map((p) => p[0]).join());
    const code = (perm: number[]) => perm.map((r, i) => `${i + 1}–${letters[r]}`).join(', ');
    const truePerm = pairs.map((p) => right.indexOf(p[1]));
    const perms: number[][] = [];
    const permute = (rest: number[], acc: number[]) => {
      if (!rest.length) { perms.push(acc); return; }
      rest.forEach((x, i) => permute([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, x]));
    };
    permute(pairs.map((_, i) => i), []);
    const wrong = shuffle(perms.filter((p) => p.join() !== truePerm.join()), title).map(code);
    const text = `${title}\n${pairs.map((p, i) => `${i + 1}) ${p[0]}`).join('\n')}\n${right.map((r, i) => `${letters[i]}) ${r}`).join('\n')}`;
    return add(topicId, text, code(truePerm), wrong, explanation, difficulty);
  }

  return { add, addMulti, addMatch, out, count: () => out.length };
}

type AnyBank = ReturnType<typeof createBank>;

/**
 * Questions from a checked fact table of pairs (a ↔ b): "a → ?" with other b's as distractors,
 * optionally "b → ?" with other a's, and matching items of three pairs.
 * Values that occur for several keys are never used as distractors for each other.
 */
export function factPairs(bank: AnyBank, topicId: string, pairs: [string, string][], opt: {
  fwd: (a: string) => string; rev?: (b: string) => string; why?: (a: string, b: string) => string;
  match?: string; matchCount?: number; difficulty?: Difficulty; seed?: string;
}) {
  const d = opt.difficulty ?? 'easy';
  const why = opt.why ?? ((a, b2) => `${a} — ${b2}.`);
  const aOf = (b2: string) => pairs.filter((p) => p[1] === b2).map((p) => p[0]);
  for (const [a, v] of pairs) {
    const own = new Set(pairs.filter((p) => p[0] === a).map((p) => p[1]));
    bank.add(topicId, opt.fwd(a), v, shuffle(pairs.filter((p) => !own.has(p[1])).map((p) => p[1]), a + v), why(a, v), d);
    if (opt.rev) {
      const owners = new Set(aOf(v));
      bank.add(topicId, opt.rev(v), a, shuffle(pairs.filter((p) => !owners.has(p[0]) && !pairs.some((q) => q[0] === p[0] && q[1] === v)).map((p) => p[0]), v + a), why(a, v), d);
    }
  }
  if (opt.match) {
    const uniq = pairs.filter((p) => aOf(p[1]).length === 1 && pairs.filter((q) => q[0] === p[0]).length === 1);
    for (let i = 0; i < (opt.matchCount ?? 10) && uniq.length >= 3; i++) {
      const pick = sample(uniq, uniq.length >= 4 && i % 2 ? 4 : 3, (opt.seed ?? opt.match) + i);
      bank.addMatch(topicId, opt.match, pick, pick.map((p) => `${p[0]} — ${p[1]}`).join('; '), 'medium');
    }
  }
}
