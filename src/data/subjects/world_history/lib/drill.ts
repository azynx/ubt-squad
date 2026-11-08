import type { SubjectQuestion } from '../../types';
import { parseTimeLabel, overlaps } from '../../../questionBank/historyDrill/types';

/**
 * Question generator for fact tables (same idea as src/data/questionBank/historyDrill):
 * one checked row feeds several items, and every distractor is chosen so that it is
 * provably wrong for that row (other side of the table, or a non-overlapping date).
 * Everything is deterministic: the same rows always give the same ids, options and keys.
 */
export type Diff = SubjectQuestion['difficulty'];
export type Row = readonly [string, string];

/** Same normalisation as scripts/check-subjects.ts, so our dedupe matches the checker. */
export const norm = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[«»"'.,!?:;()\-–—_\s]+/g, ' ').trim();
export const cap = (s: string) => s.charAt(0).toLocaleUpperCase('kk') + s.slice(1);

export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
/** Small seeded generator (mulberry32). */
export function rand(seed: string): () => number {
  let s = hash(seed) || 1;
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
  const r = rand(seed);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const uniq = (xs: readonly string[]) => {
  const seen = new Set<string>();
  return xs.filter((x) => (seen.has(norm(x)) ? false : (seen.add(norm(x)), true)));
};

export class Bank {
  readonly questions: SubjectQuestion[] = [];
  private seen = new Set<string>();
  private n = 0;
  constructor(private prefix: string) {}

  /** Adds one item: the key plus the first distinct distractors. Returns false if it cannot. */
  add(topicId: string, text: string, correct: string, wrong: readonly string[], explanation: string,
    difficulty: Diff = 'medium', size = 4): boolean {
    const opts = [correct];
    const keys = new Set([norm(correct)]);
    for (const w of wrong) {
      if (opts.length === size) break;
      const k = norm(w);
      if (!k || keys.has(k)) continue;
      keys.add(k);
      opts.push(w);
    }
    if (opts.length < size) return false;
    const sig = norm(text) + '|' + [...keys].sort().join('|');
    if (this.seen.has(sig)) return false;
    this.seen.add(sig);
    const pos = hash(sig) % size;
    const options = opts.slice(1);
    options.splice(pos, 0, correct);
    this.questions.push({ id: `${this.prefix}_${String(++this.n).padStart(4, '0')}`, topicId, text, options,
      answer: pos, explanation, difficulty });
    return true;
  }
}

export interface Relation {
  topic: string;
  rows: readonly Row[];
  /** Asks for the right side when the left side is given. */
  fwd?: (a: string) => string;
  /** Asks for the left side when the right side is given. */
  back?: (b: string) => string;
  /** Asks which left item does NOT belong to the right side b (needs 3+ lefts with b). */
  not?: (b: string) => string;
  /** Question text of "choose the correct pair" items. */
  pair?: string;
  explain?: (a: string, b: string) => string;
  diff?: [Diff, Diff];
  /** Extra rows of the same kind, used only for distractors. */
  pool?: readonly Row[];
  /** How many "not" items per right side (default 3). */
  notPer?: number;
}

/** Two-direction items from a table. A distractor is never related to the asked item in any row. */
export function relation(bank: Bank, r: Relation) {
  const all = [...r.rows, ...(r.pool ?? [])];
  const has = new Set(all.map(([a, b]) => norm(a) + '→' + norm(b)));
  const rel = (a: string, b: string) => has.has(norm(a) + '→' + norm(b));
  const lefts = uniq(all.map((x) => x[0]));
  const rights = uniq(all.map((x) => x[1]));
  const ex = r.explain ?? ((a: string, b: string) => `${a} — ${b}.`);
  const [d0, d1] = r.diff ?? ['easy', 'medium'];
  for (const [a, b] of r.rows) {
    if (r.fwd) {
      const t = r.fwd(a);
      bank.add(r.topic, t, cap(b), shuffle(rights.filter((x) => !rel(a, x)), t + b).map(cap), ex(a, b), d0);
    }
    if (r.back) {
      const t = r.back(b);
      bank.add(r.topic, t, a, shuffle(lefts.filter((x) => !rel(x, b)), t + a), ex(a, b), d1);
    }
    if (r.pair) {
      const wrong: string[] = [];
      for (const [a2] of shuffle(r.rows.filter(([x]) => norm(x) !== norm(a)), a + b)) {
        const b3 = shuffle(rights.filter((x) => !rel(a2, x)), a2 + b)[0];
        if (b3) wrong.push(`${a2} — ${b3}`);
      }
      bank.add(r.topic, r.pair, `${a} — ${b}`, wrong, ex(a, b), 'medium');
    }
  }
  if (r.not) {
    const groups = new Map<string, string[]>();
    for (const [a, b] of r.rows) groups.set(b, [...(groups.get(b) ?? []), a]);
    for (const [b, members] of groups) {
      const ms = uniq(members);
      if (ms.length < 3) continue;
      const outsiders = lefts.filter((x) => !rel(x, b));
      const per = r.notPer ?? 3;
      for (let k = 0; k < per && k < outsiders.length; k++) {
        const t = r.not(b);
        const odd = shuffle(outsiders, t + k)[0];
        const three = shuffle(ms, t + k + 'm').slice(0, 3);
        bank.add(r.topic, t, odd, three, `${odd} — ${b} қатарына жатпайды; ${three.join(', ')} — ${b}.`, 'medium');
      }
    }
  }
}

const ASK = {
  p: ['Бұл кім?', 'Тарихи тұлға мен оған қатысты мәліметтің дұрыс сәйкестігі:'],
  m: ['Бұл қай жер?', 'Жер атауы мен оған қатысты мәліметтің дұрыс сәйкестігі:'],
  b: ['Бұл қай құжат не шығарма?', 'Құжат (шығарма) мен оған қатысты мәліметтің дұрыс сәйкестігі:'],
  o: ['Бұл қай ұйым не одақ?', 'Ұйым мен оған қатысты мәліметтің дұрыс сәйкестігі:'],
} as const;

/** People (p), places (m), documents or works (b), organisations (o): [name, fact]. */
export function people(bank: Bank, topic: string, rows: readonly Row[], kind: keyof typeof ASK = 'p', pool?: readonly Row[]) {
  relation(bank, {
    topic, rows, pool,
    fwd: (a) => `${a} туралы дұрыс мәлімет:`,
    back: (b) => `${cap(b)}. ${ASK[kind][0]}`,
    pair: ASK[kind][1],
    explain: (a, b) => `${a} — ${b}.`,
  });
}

/** Terms: [term, meaning]. */
export function terms(bank: Bank, topic: string, rows: readonly Row[], pool?: readonly Row[]) {
  relation(bank, {
    topic, rows, pool,
    fwd: (a) => `«${a}» ұғымының мағынасы:`,
    back: (b) => `${cap(b)}. Бұл қандай ұғым?`,
    explain: (a, b) => `${a} — ${b}.`,
  });
}

interface Ev { label: string; event: string; range: [number, number] }
const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV',
  'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
const century = (y: number) => (y < 0 ? `б.з.б. ${ROM[Math.ceil(-y / 100)]} ғ.` : `${ROM[Math.ceil(y / 100)]} ғ.`);
const centuryNo = (y: number) => (y < 0 ? -Math.ceil(-y / 100) : Math.ceil(y / 100));
const centuryLabel = (c: number) => (c < 0 ? `б.з.б. ${ROM[-c]} ғ.` : `${ROM[c]} ғ.`);
const kindOf = (e: Ev) => (/ғ\.|мыңжылдық/.test(e.label) ? 'c' : e.range[0] === e.range[1] ? 'y' : 'r');

export interface EventOptions {
  /** Extra dated rows used only as distractors and in chronology sets. */
  pool?: readonly Row[];
  /** "Which was earliest / latest" items (each), default 12. */
  chrono?: number;
  /** "Put in chronological order" items, default 12. */
  order?: number;
}

/**
 * Dated events: [time label, event]. Labels: "1453 ж.", "1337–1453 жж.", "б.з.б. 336–323 жж.",
 * "XV ғ.", "1789 ж. 14 шілде". An unreadable label throws, so a typo cannot slip through.
 */
export function events(bank: Bank, topic: string, rows: readonly Row[], o: EventOptions = {}) {
  const parse = (rs: readonly Row[]): Ev[] => rs.map(([label, event]) => {
    const range = parseTimeLabel(label);
    if (!range) throw new Error(`Bad time label: ${label}`);
    return { label, event, range };
  });
  const own = parse(rows);
  const all = [...own, ...parse(o.pool ?? [])];
  const apart = (a: Ev, b: Ev) => !overlaps(a.range, b.range);
  const before = (a: Ev, b: Ev) => a.range[1] < b.range[0];

  for (const e of own) {
    const others = all.filter((x) => apart(x, e));
    const sameKind = others.filter((x) => kindOf(x) === kindOf(e));
    const near = (xs: Ev[]) => [...xs].sort((p, q) => Math.abs(p.range[0] - e.range[0]) - Math.abs(q.range[0] - e.range[0]));
    // Date of an event: distractors are close-in-time dates of the same kind, then the rest.
    const t1 = `${cap(e.event)}. Мерзімі:`;
    const closeDates = shuffle(near(sameKind).slice(0, 6), t1).map((x) => x.label);
    bank.add(topic, t1, e.label, [...closeDates, ...shuffle(others, t1).map((x) => x.label)],
      `${e.label} — ${e.event}.`, e.range[0] === e.range[1] ? 'hard' : 'medium');
    // Event of a date.
    const t2 = `${e.label} болған оқиға:`;
    bank.add(topic, t2, cap(e.event), shuffle(others, t2).map((x) => cap(x.event)), `${e.label} — ${e.event}.`, 'medium');
    // Century of an exact year or a range inside one century.
    if (kindOf(e) !== 'c' && centuryNo(e.range[0]) === centuryNo(e.range[1])) {
      const c = centuryNo(e.range[0]);
      const t3 = `${cap(e.event)} (${e.label}) — бұл қай ғасыр?`;
      const near3 = [c - 1, c + 1, c + 2, c - 2].filter((x) => x !== 0 && Math.abs(x) <= 21).map(centuryLabel);
      bank.add(topic, t3, century(e.range[0]), near3, `${e.label} — ${century(e.range[0])}.`, 'easy');
    }
    // Correct pair.
    const wrong: string[] = [];
    for (const x of shuffle(own.filter((x) => x !== e), e.event)) {
      const y = shuffle(all.filter((z) => apart(z, x)), x.event + e.event)[0];
      if (y) wrong.push(`${x.label} — ${y.event}`);
    }
    bank.add(topic, 'Мерзім мен оқиғаның дұрыс сәйкестігі:', `${e.label} — ${e.event}`, wrong, `${e.label} — ${e.event}.`, 'medium');
  }

  // Chronology sets: drawn from the topic's own events, padded from the pool.
  const r = rand(topic + 'chrono' + own.length);
  const pick = <T>(xs: T[]) => xs[Math.floor(r() * xs.length)];
  const list = (xs: Ev[]) => xs.map((x) => `${x.label} — ${x.event}`).join('; ');
  const nChrono = o.chrono ?? 12;
  let made = 0;
  for (let tries = 0; made < nChrono * 2 && tries < nChrono * 40; tries++) {
    const first = made % 2 === 0;
    const key = pick(own);
    const rest = all.filter((x) => (first ? before(key, x) : before(x, key)));
    if (rest.length < 3) continue;
    const three = shuffle(rest, String(r())).slice(0, 3);
    const set = [key, ...three].sort((a, b) => a.range[0] - b.range[0]);
    const t = first ? 'Берілген оқиғалардың ішінде ең ерте болғаны:' : 'Берілген оқиғалардың ішінде ең кейін болғаны:';
    if (bank.add(topic, t, cap(key.event), three.map((x) => cap(x.event)), list(set), 'medium')) made++;
  }
  const nOrder = o.order ?? 12;
  made = 0;
  for (let tries = 0; made < nOrder && tries < nOrder * 40; tries++) {
    const set: Ev[] = [pick(own)];
    for (const x of shuffle(all, String(r()))) {
      if (set.length === 4) break;
      if (set.every((y) => apart(x, y))) set.push(x);
    }
    if (set.length < 4) continue;
    const shown = shuffle(set, String(r()));
    const sorted = [...shown].sort((a, b) => a.range[0] - b.range[0]);
    const seq = (xs: Ev[]) => xs.map((x) => shown.indexOf(x) + 1).join(', ');
    const right = seq(sorted);
    const perms: string[] = [];
    for (let k = 0; k < 12; k++) perms.push(seq(shuffle(shown, right + k)));
    const t = 'Оқиғаларды хронологиялық ретпен орналастырыңыз: ' + shown.map((x, i) => `${i + 1}) ${x.event}`).join('; ') + '.';
    if (bank.add(topic, t, right, perms, list(sorted), 'hard')) made++;
  }
}
