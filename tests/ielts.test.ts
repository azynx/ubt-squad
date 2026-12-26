// IELTS course: band arithmetic, placement logic and integrity of every
// lesson, question and answer key. Run with `npm run test:ielts`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  cefrOfBand, LISTENING_BANDS, minRawFor, overallBand, rawToBand, READING_ACADEMIC_BANDS, scoreToBand,
} from '../src/features/ielts/band';
import { isAccepted, normalizeAnswer } from '../src/features/ielts/data/build';
import { LESSONS, MODULES } from '../src/features/ielts/data/course';
import { DIAG_QUESTIONS } from '../src/features/ielts/data/diagnostic';
import { LISTENING_SETS } from '../src/features/ielts/data/listening';
import { READING_SETS } from '../src/features/ielts/data/reading';
import { SPEAKING_TOPICS } from '../src/features/ielts/data/speaking';
import { VOCAB_DECKS } from '../src/features/ielts/data/vocab';
import { WRITING_TASKS } from '../src/features/ielts/data/writing';
import { areaAccuracy, buildPlan, estimateBand, nextLesson, planWeeks } from '../src/features/ielts/plan';
import { addDays, emptyProgress, normalizeProgress, touchStreak } from '../src/features/ielts/progress';
import type { DiagnosticResult } from '../src/features/ielts/types';
import { analyseWriting, countWords } from '../src/features/ielts/writingAnalysis';

const bilingual = (value: unknown, where: string) => {
  assert.ok(Array.isArray(value) && value.length === 2, `${where}: expected [ru, kk]`);
  for (const text of value as string[]) assert.ok(typeof text === 'string' && text.trim().length > 0, `${where}: empty text`);
};

const unique = (ids: string[], where: string) => assert.equal(new Set(ids).size, ids.length, `${where}: duplicate ids`);

test('band conversion follows the published tables', () => {
  assert.equal(rawToBand(40, LISTENING_BANDS), 9);
  assert.equal(rawToBand(30, LISTENING_BANDS), 7);
  assert.equal(rawToBand(29, LISTENING_BANDS), 6.5);
  assert.equal(rawToBand(23, READING_ACADEMIC_BANDS), 6);
  assert.equal(rawToBand(0, LISTENING_BANDS), 0);
  assert.equal(rawToBand(99, LISTENING_BANDS), 9);
  assert.equal(minRawFor(7, LISTENING_BANDS), 30);
  assert.equal(minRawFor(7, READING_ACADEMIC_BANDS), 30);
  assert.equal(scoreToBand(10, 10, READING_ACADEMIC_BANDS), 9);
  assert.equal(scoreToBand(0, 0, READING_ACADEMIC_BANDS), 0);
});

test('overall band rounds .25 and .75 up to the next half band', () => {
  assert.equal(overallBand(7, 6.5, 6, 6.5), 6.5);
  assert.equal(overallBand(6.5, 6.5, 6, 6), 6.5); // mean 6.25
  assert.equal(overallBand(7, 7, 6.5, 6.5), 7); // mean 6.75
  assert.equal(overallBand(6.5, 6, 6, 6), 6); // mean 6.125
  assert.equal(cefrOfBand(2.5), 'A1');
  assert.equal(cefrOfBand(4.5), 'B1');
  assert.equal(cefrOfBand(6.5), 'B2');
  assert.equal(cefrOfBand(7), 'C1');
  assert.equal(cefrOfBand(8.5), 'C2');
});

