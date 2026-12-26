import { findTopicById } from '../topicStructure';
import { normalizeQuestionText, type QuestionBankItem } from '../types';
import { overlaps, parseTimeLabel, type FactChunk, type DrillEntity } from './types';

/** Kind of drill question, kept in tags as `drill:<kind>` so trainers can filter. */
export type DrillKind = 'date' | 'event' | 'person' | 'fact' | 'term' | 'meaning';

export interface ChronoEvent {
  id: string;
  topicId: string;
  sectionId: string;
  label: string;
  event: string;
  range: [number, number];
}

// Small deterministic hash so options and answer letters are identical on client and server.
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
function seededShuffle<T>(items: T[], seed: string): T[] {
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

const cap = (s: string) => s.charAt(0).toLocaleUpperCase('kk') + s.slice(1);
const key = (s: string) => normalizeQuestionText(s.normalize('NFKC'));
const letters = ['A', 'B', 'C', 'D'] as const;

interface Candidate<T> { topicId: string; value: T }

/** Picks 3 distractors: same topic first, then the rest of the period. */
function pickDistractors<T>(
  seed: string,
  topicId: string,
  pool: Candidate<T>[],
  accept: (value: T) => boolean,
  text: (value: T) => string,
  correctText: string,
): string[] | null {
  const own = seededShuffle(pool.filter((c) => c.topicId === topicId), seed);
  const rest = seededShuffle(pool.filter((c) => c.topicId !== topicId), seed + '#');
  const seen = new Set([key(correctText)]);
  const out: string[] = [];
  for (const c of [...own, ...rest]) {
    if (out.length === 3) break;
    if (!accept(c.value)) continue;
    const t = text(c.value);
    if (seen.has(key(t))) continue;
    seen.add(key(t));
    out.push(t);
  }
  return out.length === 3 ? out : null;
}

const NOUN_QUESTION: Record<NonNullable<DrillEntity[2]>, string> = { p: 'бұл кім?', m: 'бұл қай орын?', b: 'бұл қай шығарма?' };

/** Builds every drill question of one chunk. Deterministic: same facts → same IDs, options, keys. */
export function buildDrillQuestions(chunk: FactChunk): QuestionBankItem[] {
  const out: QuestionBankItem[] = [];
  const seenQuestions = new Set<string>();
  const events: Candidate<{ label: string; event: string; range: [number, number] }>[] = [];
  const entities: Candidate<{ name: string; fact: string; kind: 'p' | 'm' | 'b' }>[] = [];
  const terms: Candidate<{ term: string; meaning: string }>[] = [];
  for (const [topicId, facts] of Object.entries(chunk)) {
    for (const [label, event] of facts.events) {
      const range = parseTimeLabel(label);
      if (range) events.push({ topicId, value: { label, event, range } });
    }
    for (const [name, fact, kind = 'p'] of facts.entities) entities.push({ topicId, value: { name, fact, kind } });
    for (const [term, meaning] of facts.terms) terms.push({ topicId, value: { term, meaning } });
  }

  const push = (topicId: string, id: string, kind: DrillKind, questionText: string, answer: string,
    distractors: string[] | null, explanation: string, difficulty: QuestionBankItem['difficulty']) => {
    const topic = findTopicById(topicId);
    if (!topic || !distractors || seenQuestions.has(key(questionText))) return;
    seenQuestions.add(key(questionText));
    const position = hash(id) % 4;
    const texts = [...distractors];
    texts.splice(position, 0, answer);
    out.push({
      id, subjectId: 'history', sectionId: topic.sectionId, topicId, topicName: topic.name,
      questionText, options: texts.map((text, n) => ({ id: letters[n], text })),
      correctAnswer: letters[position], explanation, difficulty,
      sourceType: 'ai_generated', status: 'published', visibility: 'public',
      createdAt: '2026-11-05T00:00:00Z', usageCount: 0,
      tags: ['drill:2026-11', `drill:${kind}`],
      normalizedQuestionText: normalizeQuestionText(questionText),
    });
  };

  for (const [topicId, facts] of Object.entries(chunk)) {
    facts.events.forEach(([label, event], i) => {
      const range = parseTimeLabel(label);
      if (!range) return;
      const n = String(i + 1).padStart(2, '0');
      const precise = range[0] === range[1];
      const idDate = `qb_drill_${topicId}_d${n}`;
      push(topicId, idDate, 'date', `${cap(event)} қай уақытқа жатады?`, label,
        pickDistractors(idDate, topicId, events, (e) => !overlaps(e.range, range), (e) => e.label, label),
        `${cap(event)} — ${label}`, precise ? 'hard' : 'medium');
      const idEvent = `qb_drill_${topicId}_e${n}`;
      push(topicId, idEvent, 'event', `Мерзімі «${label}» болатын оқиғаны таңдаңыз.`, cap(event),
        pickDistractors(idEvent, topicId, events, (e) => !overlaps(e.range, range), (e) => cap(e.event), event),
        `${label}: ${event}.`, 'medium');
    });
    facts.entities.forEach(([name, fact, kind = 'p'], i) => {
      const n = String(i + 1).padStart(2, '0');
      const same = (e: { name: string; kind: string }) => e.kind === kind && key(e.name) !== key(name);
      const idPerson = `qb_drill_${topicId}_p${n}`;
      push(topicId, idPerson, 'person', `${cap(fact)} — ${NOUN_QUESTION[kind]}`, name,
        pickDistractors(idPerson, topicId, entities, same, (e) => e.name, name),
        `${name} — ${fact}.`, 'easy');
      const idFact = `qb_drill_${topicId}_f${n}`;
      push(topicId, idFact, 'fact', `${name} туралы дұрыс мәліметті таңдаңыз.`, cap(fact),
        pickDistractors(idFact, topicId, entities, same, (e) => cap(e.fact), fact),
        `${name} — ${fact}.`, 'medium');
    });
    facts.terms.forEach(([term, meaning], i) => {
      const n = String(i + 1).padStart(2, '0');
      const idTerm = `qb_drill_${topicId}_t${n}`;
      push(topicId, idTerm, 'term', `«${term}» ұғымының мағынасы:`, cap(meaning),
        pickDistractors(idTerm, topicId, terms, (t) => key(t.term) !== key(term), (t) => cap(t.meaning), meaning),
        `${term} — ${meaning}.`, 'easy');
      const idMeaning = `qb_drill_${topicId}_m${n}`;
      push(topicId, idMeaning, 'meaning', `${cap(meaning)} — бұл қандай ұғым?`, term,
        pickDistractors(idMeaning, topicId, terms, (t) => key(t.term) !== key(term), (t) => t.term, term),
        `${term} — ${meaning}.`, 'medium');
    });
  }
  return out;
}

/** Dated events of a chunk for the chronology trainer. */
export function chronologyEvents(chunk: FactChunk): ChronoEvent[] {
  const out: ChronoEvent[] = [];
  for (const [topicId, facts] of Object.entries(chunk)) {
    const topic = findTopicById(topicId);
    if (!topic) continue;
    facts.events.forEach(([label, event], i) => {
      const range = parseTimeLabel(label);
      if (range) out.push({ id: `${topicId}_${i + 1}`, topicId, sectionId: topic.sectionId, label, event: cap(event), range });
    });
  }
  return out;
}
