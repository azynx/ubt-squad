import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { curriculumDataset, validateCurriculum } from '../src/curriculum/validation';
import { QUESTION_CURRICULUM, CANONICAL_QUESTION_METADATA } from '../src/curriculum/questionMappings';
import { SOURCE_CHECKED_ON } from '../src/curriculum/registry';
import { OFFICIAL_SPECIFICATIONS } from '../src/curriculum/specifications';

const asOf=process.argv.find(a=>a.startsWith('--as-of='))?.slice(9) ?? SOURCE_CHECKED_ON;
const errors=validateCurriculum(curriculumDataset(QUESTION_CURRICULUM.mappings,CANONICAL_QUESTION_METADATA),asOf);
const manifest=JSON.parse(readFileSync(new URL('../docs/curriculum/sources/manifest.json',import.meta.url),'utf8'));
if (new Set(manifest.documents.map((s: {subjectId:string})=>s.subjectId)).size!==manifest.documents.length ||
    manifest.documents.length!==OFFICIAL_SPECIFICATIONS.length) errors.push('Pinned source manifest is incomplete or contains duplicates');
for (const source of manifest.documents) {
  const bytes=readFileSync(new URL(`../${source.file}`,import.meta.url));
  const hash=createHash('sha256').update(bytes).digest('hex');
  if (hash!==source.sha256 || bytes.subarray(0,4).toString()!=='%PDF') errors.push(`Invalid pinned PDF: ${source.subjectId}`);
  const spec=OFFICIAL_SPECIFICATIONS.find(s=>s.subjectId===source.subjectId);
  if (!spec || spec.sourceSha256!==hash || spec.sourceUrl!==source.url) errors.push(`Specification/manifest mismatch: ${source.subjectId}`);
  const pages=spec ? [...spec.sections.flatMap(s=>[s.provenance,...s.topics.map(t=>t.provenance)]),
    spec.difficultyDistribution.provenance,...spec.questionFormats.map(f=>f.provenance)] : [];
  for (const p of pages) {
    if (p.page>source.pages) errors.push(`Invalid PDF page: ${source.subjectId}/${p.page}`);
  }
}
if (errors.length) {console.error(errors.join('\n'));process.exitCode=1;}
else console.log(`Curriculum valid at ${asOf}: ${OFFICIAL_SPECIFICATIONS.length} pinned full UNT specifications, source hashes verified.`);