test('every lesson is complete, bilingual and has valid answer keys', () => {
  unique(LESSONS.map((lesson) => lesson.id), 'lessons');
  assert.ok(LESSONS.length >= 32, `expected at least 32 lessons, got ${LESSONS.length}`);
  const modules = new Set(MODULES.map((module) => module.id));
  for (const lesson of LESSONS) {
    const where = `lesson ${lesson.id}`;
    assert.ok(modules.has(lesson.module), `${where}: unknown module`);
    bilingual(lesson.title, where);
    bilingual(lesson.goal, where);
    bilingual(lesson.takeaway, where);
    assert.ok(lesson.cards.length >= 2, `${where}: needs theory cards`);
    assert.ok(lesson.practice.length >= 3, `${where}: needs practice`);
    for (const card of lesson.cards) {
      bilingual(card.title, where);
      bilingual(card.body, where);
      for (const body of card.body) {
        assert.equal((body.match(/\{/g) || []).length, (body.match(/\}/g) || []).length, `${where}: unbalanced {} in "${body.slice(0, 40)}"`);
      }
    }
    for (const exercise of lesson.practice) {
      bilingual(exercise.prompt, where);
      bilingual(exercise.why, where);
      if (exercise.kind === 'choice') {
        assert.ok(exercise.options.length >= 2, `${where}: too few options`);
        assert.ok(Number.isInteger(exercise.answer) && exercise.answer >= 0 && exercise.answer < exercise.options.length, `${where}: answer out of range`);
      } else if (exercise.kind === 'gap') {
        assert.ok(exercise.en.includes('___'), `${where}: gap sentence needs ___`);
        assert.ok(exercise.accept.length > 0 && exercise.accept.every((item) => normalizeAnswer(item).length > 0), `${where}: empty accepted answer`);
      } else {
        assert.ok(exercise.parts.length >= 3, `${where}: order task needs 3+ parts`);
        assert.equal(new Set(exercise.parts).size, exercise.parts.length, `${where}: repeated parts`);
      }
    }
  }
  // Every module has a free way in, and the ladder has lessons on every rung.
  for (const module of MODULES) assert.ok(LESSONS.some((lesson) => lesson.module === module.id && lesson.free), `module ${module.id}: no free lesson`);
  for (const rung of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) assert.ok(LESSONS.some((lesson) => lesson.cefr === rung), `no lessons on ${rung}`);
});

test('answers are compared without case and edge punctuation', () => {
  assert.ok(isAccepted('  Hartley. ', ['Hartley']));
  assert.ok(isAccepted('HAVE NEVER BEEN', ['have never been']));
  assert.ok(isAccepted('I’ve never been', ["I've never been"]));
  assert.ok(!isAccepted('', ['a']));
  assert.ok(!isAccepted('rain', ['rainfall']));
});

test('reading sets: evidence is quoted from the passage and keys are valid', () => {
  unique(READING_SETS.map((set) => set.id), 'reading sets');
  assert.ok(READING_SETS.some((set) => set.free));
  for (const set of READING_SETS) {
    const passage = set.paragraphs.join('\n');
    unique(set.questions.map((question) => question.id), set.id);
    assert.ok(set.questions.length >= 10, `${set.id}: at least 10 questions`);
    for (const question of set.questions) {
      const where = `${set.id}/${question.id}`;
      bilingual(question.why, where);
      if (question.evidence) assert.ok(passage.includes(question.evidence), `${where}: evidence not found in the passage`);
      if (question.kind === 'mcq') assert.ok(question.answer >= 0 && question.answer < question.options.length, `${where}: answer out of range`);
      if (question.kind === 'gap') {
        assert.ok(question.sentence.includes('___'), `${where}: needs ___`);
        // A gap answer must be a word the learner can copy from the passage.
        assert.ok(question.accept.some((item) => passage.toLowerCase().includes(item.toLowerCase())), `${where}: answer is not in the passage`);
      }
    }
  }
});

test('listening sets: every gap answer is actually said in the recording', () => {
  unique(LISTENING_SETS.map((set) => set.id), 'listening sets');
  assert.deepEqual([...new Set(LISTENING_SETS.map((set) => set.section))].sort((a, b) => a - b), [1, 2, 3, 4]);
  for (const set of LISTENING_SETS) {
    const script = set.lines.map((line) => line.text).join(' ').toLowerCase().replace(/[,.]/g, '');
    unique(set.questions.map((question) => question.id), set.id);
    for (const question of set.questions) {
      const where = `${set.id}/${question.id}`;
      bilingual(question.why, where);
      if (question.kind === 'mcq') assert.ok(question.answer >= 0 && question.answer < question.options.length, `${where}: answer out of range`);
      else {
        assert.ok(question.label.includes('___'), `${where}: needs ___`);
        assert.ok(
          question.accept.some((item) => script.includes(item.toLowerCase().replace(/[,.]/g, ''))),
          `${where}: none of the accepted answers is spoken`,
        );
      }
    }
  }
});

