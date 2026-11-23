// Verifies the 120+ Idioms Lab dataset, all 16 subjects' hard 2026 UNT packs,
// and the upgraded UNT exam scoring/assembly engine (single + 2-pt multi-answer).
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { IDIOMS, IDIOM_CATEGORIES } from '../src/features/ielts/data/idioms';
import { SUBJECTS } from '../src/data/subjects/meta';
import type { SubjectQuestion } from '../src/data/subjects/types';
import {
  analyse, HARD_VARIANTS, isAnswered, isExactRight, PAIRS, pickHard,
  questionMaxPoints, score, scoreQuestion, subjectExamSpec,
  type ExamSection, type ExamState,
} from '../src/features/unt/exam';

test('idioms bank has 120 distinct, complete items across all 10 categories', () => {
  assert.equal(IDIOM_CATEGORIES.length, 10);
  assert.ok(IDIOMS.length >= 120, `expected >=120 idioms, got ${IDIOMS.length}`);
  assert.equal(new Set(IDIOMS.map((x) => x.id)).size, IDIOMS.length, 'duplicate idiom id');
  assert.equal(new Set(IDIOMS.map((x) => x.idiom.toLowerCase())).size, IDIOMS.length, 'duplicate idiom phrase');

  for (const cat of IDIOM_CATEGORIES) {
    const items = IDIOMS.filter((x) => x.category === cat.id);
    assert.ok(items.length >= 10, `category ${cat.id} has only ${items.length}`);
  }

  for (const item of IDIOMS) {
    assert.ok(item.ru.trim().length > 2 && item.kk.trim().length > 2, `${item.id}: missing translation`);
    assert.ok(item.example.trim().length > 10, `${item.id}: missing example`);
    assert.ok(item.gap.includes('___'), `${item.id}: gap missing ___ blank`);
    assert.ok(item.plain.trim().length > 4, `${item.id}: missing plain phrase`);
    assert.ok(item.literal[0].trim().length > 0 && item.literal[1].trim().length > 0, `${item.id}: empty literal`);
    assert.ok(item.tip[0].trim().length > 0 && item.tip[1].trim().length > 0, `${item.id}: empty tip`);
  }
});

test('all 16 subjects have valid hard 2026 UNT question packs matching official 2026 specs', async () => {
  const globalIds = new Set<string>();
  const singleOnlySubjects = new Set(['history', 'math_literacy', 'reading_literacy']);

  for (const subj of SUBJECTS) {
    const hardFile = resolve(`src/data/subjects/${subj.id}/questions/unt_hard_2026.ts`);
    assert.ok(existsSync(hardFile), `Missing hard 2026 pack for ${subj.id}`);

    const spec = JSON.parse(readFileSync(resolve(`src/curriculum/specifications/2026/${subj.id}.json`), 'utf8'));
    const validTopics = new Set<string>(spec.sections.flatMap((s: any) => s.topics.map((t: any) => t.id)));

    const mod = await import(pathToFileURL(hardFile).href);
    const qs = mod.questions as SubjectQuestion[];
    assert.ok(qs.length >= 15, `${subj.id}: expected >=15 hard questions, got ${qs.length}`);

    let multiCount = 0;
    for (const q of qs) {
      assert.ok(!globalIds.has(q.id), `Duplicate hard question ID ${q.id}`);
      globalIds.add(q.id);
      assert.ok(validTopics.has(q.topicId), `${subj.id}/${q.id}: invalid topicId ${q.topicId}`);
      assert.equal(q.difficulty, 'hard', `${subj.id}/${q.id}: expected difficulty=hard`);
      assert.ok(q.explanation.trim().length > 5, `${subj.id}/${q.id}: missing explanation`);

      if (Array.isArray(q.answer)) {
        multiCount++;
        assert.equal(q.options.length, 6, `${subj.id}/${q.id}: multi-answer should have 6 options`);
        assert.ok(q.answer.length >= 2 && q.answer.length <= 3, `${subj.id}/${q.id}: expected 2-3 answers`);
        for (const a of q.answer) assert.ok(a >= 0 && a < q.options.length, `${subj.id}/${q.id}: answer out of range`);
      } else {
        assert.equal(q.options.length, 4, `${subj.id}/${q.id}: single-answer should have 4 options`);
        assert.ok(q.answer >= 0 && q.answer < 4, `${subj.id}/${q.id}: answer out of range`);
      }
    }

    if (!singleOnlySubjects.has(subj.id)) {
      assert.ok(multiCount >= 10, `${subj.id}: profile subject needs >=10 2-pt multi-answer items, got ${multiCount}`);
    }
  }
});

