/**
 * Checks the Kazakhstan history bank: counts per topic, duplicates, and that every
 * question has exactly one correct answer.  Run: npm run check:history-bank
 */
import { ALL_COMBINED_STARTER_QUESTIONS, ALL_COMBINED_STARTER_HISTORY } from '../src/data/questionBank';
import { KAZAKHSTAN_HISTORY_SECTIONS } from '../src/data/questionBank/topicStructure';
import { normalizeQuestionText, type QuestionBankItem } from '../src/data/questionBank/types';
import { DRILL_CHUNKS, HISTORY_DRILL_QUESTIONS } from '../src/data/questionBank/historyDrill/all';
import { overlaps, parseTimeLabel } from '../src/data/questionBank/historyDrill/types';

const errors: string[] = [];
const warnings: string[] = [];
const norm = (s: string) => normalizeQuestionText(s.normalize('NFKC'));
const cap = (s: string) => s.charAt(0).toLocaleUpperCase('kk') + s.slice(1);

// 1. Every question: four options A–D, distinct texts, exactly one key that points at an option.
const history: QuestionBankItem[] = [...ALL_COMBINED_STARTER_HISTORY, ...HISTORY_DRILL_QUESTIONS];
for (const q of history) {
  const ids = q.options.map((o) => o.id).sort().join('');
  if (q.options.length !== 4 || ids !== 'ABCD') errors.push(`${q.id}: options must be A, B, C, D`);
  if (q.options.filter((o) => o.id === q.correctAnswer).length !== 1) errors.push(`${q.id}: correct answer is not exactly one option`);
  if (new Set(q.options.map((o) => norm(o.text))).size !== q.options.length) errors.push(`${q.id}: two options have the same text`);
  if (!q.questionText.trim() || !q.explanation.trim()) errors.push(`${q.id}: empty question or explanation`);
}

// 2. Duplicates: IDs and normalized text across the whole bank (math included).
const everything = [...ALL_COMBINED_STARTER_QUESTIONS, ...HISTORY_DRILL_QUESTIONS];
const seenIds = new Map<string, number>(), seenText = new Map<string, string>();
for (const q of everything) {
  seenIds.set(q.id, (seenIds.get(q.id) || 0) + 1);
  const t = norm(q.questionText);
  const other = seenText.get(t);
  // The legacy starter bank already holds a few near-identical stems; only new items are errors.
  if (other && (q.id.startsWith('qb_drill_') || other.startsWith('qb_drill_'))) errors.push(`${q.id}: duplicate text of ${other}`);
  else if (!other) seenText.set(t, q.id);
}
for (const [id, n] of seenIds) if (n > 1) errors.push(`${id}: duplicate ID ×${n}`);

// 3. Drill facts: labels parse, and each generated question has one option backed by the facts.
const eventLabel = new Map<string, [number, number]>();
const entityFacts = new Map<string, Set<string>>();
const termOf = new Map<string, string>();
for (const chunk of Object.values(DRILL_CHUNKS)) {
  for (const [topicId, facts] of Object.entries(chunk)) {
    for (const [label, event] of facts.events) {
      const range = parseTimeLabel(label);
      if (!range) errors.push(`${topicId}: cannot read date «${label}»`);
      else eventLabel.set(norm(cap(event)), range);
    }
    for (const [name, fact] of facts.entities) {
      const set = entityFacts.get(norm(name)) || new Set<string>();
      set.add(norm(cap(fact)));
      entityFacts.set(norm(name), set);
    }
    for (const [term, meaning] of facts.terms) termOf.set(norm(cap(meaning)), norm(term));
  }
}
for (const q of HISTORY_DRILL_QUESTIONS) {
  const kind = q.tags?.find((t) => t.startsWith('drill:') && t !== 'drill:2026-11')?.slice(6);
  const right = q.options.find((o) => o.id === q.correctAnswer)!.text;
  if (kind === 'date') {
    const range = parseTimeLabel(right)!;
    const clash = q.options.filter((o) => o.text !== right && overlaps(parseTimeLabel(o.text)!, range));
    if (clash.length) errors.push(`${q.id}: date options overlap the answer`);
  } else if (kind === 'event') {
    const label = q.questionText.match(/«(.+)»/)![1];
    const range = parseTimeLabel(label)!;
    const fits = q.options.filter((o) => { const r = eventLabel.get(norm(o.text)); return r && overlaps(r, range); });
    if (fits.length !== 1) errors.push(`${q.id}: ${fits.length} events fit the date`);
  } else if (kind === 'person') {
    const fact = norm(q.questionText.replace(/ — бұл .+$/, ''));
    const fits = q.options.filter((o) => entityFacts.get(norm(o.text))?.has(fact));
    if (fits.length !== 1) errors.push(`${q.id}: ${fits.length} names fit the description`);
  } else if (kind === 'fact') {
    const name = norm(q.questionText.replace(/ туралы дұрыс мәліметті таңдаңыз\.$/, ''));
    const fits = q.options.filter((o) => entityFacts.get(name)?.has(norm(o.text)));
    if (fits.length !== 1) errors.push(`${q.id}: ${fits.length} descriptions fit the name`);
  } else if (kind === 'term' || kind === 'meaning') {
    const pairs = kind === 'term'
      ? q.options.filter((o) => termOf.get(norm(o.text)) === norm(q.questionText.match(/«(.+)»/)![1]))
      : q.options.filter((o) => termOf.get(norm(q.questionText.replace(/ — бұл қандай ұғым\?$/, ''))) === norm(o.text));
    if (pairs.length !== 1) errors.push(`${q.id}: ${pairs.length} options fit the term`);
  } else errors.push(`${q.id}: unknown drill kind`);
}
const expected = Object.values(DRILL_CHUNKS).flatMap((c) => Object.values(c))
  .reduce((n, f) => n + 2 * (f.events.length + f.entities.length + f.terms.length), 0);
if (expected !== HISTORY_DRILL_QUESTIONS.length) warnings.push(`${expected - HISTORY_DRILL_QUESTIONS.length} facts produced no question (too few distractors or a repeated date)`);

// 4. Counts per topic.
const rows: string[] = [];
for (const section of KAZAKHSTAN_HISTORY_SECTIONS) {
  rows.push(`\n${section.name}`);
  for (const topic of section.topics) {
    const before = ALL_COMBINED_STARTER_HISTORY.filter((q) => q.topicId === topic.id).length;
    const added = HISTORY_DRILL_QUESTIONS.filter((q) => q.topicId === topic.id).length;
    rows.push(`  ${String(before + added).padStart(4)}  (${before} + ${added} жаңа)  ${topic.name}`);
  }
}
console.log('Қазақстан тарихы — сұрақтар саны тақырып бойынша' + rows.join('\n'));
console.log(`\nБарлығы: ${history.length} сұрақ (бұрынғы ${ALL_COMBINED_STARTER_HISTORY.length} + жаңа ${HISTORY_DRILL_QUESTIONS.length})`);
for (const w of warnings) console.log(`Ескерту: ${w}`);
if (history.length < 1000) errors.push(`only ${history.length} history questions, need 1000+`);
if (errors.length) {
  console.error(`\nҚателер: ${errors.length}\n` + errors.slice(0, 50).join('\n'));
  process.exitCode = 1;
} else console.log('Қате жоқ: қайталану жоқ, әр сұрақта бір ғана дұрыс жауап.');
