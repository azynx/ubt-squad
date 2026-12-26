// Checks the IELTS mock tests: 40 + 40 questions, evidence quotes found in the passage,
// gap answers present in the passage or the listening script. Run: npx tsx scripts/check-ielts-mocks.ts
import { MOCK_TESTS } from '../src/features/ielts/data/mocks';
import { isAccepted } from '../src/features/ielts/data/build';

let failed = 0;
for (const t of MOCK_TESTS) {
  if (!t.load) continue;
  const { reading, listening } = await t.load();
  const problems: string[] = [];
  const ids = new Set<string>();
  let rq = 0;
  for (const set of reading) {
    const text = set.paragraphs.join(' ');
    for (const q of set.questions) {
      rq++;
      if (ids.has(q.id)) problems.push(`duplicate id ${q.id}`); ids.add(q.id);
      if ('evidence' in q && q.evidence && !text.includes(q.evidence)) problems.push(`${set.id}/${q.id}: evidence not in passage`);
      if (q.kind === 'gap' && !q.accept.some((a) => text.toLowerCase().includes(a.toLowerCase()))) problems.push(`${set.id}/${q.id}: answer not in passage`);
      if (q.kind === 'mcq' && (q.answer < 0 || q.answer >= q.options.length)) problems.push(`${set.id}/${q.id}: bad mcq index`);
    }
  }
  let lq = 0;
  ids.clear(); // Listening numbers its questions separately from Reading.
  for (const set of listening) {
    const script = set.lines.map((l) => l.text).join(' ').toLowerCase();
    for (const q of set.questions) {
      lq++;
      if (ids.has(q.id)) problems.push(`duplicate id ${q.id}`); ids.add(q.id);
      if (q.kind === 'gap') {
        if (!q.accept.some((a) => script.includes(a.toLowerCase())) && !/\d/.test(q.accept[0])) problems.push(`${set.id}/${q.id}: answer not heard`);
        if (!isAccepted(q.accept[0], q.accept)) problems.push(`${set.id}/${q.id}: first answer fails isAccepted`);
      } else if (q.answer < 0 || q.answer >= q.options.length) problems.push(`${set.id}/${q.id}: bad mcq index`);
    }
  }
  if (rq !== 40 || lq !== 40) problems.push(`counts reading ${rq}, listening ${lq}`);
  if (problems.length) failed++;
  console.log(`Test ${t.n}: ${problems.length ? problems.join('; ') : 'OK'}`);
}
process.exit(failed ? 1 : 0);