test('writing, speaking and vocabulary content is complete', () => {
  unique(WRITING_TASKS.map((task) => task.id), 'writing tasks');
  for (const task of WRITING_TASKS) {
    bilingual(task.kind, task.id);
    bilingual(task.modelNote, task.id);
    task.plan.forEach((step) => bilingual(step, task.id));
    assert.ok(countWords(task.model) >= task.minWords, `${task.id}: model answer is shorter than the minimum (${countWords(task.model)})`);
    assert.equal(task.task === 1, !!task.chart, `${task.id}: Task 1 needs a chart, Task 2 must not have one`);
    if (task.chart) for (const row of task.chart.rows) assert.equal(row.values.length, task.chart.series.length, `${task.id}: chart row size`);
    // The model answers must pass the course's own structural checks.
    const stats = analyseWriting(task.model, task.task, task.minWords, task.prompt);
    assert.ok(stats.paragraphs >= 4, `${task.id}: model needs 4 paragraphs`);
    assert.deepEqual(stats.checks.filter((check) => !check.ok).map((check) => check.label[0]), [], `${task.id}: model fails checks`);
  }
  assert.ok(WRITING_TASKS.some((task) => task.free && task.task === 1) && WRITING_TASKS.some((task) => task.free && task.task === 2));

  unique(SPEAKING_TOPICS.map((topic) => topic.id), 'speaking topics');
  for (const topic of SPEAKING_TOPICS) {
    bilingual(topic.title, topic.id);
    assert.ok(topic.questions.length > 0 && topic.sample.length > 80 && topic.phrases.length >= 3, `${topic.id}: incomplete`);
    assert.equal(topic.part === 2, !!topic.cue, `${topic.id}: only Part 2 has a cue card`);
  }
  for (const part of [1, 2, 3]) assert.ok(SPEAKING_TOPICS.some((topic) => topic.part === part), `no topics for part ${part}`);

  const cards = VOCAB_DECKS.flatMap((deck) => deck.cards);
  unique(cards.map((card) => card.id), 'vocab cards');
  for (const card of cards) assert.ok(card.en && card.ru && card.kk && card.example, `${card.id}: incomplete card`);
  assert.ok(VOCAB_DECKS.some((deck) => deck.free));
});

const diagnostic = (answers: Record<string, number>, patch: Partial<DiagnosticResult> = {}): DiagnosticResult => ({
  at: '2026-11-10T00:00:00.000Z',
  estimate: estimateBand(DIAG_QUESTIONS, answers),
  target: 6.5,
  exam: 'quarter',
  minutes: 40,
  hardest: 'writing',
  areaPct: areaAccuracy(DIAG_QUESTIONS, answers),
  ...patch,
});

const answersUpTo = (level: number) =>
  Object.fromEntries(DIAG_QUESTIONS.filter((question) => question.level <= level).map((question) => [question.id, question.answer]));

test('placement test: keys are valid and the estimate grows with the level reached', () => {
  unique(DIAG_QUESTIONS.map((question) => question.id), 'diagnostic');
  for (const question of DIAG_QUESTIONS) {
    bilingual(question.prompt, question.id);
    assert.ok(question.answer >= 0 && question.answer < question.options.length, `${question.id}: answer out of range`);
  }
  const levels = DIAG_QUESTIONS.map((question) => question.level);
  assert.deepEqual(levels, [...levels].sort((a, b) => a - b), 'questions must run from easy to hard');

  const estimates = [0, 1, 2, 3, 4, 5, 6].map((level) => estimateBand(DIAG_QUESTIONS, answersUpTo(level)));
  assert.equal(estimates[0], 2.5);
  assert.equal(estimates[6], 8);
  for (let i = 1; i < estimates.length; i++) assert.ok(estimates[i] >= estimates[i - 1], 'estimate must not fall as more is answered');
  assert.equal(cefrOfBand(estimates[0]), 'A1');
  assert.equal(cefrOfBand(estimates[3]), 'B1');
  assert.equal(cefrOfBand(estimates[4]), 'B2');
  assert.equal(cefrOfBand(estimates[5]), 'C1');
});

