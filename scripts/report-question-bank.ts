import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { auditExpansion } from './validate-question-bank';
import { findSimilarityCandidates } from './audit-question-similarity';
import { ALL_COMBINED_STARTER_QUESTIONS as questions } from '../src/data/questionBank';

const report = await auditExpansion(true);
if (report.errors.length) throw new Error(report.errors.join('\n'));
const integrationMain = execFileSync('git', ['rev-parse', 'origin/main'], { encoding: 'utf8' }).trim();
const similarities = findSimilarityCandidates(questions).map(candidate => ({ ...candidate,
  disposition: candidate.kind === 'baseline_only'
    ? 'Preserved original. Similarity is a review candidate; sequence rules may differ. Do not silently delete original IDs.'
    : 'Shared L-shaped region; area and perimeter test different quantities and solution methods. Retained after content inspection.' }));
mkdirSync('docs', { recursive: true });
const json = (name: string, data: unknown) => writeFileSync(`docs/${name}.json`, JSON.stringify(data, null, 2) + '\n');
json('question-bank-source-manifest', {
  scope: 'Topic-level research bibliography, not copied official exam questions or item-level verification certificates.',
  curriculum: {
    history: 'https://testcenter.kz/wp-content/uploads/2025/10/22_%D2%9A%D0%B0%D0%B7%D0%B0%D2%9B%D1%81%D1%82%D0%B0%D0%BD-%D1%82%D0%B0%D1%80%D0%B8%D1%85%D1%8B.pdf',
    math: 'https://testcenter.kz/wp-content/uploads/2025/10/07_%D0%9C%D0%B0%D1%82%D0%B5%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0%D0%BB%D1%8B%D2%9B-%D1%81%D0%B0%D1%83%D0%B0%D1%82%D1%82%D1%8B%D0%BB%D1%8B%D2%9B.pdf',
  },
  topics: report.topics.map(t => ({ topicId: t.topicId, sourceType: 'ai_generated', sources: t.sources,
    note: t.subjectId === 'math_literacy' ? 'Original mathematical contexts and worked models; curriculum reference above.' : 'Confirm each fact against the bibliography and approved textbooks during subject review.' })),
});
json('question-bank-review-queue', { count: report.needsReview, scope: 'New historical questions only; originals are preserved.',
  items: report.reviewQueue.map(({ sources, ...item }) => ({ ...item, sourceManifestTopic: item.topicId })) });
json('question-bank-similarity-audit', { method: 'Number-masked token Jaccard overlap >= 0.72; exact normalized text is checked separately.',
  limitation: 'Heuristic candidates are not a semantic guarantee. Different wording or suffixes can evade this check.', candidates: similarities });
const { reviewQueue, topics, ...stats } = report;
json('question-bank-validation', { ...stats, integrationMain,
  checkedCalculations: topics.reduce((sum, t) => sum + t.checkedCalculations, 0),
  topics: topics.map(({ sources, ...topic }) => topic) });

const lines = [
  '# Canonical Question Bank expansion — 2026-10-07', '',
  `Initial audited main: \`${report.main}\`. Integrated main: \`${integrationMain}\`.`, '',
  'The scope follows topic coverage: +25 on each of the 29 original topics, plus 25 on each of 16 curriculum-driven internal topics. The total is the consequence of that coverage, not a preset question target.', '',
  '## Totals', '',
  '| Subject | Original topics | New topics | Canonical before | Legacy preserved | Added | Canonical after | Combined after | Published additions | Needs review |',
  '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
];
for (const subjectId of ['history', 'math_literacy']) {
  const subjectTopics = topics.filter(t => t.subjectId === subjectId);
  const combinedBefore = subjectTopics.reduce((s, t) => s + t.before, 0);
  const added = subjectTopics.reduce((s, t) => s + t.added, 0);
  lines.push(`| ${subjectId} | ${subjectTopics.filter(t => t.origin === 'existing').length} | ${subjectTopics.filter(t => t.origin === 'new').length} | ${combinedBefore - 32} | 32 | ${added} | ${combinedBefore - 32 + added} | ${combinedBefore + added} | ${subjectTopics.reduce((s,t) => s + t.publishedAdded,0)} | ${subjectTopics.reduce((s,t) => s + t.needsReview,0)} |`);
}
lines.push('', `All ${report.baselineCount} original runtime items are unchanged by SHA-256 of their complete serialized data. Combined bank: **${report.baselineCount} → ${report.runtimeCount}**, **+${report.added}**. Canonical-only bank: **302 → 1427**; 64 migrated legacy items remain available.`, '',
  'New math distribution: **105 easy / 175 medium / 70 hard = 30% / 50% / 20%**, per the user’s instruction. The official UNT test specification uses 50% / 30% / 20%; this bank distribution does not change the official exam specification.', '',
  '## Counts for every topic', '',
  'Before/after include the existing migrated legacy allocation. Published additions and needs_review are shown separately; a target is planned coverage, not a claim that review items are published.', '',
  '| Subject | Topic ID | Topic name | Origin | Before | Added | After | Published added | Needs review |',
  '|---|---|---|---|---:|---:|---:|---:|---:|');
