import { mkdirSync, writeFileSync } from 'node:fs';
import { curriculumCoverage } from '../src/curriculum/coverage';
import { QUESTION_CURRICULUM, CANONICAL_QUESTION_METADATA } from '../src/curriculum/questionMappings';
import { PROFILE_COMBINATIONS, SOURCE_CHECKED_ON, FULL_UNT_FORMAT_SOURCE, NTC_SPECIFICATIONS_SOURCE } from '../src/curriculum/registry';

const asOf=SOURCE_CHECKED_ON;
const rows=curriculumCoverage(asOf,CANONICAL_QUESTION_METADATA,QUESTION_CURRICULUM.mappings,QUESTION_CURRICULUM.reviewQueue);
const root=new URL('../docs/curriculum/',import.meta.url); mkdirSync(root,{recursive:true});
writeFileSync(new URL('coverage.json',root),JSON.stringify({asOf,scope:'Repository canonical metadata; published and reviewed mappings only count as coverage. No runtime Firestore inventory.',subjects:rows},null,2)+'\n');
writeFileSync(new URL('mapping-review-queue.json',root),JSON.stringify({asOf,items:QUESTION_CURRICULUM.reviewQueue},null,2)+'\n');
const md=[
  '# SQUAD Curriculum coverage', '', `Checked against current NTC full UNT sources on **${asOf}**.`,
  '', `[Specifications](${NTC_SPECIFICATIONS_SOURCE}) · [Full UNT format and combinations](${FULL_UNT_FORMAT_SOURCE})`,
  '', 'Coverage means published repository questions with an unambiguous curriculum crosswalk. It is not mastery, complete editorial question validation, an exam weight, or a Firestore inventory. Draft/needs_review questions and heuristic legacy migrations do not count. Mock UNT demonstration seeds are excluded from canonical coverage.',
  '', 'Skills include coarse foundation reasoning units (one per official topic), preserved legacy bank units, and six granular Python units. A skill record is not a lesson or completed content. Learning-time estimates are deliberately null.',
  '', '| Subject | Sections | Topics | Skills | Questions / published | Mapped published | Topics covered / gaps | Skills without questions | Review queue | Twin | Recipe |',
  '|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|',
  ...rows.map(r=>`| ${r.name.ru} (${r.subjectId}) | ${r.officialSections} | ${r.officialTopics} | ${r.internalSkills} | ${r.questionCount} / ${r.publishedQuestions} | ${r.mappedPublishedQuestions} | ${r.topicsWithQuestions} / ${r.topicsWithoutQuestions.length} | ${r.skillsWithoutQuestions.length} | ${r.mappingReviewCount} | ${r.knowledgeTwinSupported ? 'Existing legacy topics only' : 'Unsupported; no fabricated evidence'} | ${r.learningRecipe} |`),
  '', '## Current profile combinations', '',
  'Eleven published NTC rows expand to sixteen concrete pairs. Foreign language expands to English, German and French; the language/literature row expands to matching Kazakh and Russian pairs.',
  '', ...PROFILE_COMBINATIONS.map(p=>`- ${p.name.ru} — official row ${p.officialRow}`),
  '', '## Major gaps and unresolved sources', '',
  ...rows.filter(r=>r.questionCount===0).map(r=>`- ${r.name.ru}: no repository canonical question bank; all ${r.officialTopics} topics need content and evidence metadata.`),
  ...rows.flatMap(r=>r.missingSourceData.map(m=>`- ${m}`)),
  '- Kazakh literature PDF rows 23–24 overlap visually. They remain unresolved and cannot be used for generation until clarified against an authoritative readable source.',
  '- Native Kazakh/Russian language variants are pinned. Separate non-native-language variants have different tables and require their own version/variant import before variant-specific use.',
  '- The NTC page also links history dates for 2027; this supplemental list is not a replacement 2027 specification. A full 2027 version is not inferred.',
  '- Broad history topics, surface/volume ambiguity, financial literacy, and migrated legacy questions require question-level mapping review. See mapping-review-queue.json.',
  '- Existing Mock UNT configuration has a smaller subject union and legacy product blueprint. This foundation does not silently rewrite its behavior or claim its demo questions cover the curriculum.',
  '', '## Versioning and next content work', '',
  'Add a separately pinned source/version, map new skills, review links, update activeSpecId, and keep prior records archived and addressable. Resolve source ambiguity and mapping review first; then build editorial content for uncovered topics. Student evidence remains separate from curriculum availability.', '',
];
writeFileSync(new URL('coverage.md',root),md.join('\n'));
console.log(`Coverage written: ${rows.length} subjects; ${rows.reduce((n,r)=>n+r.officialTopics,0)} official topics; ${QUESTION_CURRICULUM.reviewQueue.length} mappings need review.`);