test('the plan climbs the ladder from the learner’s rung to the target', () => {
  const beginner = buildPlan(diagnostic({}, { target: 6.5 }), LESSONS);
  assert.deepEqual(beginner.slice(0, 2).map((item) => item.lessonId), ['s1', 's2']);
  assert.equal(beginner[2].cefr, 'A1');
  assert.ok(beginner.some((item) => item.lessonId === 'f1'));
  assert.ok(!beginner.some((item) => item.cefr === 'C1' || item.cefr === 'C2'), 'band 6.5 target stops at B2');
  const rungs = beginner.slice(2).map((item) => ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(item.cefr));
  assert.deepEqual(rungs, [...rungs].sort((a, b) => a - b), 'rungs must be in ascending order');
  unique(beginner.map((item) => item.lessonId), 'plan');

  const strong = buildPlan(diagnostic(answersUpTo(5), { target: 8.5 }), LESSONS);
  assert.ok(!strong.some((item) => item.lessonId === 'f1'), 'a C1 learner skips the A1 foundation');
  assert.ok(strong.some((item) => item.cefr === 'C2'));

  const weakListening = diagnostic(answersUpTo(4), { hardest: 'listening', target: 7 });
  weakListening.areaPct.listening = 0;
  const plan = buildPlan(weakListening, LESSONS);
  const firstSkill = plan.find((item) => item.reason !== 'start')!;
  assert.equal(LESSONS.find((lesson) => lesson.id === firstSkill.lessonId)!.module, 'listening');
  assert.equal(firstSkill.reason, 'weak');

  assert.ok(planWeeks(beginner, LESSONS, 40) >= 1);
  const progress = emptyProgress();
  assert.equal(nextLesson(beginner, progress), 's1');
  progress.lessons.s1 = { done: true, score: 1, at: '' };
  assert.equal(nextLesson(beginner, progress), 's2');
});

test('progress survives bad stored data and counts the streak by calendar day', () => {
  assert.deepEqual(normalizeProgress(null), emptyProgress());
  assert.deepEqual(normalizeProgress('broken'), emptyProgress());
  const restored = normalizeProgress({ xp: 'many', lessons: [1, 2], writing: 'x', streak: { days: 3, last: '2026-11-09' } });
  assert.equal(restored.xp, 0);
  assert.deepEqual(restored.lessons, {});
  assert.deepEqual(restored.writing, []);
  assert.equal(restored.streak.days, 3);

  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  const progress = emptyProgress();
  progress.streak = { last: '2026-11-09', days: 3 };
  assert.deepEqual(touchStreak(progress, '2026-11-10'), { last: '2026-11-10', days: 4 });
  assert.deepEqual(touchStreak(progress, '2026-11-09'), { last: '2026-11-09', days: 3 });
  assert.deepEqual(touchStreak(progress, '2026-11-12'), { last: '2026-11-12', days: 1 });
});

test('quick writing analysis flags the problems it names', () => {
  const short = analyseWriting("I think kids don't like homework. It is bad.", 2, 250);
  const failed = short.checks.filter((check) => !check.ok).map((check) => check.label[0]);
  assert.ok(failed.some((label) => label.startsWith('Объём')));
  assert.ok(failed.includes('Формальный стиль'));
  assert.equal(countWords("I don't know."), 3);
  const report = analyseWriting('Overall, sales rose. I think this is good.\n\nIn 2010 it was 5.', 1, 150);
  assert.equal(report.checks.find((check) => check.label[0] === 'Без личного мнения')!.ok, false);
  assert.equal(report.checks.find((check) => check.label[0] === 'Overview')!.ok, true);
});