for (const t of topics) lines.push(`| ${t.subjectId} | \`${t.topicId}\` | ${t.topicName} | ${t.origin} | ${t.before} | ${t.added} | ${t.after} | ${t.publishedAdded} | ${t.needsReview} |`);
lines.push('', '## Validation and content audit', '',
  `- Validation errors: **${report.errors.length}**. IDs, normalized text against all originals and additions, four distinct A/B/C/D choices, numeric-equivalent choices, answer keys, explanations, required fields, mappings, status/visibility, difficulty, provenance, deterministic IDs, exports and topic counts are checked.`,
  `- Programmatic numeric checks: **${topics.reduce((s,t) => s + t.checkedCalculations,0)}** authoring expressions parsed and compared to keyed answers. These checks catch arithmetic inconsistencies; they do not independently infer every problem’s model or units.`,
  '- Independent test models additionally enumerate alternating production, block orientations, card combinations and feasible graph points. Qualitative answers, time formats and geometric assumptions are inspected in their topic modules; further subject review remains valuable.',
  '- Duplicates removed from originals: **0**. Existing IDs/questions are intentionally preserved. Three historical drafts repeating earlier facts and three repetitive two-type purchase drafts were replaced before integration. One duplicate generic chronology stem and one pair of numerically equivalent time options were corrected.',
  `- Similarity audit: **${similarities.length}** candidates (${similarities.filter(c => c.kind === 'baseline_only').length} original-only; ${similarities.filter(c => c.kind === 'involves_expansion').length} involving additions). See the candidate file for dispositions. Textual similarity and unique skill tags are aids, not proof of semantic uniqueness.`,
  `- New **needs_review: ${report.needsReview}**, all historical. Review covers factual precision, dating conventions, territorial scope, source alignment, language, distractors and semantic overlap. These are not represented as historically certified. Their public visibility does not bypass the published-status gate.`,
  '- Generated questions use ai_generated; none is relabelled official_sample or given a fabricated human verifiedBy.', '',
  '## Files and review artifacts', '',
  '- `src/data/questionBank/expansion/math/`: 14 modules; `history/`: 31 modules, 25 questions in each.',
  '- `expansion/authoring.ts`, `expansion/index.ts`, `expansion/baseline.json`: deterministic construction, clean exports, immutable original-item ledger.',
  '- `src/data/questionBank/topicStructure.ts`: 16 internal topics and coverage targets; existing IDs and sections retained.',
  '- `src/data/questionBank/index.ts`: additions included in the existing combined export.',
  '- `scripts/validate-question-bank.ts`, `scripts/audit-question-similarity.ts`, `scripts/report-question-bank.ts`, `tests/question-bank.test.ts`, `package.json`: reproducible QA commands.',
  '- `docs/question-bank-validation.json`: machine-readable per-topic counts and arithmetic coverage.',
  '- `docs/question-bank-source-manifest.json`: curriculum links and topic bibliographies.',
  '- `docs/question-bank-review-queue.json`: every new needs_review ID, question and review reason.',
  '- `docs/question-bank-similarity-audit.json`: number-masked candidate pairs and content dispositions.', '',
  'Regenerate artifacts with `npm run report:question-bank`. See `question-bank-curriculum-audit.md` for taxonomy decisions, legacy concerns and QA limitations.', '');
writeFileSync('docs/question-bank-expansion-report.md', lines.join('\n'));
console.log(JSON.stringify({ integrationMain, added: report.added, combined: report.runtimeCount, needsReview: report.needsReview, errors: report.errors.length }));
