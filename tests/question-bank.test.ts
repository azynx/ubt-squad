import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arithmetic, auditExpansion, validateItems } from '../scripts/validate-question-bank';
import { questions } from '../src/data/questionBank/expansion/math/numeric_expressions';
import { EXPANDED_MATH_QUESTIONS, EXPANDED_HISTORY_QUESTIONS } from '../src/data/questionBank/expansion';
import { isPublicPublishedQuestion } from '../src/utils/questionPublication';
import { findSimilarityCandidates } from '../scripts/audit-question-similarity';

test('expansion preserves originals and passes data/arithmetic checks', async () => {
  const report = await auditExpansion(true);
  assert.deepEqual(report.errors, []);
  assert.equal(report.runtimeCount, report.baselineCount + report.added);
  assert.equal(report.reviewQueue.length, report.needsReview);
  assert.ok(report.topics.every(t => t.added === 25 && t.after === t.before + 25));
});
test('review items stay out of the public publication gate; quiz answers remain attached after rotation', () => {
  for (const q of [...EXPANDED_MATH_QUESTIONS, ...EXPANDED_HISTORY_QUESTIONS]) {
    assert.equal(isPublicPublishedQuestion(q), q.status === 'published');
    assert.ok(q.options.find(o => o.id === q.correctAnswer)?.text.trim());
  }
});
test('independent discrete models verify constrained counts, compound balances and graph feasibility', () => {
  const answer = (skill: string) => {
    const q = EXPANDED_MATH_QUESTIONS.find(q => q.tags?.includes(`skill:${skill}`));
    assert.ok(q, skill);
    return q.options.find(o => o.id === q.correctAnswer)!.text;
  };
  let output = 0, days = 0;
  while (output < 94) { output += days % 2 === 0 ? 12 : 8; days++; }
  assert.equal(answer('alternating-output-plan'), String(days));
  const packing = (block: number[]) => {
    let total = 0;
    for (let x = 0; x + block[0] <= 12; x += block[0])
      for (let y = 0; y + block[1] <= 10; y += block[1])
        for (let z = 0; z + block[2] <= 6; z += block[2]) total++;
    return total;
  };
  assert.equal(answer('volume-rotation-choice'), `Б нұсқасы, ${packing([3,5,2]) - packing([5,3,2])} блок артық`);
  const pairs: number[][] = [];
  for (let a = 1; a <= 4; a++) for (let b = a + 1; b <= 4; b++) pairs.push([a,b]);
  const odds = pairs.filter(([a,b]) => (a+b)%2 === 1).length / pairs.length;
  assert.equal(arithmetic(answer('even-odd-sum')), odds);
  const q = EXPANDED_MATH_QUESTIONS.find(q => q.tags?.includes('skill:graph-rectangle-feasible'))!;
  const feasible = q.options.filter(o => {
    const [x,y] = o.text.replace(/[()]/g, '').replace('−', '-').split(';').map(Number);
    return x >= 0 && y >= 0 && x+y <= 10;
  });
  assert.deepEqual(feasible.map(o => o.id), [q.correctAnswer]);
});
test('number-masked similarity audit catches numeric rewrites as review candidates', () => {
  const first = { ...questions[0], id: 'first', questionText: 'Мектепке 12 оқушы әр күні 4 тапсырма орындап, жоспарды аяқтады.' };
  const second = { ...first, id: 'second', questionText: first.questionText.replace('12', '18').replace('4', '5') };
  assert.equal(findSimilarityCandidates([first, second]).length, 1);
});
test('option comparison preserves decimals and recognizes equivalent numeric choices', () => {
  const make = (texts: string[]) => ({ ...questions[0], options: texts.map((text, i) => ({ id: ['A', 'B', 'C', 'D'][i] as 'A' | 'B' | 'C' | 'D', text })) });
  assert.deepEqual(validateItems([make(['7,5 кг', '75 кг', '7 кг', '5 кг'])]), []);
  assert.ok(validateItems([make(['7,5 кг', '7.50 кг', '7 кг', '5 кг'])]).some(e => e.includes('duplicate/empty options')));
  assert.ok(validateItems([make(['1/2', '0,5', '1', '0'])]).some(e => e.includes('duplicate/empty options')));
});
test('validator rejects malformed options, duplicates and topic mismatches', () => {
  const bad = { ...questions[0], sectionId: 'wrong', correctAnswer: 'E' as any,
    options: [{ id: 'A' as const, text: '' }] };
  const errors = validateItems([bad, bad]);
  for (const expected of ['option IDs', 'duplicate/empty options', 'missing answer', 'topic mapping', 'duplicate ID', 'duplicate normalized text']) {
    assert.ok(errors.some(error => error.includes(expected)), expected);
  }
});
test('arithmetic verifier handles rounding, signed values, precedence and rejects code', () => {
  assert.equal(arithmetic('1200+ceil(5.2-3)*250'), 1950);
  assert.equal(arithmetic('5-(-2)'), 7);
  assert.equal(arithmetic('1/4+1/2'), .75);
  assert.throws(() => arithmetic('process.exit()'));
  assert.throws(() => arithmetic('1/0'));
});
