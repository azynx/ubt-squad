/**
 * Validates the «Пәндер» content: topics exist in the official 2026 specification, lesson
 * steps are well-formed, every test question has exactly one key (or a valid key set),
 * no duplicate IDs or question texts, and video IDs look like YouTube IDs.
 * Prints coverage per subject.  Run: npm run check:subjects  (add a subject id to filter)
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SUBJECTS } from '../src/data/subjects/meta';
import type {
  KonspektTopic,
  LessonStep,
  SubjectContent,
  SubjectQuestion,
  TextbookGradePack,
} from '../src/data/subjects/types';

const root = resolve('src/data/subjects');
const only = process.argv[2];
const errors: string[] = [];
const norm = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[«»"'.,!?:;()\-–—_\s]+/g, ' ').trim();
const distinct = (xs: string[]) => new Set(xs.map(norm)).size === xs.length;
const allIds = new Set<string>();

function checkStep(where: string, s: LessonStep) {
  const bad = (m: string) => errors.push(`${where}: ${m}`);
  switch (s.kind) {
    case 'card': if (!s.text?.trim()) bad('empty card'); break;
    case 'choice':
      if (s.options.length < 2 || s.options.length > 5) bad('choice needs 2–5 options');
      if (!distinct(s.options)) bad('choice options repeat');
      if (!(s.answer >= 0 && s.answer < s.options.length)) bad('choice answer out of range');
      break;
    case 'multi':
      if (s.options.length < 3 || s.options.length > 6) bad('multi needs 3–6 options');
      if (!distinct(s.options)) bad('multi options repeat');
      if (s.answers.length < 2 || s.answers.some((a) => !(a >= 0 && a < s.options.length))) bad('multi answers out of range');
      break;
    case 'truefalse': if (typeof s.answer !== 'boolean' || !s.statement.trim()) bad('bad true/false'); break;
    case 'match':
      if (s.pairs.length < 2 || s.pairs.length > 5) bad('match needs 2–5 pairs');
      if (!distinct(s.pairs.map((p) => p[0])) || !distinct(s.pairs.map((p) => p[1]))) bad('match sides repeat');
      break;
    case 'order': if (s.items.length < 3 || s.items.length > 6 || !distinct(s.items)) bad('order needs 3–6 distinct items'); break;
    case 'fill':
      if (!s.sentence.includes('___')) bad('fill sentence has no ___');
      if (!distinct(s.options) || s.options.filter((o) => o === s.answer).length !== 1) bad('fill answer must be exactly one option');
      break;
    default: bad(`unknown step kind`);
  }
}

const rows: string[] = [];
let grandQ = 0;
for (const meta of SUBJECTS.filter((s) => !only || s.id === only)) {
  const specPath = resolve(`src/curriculum/specifications/2026/${meta.id}.json`);
  const spec = JSON.parse(readFileSync(specPath, 'utf8'));
  const topicIds = new Set<string>(spec.sections.flatMap((s: any) => s.topics.map((t: any) => t.id)));
  const { content } = (await import(pathToFileURL(resolve(root, meta.id, 'index.ts')).href)) as { content: SubjectContent };
  if (content.subjectId !== meta.id) errors.push(`${meta.id}: subjectId mismatch`);

  let blocks = 0, steps = 0, videos = 0;
  const blockIds = new Set<string>();
  for (const [topicId, topic] of Object.entries(content.topics)) {
    if (!topicIds.has(topicId)) errors.push(`${meta.id}: topic ${topicId} is not in the 2026 specification`);
    if (!topic.sources?.length) errors.push(`${topicId}: no sources`);
    for (const b of topic.blocks) {
      if (blockIds.has(b.id)) errors.push(`${meta.id}: duplicate block id ${b.id}`);
      blockIds.add(b.id);
      if (b.steps.length < 3) errors.push(`${meta.id}/${b.id}: a block needs at least 3 steps`);
      if (!b.steps.some((s) => s.kind !== 'card')) errors.push(`${meta.id}/${b.id}: a block needs at least one exercise`);
      b.steps.forEach((s, i) => checkStep(`${meta.id}/${b.id}#${i + 1}`, s));
      blocks++; steps += b.steps.length;
    }
    for (const v of topic.videos ?? []) {
      if (!/^[A-Za-z0-9_-]{11}$/.test(v.youtubeId)) errors.push(`${topicId}: bad YouTube id ${v.youtubeId}`);
      if (!v.channel || !v.checkedOn) errors.push(`${topicId}: video ${v.youtubeId} lacks channel/checkedOn`);
      videos++;
    }
  }

  const qDir = resolve(root, meta.id, 'questions');
  const questions: SubjectQuestion[] = [];
  if (existsSync(qDir)) {
    for (const f of readdirSync(qDir).filter((f) => f.endsWith('.ts')).sort()) {
      const mod = await import(pathToFileURL(resolve(qDir, f)).href);
      questions.push(...mod.questions);
    }
  }
  const texts = new Map<string, string>();
  const perTopic = new Map<string, number>();
  for (const q of questions) {
    const where = `${meta.id}/${q.id}`;
    if (allIds.has(q.id)) errors.push(`${where}: duplicate id`);
    allIds.add(q.id);
    if (!topicIds.has(q.topicId)) errors.push(`${where}: topic ${q.topicId} not in spec`);
    if (q.options.length < 3 || q.options.length > 6) errors.push(`${where}: needs 3–6 options`);
    if (!distinct(q.options) || q.options.some((o) => !o.trim())) errors.push(`${where}: empty or repeated options`);
    const keys = Array.isArray(q.answer) ? q.answer : [q.answer];
    if (!keys.length || new Set(keys).size !== keys.length || keys.some((k) => !(k >= 0 && k < q.options.length))) errors.push(`${where}: bad answer key`);
    if (Array.isArray(q.answer) && keys.length < 2) errors.push(`${where}: multiple-answer item needs 2+ keys`);
    if (!q.text.trim() || !q.explanation.trim()) errors.push(`${where}: empty text or explanation`);
    const t = norm(q.text + ' | ' + q.options.join(' | '));
    if (texts.has(t)) errors.push(`${where}: duplicate of ${texts.get(t)}`);
    texts.set(t, q.id);
    perTopic.set(q.topicId, (perTopic.get(q.topicId) ?? 0) + 1);
  }
  const kDir = resolve(root, meta.id, 'konspekt');
  const konspektIds = new Set<string>();
  if (existsSync(kDir)) {
    for (const f of readdirSync(kDir).filter((f) => f.endsWith('.ts')).sort()) {
      const mod = await import(pathToFileURL(resolve(kDir, f)).href);
      const list = (mod.konspekt ?? []) as KonspektTopic[];
      for (const kt of list) {
        const where = `${meta.id}/konspekt/${f}#${kt.topicId}`;
        if (!topicIds.has(kt.topicId)) errors.push(`${where}: topicId not in 2026 spec`);
        if (konspektIds.has(kt.topicId)) errors.push(`${where}: duplicate konspekt topicId`);
        konspektIds.add(kt.topicId);
        if (!kt.sections?.length) errors.push(`${where}: empty sections`);
        if (!kt.sources?.length) errors.push(`${where}: missing sources`);
        kt.sections?.forEach((sec, si) => {
          if (!sec.heading?.trim()) errors.push(`${where}[${si}]: empty heading`);
          if (!sec.text?.trim()) errors.push(`${where}[${si}]: empty text`);
        });
      }
    }
  }

  const gDir = resolve(root, meta.id, 'grades');
  const gradeLessonIds = new Set<string>();
  const gradeNums = new Set<number>();
  let gradeChapters = 0;
  let gradeLessons = 0;
  let gradeFacts = 0;
  if (existsSync(gDir)) {
    for (const f of readdirSync(gDir).filter((f) => f.endsWith('.ts')).sort()) {
      const mod = await import(pathToFileURL(resolve(gDir, f)).href);
      const packs = (mod.gradePacks ?? []) as TextbookGradePack[];
      for (const pack of packs) {
        if (pack.subjectId !== meta.id) errors.push(`${meta.id}/grades/${f}: subjectId mismatch (${pack.subjectId})`);
        if (![5, 6, 7, 8, 9, 10, 11].includes(pack.grade)) errors.push(`${meta.id}/grades/${f}: invalid grade ${pack.grade}`);
        gradeNums.add(pack.grade);
        for (const ch of pack.chapters ?? []) {
          gradeChapters++;
          if (!ch.title?.trim() || !ch.textbook?.trim()) errors.push(`${meta.id}/grades/${f}#${ch.id}: empty chapter title or textbook`);
          for (const ls of ch.lessons ?? []) {
            const where = `${meta.id}/grades/${f}#${ls.id}`;
            if (gradeLessonIds.has(ls.id)) errors.push(`${where}: duplicate lesson id`);
            gradeLessonIds.add(ls.id);
            if (!topicIds.has(ls.officialTopicId)) errors.push(`${where}: officialTopicId ${ls.officialTopicId} not in 2026 spec`);
            if (ls.secondaryTopicIds?.some((id) => !topicIds.has(id))) errors.push(`${where}: secondaryTopicId not in 2026 spec`);
            if (!ls.paragraph?.trim() || !ls.title?.trim()) errors.push(`${where}: empty paragraph or title`);
            if (!ls.keyTakeaways || ls.keyTakeaways.length < 4) errors.push(`${where}: needs >= 4 keyTakeaways`);
            if (!ls.sections || ls.sections.length < 3) errors.push(`${where}: needs >= 3 sections`);
            ls.sections?.forEach((sec, si) => {
              if (!sec.heading?.trim()) errors.push(`${where}[sec ${si}]: empty heading`);
              if (!sec.text || sec.text.trim().length < 180) errors.push(`${where}[sec ${si}]: section prose too short (< 180 chars)`);
            });
            if (!ls.factBank || ls.factBank.length < 10) errors.push(`${where}: needs >= 10 factBank rows`);
            ls.factBank?.forEach((row, fi) => {
              if (!row[0]?.trim() || !row[1]?.trim()) errors.push(`${where}[fact ${fi}]: empty fact prompt or answer`);
            });
            if (!ls.blocks?.length) errors.push(`${where}: needs >= 1 interactive block`);
            for (const b of ls.blocks ?? []) {
              if (blockIds.has(b.id)) errors.push(`${where}: duplicate block id ${b.id}`);
              blockIds.add(b.id);
              if (b.steps.length < 3) errors.push(`${where}/${b.id}: a block needs at least 3 steps`);
              if (!b.steps.some((s) => s.kind !== 'card')) errors.push(`${where}/${b.id}: a block needs at least one exercise`);
              b.steps.forEach((s, i) => checkStep(`${where}/${b.id}#${i + 1}`, s));
            }
            if (!ls.sources?.length) errors.push(`${where}: missing sources`);
            gradeLessons++;
            gradeFacts += ls.factBank?.length ?? 0;
          }
        }
      }
    }
  }

  grandQ += questions.length;
  const covered = [...topicIds].filter((t) => content.topics[t]?.blocks.length).length;
  const tested = [...topicIds].filter((t) => perTopic.get(t)).length;
  const gradeSummary = gradeLessons ? `  сынып ${gradeNums.size} (${gradeChapters} тарау, ${gradeLessons} §, ${gradeFacts} факт)` : '';
  rows.push(`${meta.kk.padEnd(26)} тақырып ${String(covered).padStart(2)}/${String(topicIds.size).padEnd(2)}  конспект ${String(konspektIds.size).padStart(2)}/${String(topicIds.size).padEnd(2)}  блок ${String(blocks).padStart(4)}  қадам ${String(steps).padStart(5)}  видео ${String(videos).padStart(3)}  сұрақ ${String(questions.length).padStart(5)} (${tested}/${topicIds.size} тақырыпта)${gradeSummary}`);
}

console.log(rows.join('\n'));
console.log(`\nБарлық сұрақ: ${grandQ}`);
if (errors.length) {
  console.error(`\nҚателер: ${errors.length}\n` + errors.slice(0, 60).join('\n'));
  process.exitCode = 1;
} else console.log('Қате жоқ.');
