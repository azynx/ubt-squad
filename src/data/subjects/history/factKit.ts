import type { LessonBlock, LessonStep, SubjectQuestion, Visual } from '../types';
import { overlaps, parseTimeLabel } from '../../questionBank/historyDrill/types';

/**
 * Fact tables → test questions and micro-lesson blocks (used by history and law).
 *
 * One checked fact row feeds several items: an event gives "when?" and "what happened then?",
 * a pair (person, place, document, body, norm…) gives "who/what is this?" and "what is true
 * about it?", a term gives both directions too. Distractors are other rows of the same kind,
 * nearest topics first, and dates never overlap the key, so every item has exactly one right
 * option by construction. Output is deterministic: same facts → same ids, options and keys.
 */

/** [time label as in the drill bank, e.g. "1465 ж.", "XV ғ.", "б.з.б. VII–III ғғ."; event]. */
export type Ev = readonly [label: string, event: string];
/** [name, one distinctive fact]. */
export type Pair = readonly [name: string, fact: string];
/** [question, right option, three or more wrong options, explanation]. */
export type QA = readonly [text: string, answer: string, wrong: readonly string[], explanation: string];

export interface Group {
  /** The question asked about a fact, e.g. "Бұл кім?". Rows with the same ask share distractors. */
  ask: string;
  /** Emoji for lesson visuals. */
  icon: string;
  /** Block title in lessons, e.g. "Тұлғалар". */
  title: string;
  items: readonly Pair[];
  /** Only ask fact → name (for names that repeat, such as ages or numbers). */
  oneWay?: boolean;
}

export interface TopicFacts {
  /** Short topic name used in block titles. */
  title: string;
  /** Teaching sentences (1–3 short sentences) for the first card of each block. */
  intro: { dates?: string; groups?: readonly string[]; terms?: string; key?: string };
  events?: readonly Ev[];
  groups?: readonly Group[];
  /** [term, meaning]. */
  terms?: readonly Pair[];
  qa?: readonly QA[];
}