test('UNT engine grades single + 2-pt multi-answer items by ҰТО rubric and assembles full 140-pt hard exams', async () => {
  const singleQ: SubjectQuestion = {
    id: 'q_s', topicId: 'math@2026/topic/01', text: '2+2?', options: ['3', '4', '5', '6'], answer: 1, explanation: '4', difficulty: 'hard',
  };
  const multiQ: SubjectQuestion = {
    id: 'q_m', topicId: 'math@2026/topic/01', text: 'Even primes/evens?', options: ['2', '4', '6', '1', '3', '5'], answer: [0, 1, 2], explanation: '2,4,6', difficulty: 'hard',
  };

  assert.equal(questionMaxPoints(singleQ), 1);
  assert.equal(questionMaxPoints(multiQ), 2);
  assert.equal(isAnswered(undefined), false);
  assert.equal(isAnswered([]), false);
  assert.equal(isAnswered(1), true);
  assert.equal(isAnswered([0]), true);

  assert.equal(scoreQuestion(singleQ, 1), 1);
  assert.equal(scoreQuestion(singleQ, 0), 0);
  assert.equal(scoreQuestion(multiQ, [0, 1, 2]), 2);
  assert.equal(scoreQuestion(multiQ, [0, 1]), 1);       // 1 missing -> 1 pt
  assert.equal(scoreQuestion(multiQ, [0, 1, 2, 3]), 1); // 1 extra -> 1 pt
  assert.equal(scoreQuestion(multiQ, [0, 1, 3]), 0);    // 1 missing + 1 extra -> 0 pts
  assert.equal(isExactRight(multiQ, [0, 1, 2]), true);
  assert.equal(isExactRight(multiQ, [0, 1]), false);

  assert.equal(HARD_VARIANTS.length, 10);
  assert.ok(HARD_VARIANTS.filter((v) => v.free).length >= 3);
  assert.ok(PAIRS.length >= 12);

  // Simulate full 140-pt hard assembly using real files from all subjects of math_physics pair
  const loadAll = async (subjId: string) => {
    const dir = resolve(`src/data/subjects/${subjId}/questions`);
    const out: SubjectQuestion[] = [];
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts')).sort()) {
      const m = await import(pathToFileURL(resolve(dir, f)).href);
      out.push(...m.questions);
    }
    return out;
  };

  const sections: ExamSection[] = [];
  for (const sId of ['history', 'math_literacy', 'reading_literacy', 'math', 'physics']) {
    const pool = await loadAll(sId);
    const spec = subjectExamSpec(sId);
    const picked = pickHard(pool, spec.single, spec.multi, `hard-2026-v101|${sId}`);
    assert.equal(picked.length, spec.single + spec.multi, `${sId}: unexpected count`);
    sections.push({ subjectId: sId, name: sId, questions: picked, maxPoints: spec.maxPoints, wanted: picked.length });
  }

  // Verify exact 120 questions and 140 max points
  assert.equal(sections.reduce((n, s) => n + s.questions.length, 0), 120);
  const perfectAnswers: ExamState['answers'] = {};
  for (const s of sections) {
    for (const q of s.questions) perfectAnswers[q.id] = q.answer;
  }
  const res = score(sections, perfectAnswers);
  assert.equal(res.reduce((n, s) => n + s.points, 0), 140);
  const stats = analyse(sections, { answers: perfectAnswers, flags: [], struck: {}, times: {}, left: 100 });
  assert.equal(stats.weak.length, 0);
});