/** Topic code ("01"…) → facts. */
export type FactChunk = Record<string, TopicFacts>;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
function shuffle<T>(items: readonly T[], seed: string): T[] {
  const a = [...items];
  let s = hash(seed) || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0;
    s = Math.imul(s ^ (s >>> 13), 3266489909) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const cap = (s: string) => s.charAt(0).toLocaleUpperCase('kk') + s.slice(1);
export const norm = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[«»"'.,!?:;()\-–—_\s]+/g, ' ').trim();

interface Cand<T> { code: string; value: T }
interface DatedEv { label: string; event: string; range: [number, number] }

export interface Kit {
  questions(codes?: string[], skipTexts?: Set<string>): SubjectQuestion[];
  blocks(code: string): LessonBlock[];
}

/**
 * @param subject  subject id, used in question ids
 * @param short    short id part, e.g. "f" → history_f01_d01
 * @param topicId  topic code → official topic id
 */
export function makeKit(subject: string, short: string, chunk: FactChunk, topicId: (code: string) => string): Kit {
  const codes = Object.keys(chunk).sort();
  const dist = (a: string, b: string) => Math.abs(Number(a) - Number(b));
  const events: Cand<DatedEv>[] = [];
  const pairs = new Map<string, Cand<Pair>[]>();
  const terms: Cand<Pair>[] = [];
  for (const code of codes) {
    const f = chunk[code];
    for (const [label, event] of f.events ?? []) {
      const range = parseTimeLabel(label);
      if (!range) throw new Error(`${subject} ${code}: cannot read time label "${label}"`);
      events.push({ code, value: { label, event, range } });
    }
    for (const g of f.groups ?? []) {
      const list = pairs.get(g.ask) ?? [];
      for (const p of g.items) list.push({ code, value: p });
      pairs.set(g.ask, list);
    }
    for (const t of f.terms ?? []) terms.push({ code, value: t });
  }

  /** Distractor texts: own topic first (shuffled), then nearer topics. */
  function pick<T>(seed: string, code: string, pool: Cand<T>[], accept: (v: T) => boolean, text: (v: T) => string, correct: string, n = 3): string[] | null {
    const own = shuffle(pool.filter((c) => c.code === code), seed);
    const rest = shuffle(pool.filter((c) => c.code !== code), seed + '#').sort((a, b) => dist(a.code, code) - dist(b.code, code));
    const seen = new Set([norm(correct)]);
    const out: string[] = [];
    for (const c of [...own, ...rest]) {
      if (out.length === n) break;
      if (!accept(c.value)) continue;
      const t = text(c.value);
      if (seen.has(norm(t))) continue;
      seen.add(norm(t));
      out.push(t);
    }
    return out.length === n ? out : null;
  }
  const evText = (e: DatedEv) => cap(e.event);
  const notOverlap = (r: [number, number]) => (e: DatedEv) => !overlaps(e.range, r);
  const repeatsName = (ask: string, name: string) => (pairs.get(ask) ?? []).filter((c) => norm(c.value[0]) === norm(name)).length > 1;
  const repeatsFact = (ask: string, fact: string) => (pairs.get(ask) ?? []).filter((c) => norm(c.value[1]) === norm(fact)).length > 1;

  function questions(only?: string[], skipTexts = new Set<string>()): SubjectQuestion[] {
    const out: SubjectQuestion[] = [];
    const seen = new Set<string>();
    const push = (code: string, id: string, text: string, answer: string, wrong: readonly string[] | null, explanation: string, difficulty: SubjectQuestion['difficulty']) => {
      if (!wrong) return;
      const k = norm(text + ' | ' + [answer, ...wrong].join(' | '));
      if (seen.has(k) || skipTexts.has(norm(text))) return;
      seen.add(k);
      const position = hash(id) % (wrong.length + 1);
      const options = [...wrong];
      options.splice(position, 0, answer);
      out.push({ id: `${subject}_${short}${code}_${id}`, topicId: topicId(code), text, options, answer: position, explanation, difficulty });
    };
    for (const code of only ?? codes) {
      const f = chunk[code];
      if (!f) continue;
      const own = events.filter((e) => e.code === code);
      own.forEach(({ value: e }, i) => {
        const n = String(i + 1).padStart(2, '0');
        const precise = e.range[0] === e.range[1];
        push(code, `d${n}`, `${cap(e.event)}. Оқиғаның мерзімін көрсетіңіз.`, e.label,
          pick(`${code}d${n}`, code, events, notOverlap(e.range), (x) => x.label, e.label), `${e.label} — ${e.event}.`, precise ? 'medium' : 'easy');
        push(code, `e${n}`, `${e.label} болған оқиға:`, cap(e.event),
          pick(`${code}e${n}`, code, events, notOverlap(e.range), evText, e.event), `${e.label} — ${e.event}.`, 'medium');
      });
      // Chronology: which of four non-overlapping events came first / last.
      if (own.length >= 2) {
        own.forEach(({ value: e }, i) => {
          const n = String(i + 1).padStart(2, '0');
          for (const [kind, sign] of [['a', 1], ['z', -1]] as const) {
            const seed = `${code}${kind}${n}`;
            const chosen: DatedEv[] = [e];
            for (const c of [...shuffle(own, seed), ...shuffle(events.filter((x) => x.code !== code), seed).sort((a, b) => dist(a.code, code) - dist(b.code, code))]) {
              if (chosen.length === 4) break;
              if (chosen.some((x) => overlaps(x.range, c.value.range) || norm(x.event) === norm(c.value.event))) continue;
              chosen.push(c.value);
            }
            if (chosen.length < 4) continue;
            const sorted = [...chosen].sort((a, b) => sign * (a.range[0] - b.range[0]));
            if (sorted[0] !== e) continue; // only ask when this row is the key, so each row gives distinct items
            push(code, `${kind}${n}`, kind === 'a' ? 'Төмендегі оқиғалардың қайсысы ең ерте болды?' : 'Төмендегі оқиғалардың қайсысы ең кейін болды?',
              evText(e), chosen.slice(1).map(evText), sorted.map((x) => `${x.label} — ${x.event}`).join('; ') + '.', 'hard');
          }
        });
      }
      (f.groups ?? []).forEach((g, gi) => {
        const pool = pairs.get(g.ask) ?? [];
        g.items.forEach(([name, fact], i) => {
          const n = `${gi + 1}${String(i + 1).padStart(2, '0')}`;
          if (!repeatsFact(g.ask, fact)) {
            push(code, `p${n}`, `${cap(fact)}. ${g.ask}`, name,
              pick(`${code}p${n}`, code, pool, (v) => norm(v[0]) !== norm(name), (v) => v[0], name), `${name} — ${fact}.`, 'easy');
          }
          if (!g.oneWay && !repeatsName(g.ask, name)) {
            push(code, `f${n}`, `${name} туралы дұрыс тұжырым:`, cap(fact),
              pick(`${code}f${n}`, code, pool, (v) => norm(v[0]) !== norm(name), (v) => cap(v[1]), fact), `${name} — ${fact}.`, 'medium');
          }
        });
      });
      (f.terms ?? []).forEach(([term, meaning], i) => {
        const n = String(i + 1).padStart(2, '0');
        push(code, `t${n}`, `«${term}» ұғымының анықтамасы:`, cap(meaning),
          pick(`${code}t${n}`, code, terms, (v) => norm(v[0]) !== norm(term), (v) => cap(v[1]), meaning), `${term} — ${meaning}.`, 'easy');
        push(code, `m${n}`, `${cap(meaning)}. Бұл қандай ұғым?`, term,
          pick(`${code}m${n}`, code, terms, (v) => norm(v[0]) !== norm(term), (v) => v[0], term), `${term} — ${meaning}.`, 'medium');
      });
      (f.qa ?? []).forEach(([text, answer, wrong, explanation], i) => {
        push(code, `q${String(i + 1).padStart(2, '0')}`, text, answer, wrong.slice(0, 4), explanation, 'medium');
      });
    }
    return out;
  }

  const choice = (prompt: string, right: string, wrong: readonly string[], seed: string, explain: string): LessonStep => {
    const options = shuffle([right, ...wrong], seed);
    return { kind: 'choice', prompt, options, answer: options.indexOf(right), explain };
  };

  function blocks(code: string): LessonBlock[] {
    const f = chunk[code];
    if (!f) return [];
    const out: LessonBlock[] = [];
    const prefix = `${short}${code}`;
    const shorten = (s: string) => (s.length > 90 ? s.slice(0, 87).replace(/\s+\S*$/, '') + '…' : s);

    // 1. Dates
    const own = events.filter((e) => e.code === code).map((e) => e.value);
    if (own.length >= 3) {
      const sorted = [...own].sort((a, b) => a.range[0] - b.range[0]);
      const line: DatedEv[] = [];
      for (const e of sorted) if (!line.some((x) => overlaps(x.range, e.range))) line.push(e);
      const steps: LessonStep[] = [
        { kind: 'card', title: 'Негізгі оқиғалар', text: f.intro.dates ?? 'Тақырыптың негізгі оқиғаларын уақыт ретімен қарастырамыз.', visual: { kind: 'anim', preset: 'timeline', caption: `${sorted[0].label} → ${sorted[sorted.length - 1].label}` } },
        { kind: 'card', title: 'Даталарды есте сақта', text: 'Кестедегі оқиғалар уақыт ретімен берілген.', visual: { kind: 'table', rows: sorted.slice(0, 5).map((e) => [e.label, cap(e.event)] as [string, string]) } },
      ];
      const e0 = sorted[0];
      const d0 = pick(`${prefix}L1`, code, events, notOverlap(e0.range), (x) => x.label, e0.label);
      if (d0) steps.push(choice(`${cap(e0.event)} — қашан?`, e0.label, d0, prefix + 'c1', `${e0.label} — ${e0.event}.`));
      if (line.length >= 3) steps.push({ kind: 'order', prompt: 'Оқиғаларды уақыт ретімен орналастыр', items: line.slice(0, 5).map((e) => cap(e.event)) });
      const e1 = sorted[1];
      const fakeLabel = pick(`${prefix}L2`, code, events, notOverlap(e1.range), (x) => x.label, e1.label, 1);
      const truth = hash(prefix) % 2 === 0 || !fakeLabel;
      steps.push({ kind: 'truefalse', statement: `${truth ? e1.label : fakeLabel![0]} — ${e1.event}.`, answer: truth, explain: `${e1.label} — ${e1.event}.` });
      const e2 = sorted[2];
      const d2 = pick(`${prefix}L3`, code, events, notOverlap(e2.range), evText, e2.event);
      if (d2) steps.push(choice(`${e2.label} болған оқиға:`, cap(e2.event), d2, prefix + 'c3', `${e2.label} — ${e2.event}.`));
      out.push({ id: `${prefix}-dates`, title: `${f.title}: даталар`, goal: 'Негізгі оқиғалар мен олардың мерзімі', steps });
    }

    // 2. Groups (people, places, documents, bodies, norms…)
    (f.groups ?? []).forEach((g, gi) => {
      if (g.items.length < 3) return;
      const pool = pairs.get(g.ask) ?? [];
      const items = g.items.slice(0, 6);
      const visual: Visual = { kind: 'icons', items: items.slice(0, 6).map(([name]) => ({ icon: g.icon, label: name })) };
      const steps: LessonStep[] = [
        { kind: 'card', title: g.title, text: f.intro.groups?.[gi] ?? `${f.title}: ${g.title.toLocaleLowerCase('kk')}.`, visual },
        { kind: 'card', title: 'Қысқаша', text: 'Әрқайсысының басты белгісін есте сақта.', visual: { kind: 'table', rows: items.slice(0, 4).map(([n, x]) => [n, cap(x)] as [string, string]) } },
      ];
      const forMatch = items.filter(([n, x]) => !repeatsName(g.ask, n) && !repeatsFact(g.ask, x)).slice(0, 4);
      if (forMatch.length >= 2) steps.push({ kind: 'match', prompt: 'Сәйкестендір', pairs: forMatch.map(([n, x]) => [n, shorten(cap(x))] as [string, string]) });
      const [name, fact] = items[items.length > 4 ? 4 : items.length - 1];
      const wrong = pick(`${prefix}G${gi}`, code, pool, (v) => norm(v[0]) !== norm(name), (v) => v[0], name);
      if (wrong) steps.push(choice(`${cap(fact)}. ${g.ask}`, name, wrong, prefix + 'g' + gi, `${name} — ${fact}.`));
      const [tn, tf] = items[1];
      const other = pick(`${prefix}T${gi}`, code, pool, (v) => norm(v[0]) !== norm(tn) && norm(v[1]) !== norm(tf), (v) => v[1], tf, 1);
      const truth = hash(prefix + gi) % 2 === 1 || !other || !!g.oneWay;
      steps.push({ kind: 'truefalse', statement: `${tn} — ${truth ? tf : other![0]}.`, answer: truth, explain: `${tn} — ${tf}.` });
      out.push({ id: `${prefix}-g${gi + 1}`, title: `${f.title}: ${g.title.toLocaleLowerCase('kk')}`, goal: items.slice(0, 3).map((p) => p[0]).join(', '), steps });
    });

    // 3. Terms
    const ts = f.terms ?? [];
    if (ts.length >= 3) {
      const steps: LessonStep[] = [
        { kind: 'card', title: 'Негізгі ұғымдар', text: f.intro.terms ?? 'Тақырыптың негізгі ұғымдарын кестеден оқы.', visual: { kind: 'table', rows: ts.slice(0, 5).map(([t, m]) => [t, cap(m)] as [string, string]) } },
        { kind: 'match', prompt: 'Ұғымды анықтамасымен сәйкестендір', pairs: ts.slice(0, 4).map(([t, m]) => [t, shorten(cap(m))] as [string, string]) },
      ];
      const [t0, m0] = ts[ts.length > 4 ? 4 : ts.length - 1];
      const w0 = pick(`${prefix}M`, code, terms, (v) => norm(v[0]) !== norm(t0), (v) => v[0], t0);
      if (w0) steps.push({ kind: 'fill', sentence: `___ — ${m0}.`, answer: t0, options: shuffle([t0, ...w0], prefix + 'f') });
      const [t1, m1] = ts[1];
      const w1 = pick(`${prefix}N`, code, terms, (v) => norm(v[0]) !== norm(t1), (v) => cap(v[1]), m1);
      if (w1) steps.push(choice(`«${t1}» дегеніміз:`, cap(m1), w1, prefix + 'n', `${t1} — ${m1}.`));
      out.push({ id: `${prefix}-terms`, title: `${f.title}: ұғымдар`, goal: ts.slice(0, 3).map((t) => t[0]).join(', '), steps });
    }

    // 4. Key questions
    const qa = f.qa ?? [];
    if (qa.length >= 2) {
      const steps: LessonStep[] = [{ kind: 'card', title: 'Маңыздысы', text: f.intro.key ?? 'Тақырыптың түйінді мәселелерін тексеріп көрейік.', visual: { kind: 'anim', preset: subject === 'law' ? 'scales' : 'book' } }];
      qa.slice(0, 5).forEach(([text, answer, wrong, explanation], i) => {
        steps.push(choice(text, answer, wrong.slice(0, 3), prefix + 'q' + i, explanation));
        if (i === (qa.length > 3 ? 1 : 0)) steps.push({ kind: 'card', title: 'Есте сақта', text: explanation });
      });
      out.push({ id: `${prefix}-key`, title: `${f.title}: негізгі сұрақтар`, goal: 'Тақырыптың түйінді мәселелері', steps });
    }
    return out;
  }

  return { questions, blocks };
}

// Shorthands for the usual groups.
export const people = (items: readonly Pair[]): Group => ({ ask: 'Бұл кім?', icon: '👤', title: 'Тұлғалар', items });
export const places = (items: readonly Pair[]): Group => ({ ask: 'Бұл қай жер немесе ескерткіш?', icon: '📍', title: 'Орындар мен ескерткіштер', items });
export const works = (items: readonly Pair[]): Group => ({ ask: 'Бұл қай құжат немесе шығарма?', icon: '📜', title: 'Құжаттар мен шығармалар', items });
