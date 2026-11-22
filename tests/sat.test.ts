// SAT prep: every answer key, the adaptive mock, scoring, sync and the Study Hall filter.
// Run with `npm run test:sat`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acceptsTyped, getQuestion, grade } from '../src/features/sat/bank';
import { ALL_SKILLS, domainOf, domainsOf, TEST } from '../src/features/sat/blueprint';
import { checkText, cleanText, publicName } from '../src/features/sat/community';
import { RW_BANK } from '../src/features/sat/data/rw';
import { apportion, composeModule, createExam, endBreak, endModule, finishExam, restoreExam, type ExamState } from '../src/features/sat/exam';
import { buildMath, mathId, TEMPLATES } from '../src/features/sat/math';
import { dailyKey, dailySet, pickNext, placementSet, reviewQueue } from '../src/features/sat/practice';
import { activity, DAY, emptyProgress, mergeProgress, mistakesOf, normalizeProgress, rateCard } from '../src/features/sat/progress';
import { rng } from '../src/features/sat/rng';
import { estimate, sectionScore } from '../src/features/sat/scoring';
import type { Attempt } from '../src/features/sat/types';

const seeded = (seed: number) => rng(seed).next;
const attempt = (q: string, at: number, ok: boolean, sure = false): Attempt => ({ q, at, ok, a: 'A', ms: 1000, mode: 'practice', ...(sure ? { sure } : {}) });

test('written bank: unique, well formed, one key', () => {
  assert.equal(RW_BANK.length, 108);
  assert.equal(new Set(RW_BANK.map((q) => q.id)).size, 108);
  for (const q of RW_BANK) {
    assert.equal(q.options?.length, 4, q.id);
    assert.equal(new Set(q.options!.map((o) => o.text)).size, 4, q.id);
    assert.equal(q.options!.filter((o) => o.id === q.answer).length, 1, q.id);
    assert.ok(q.passage || q.notes, q.id);
    assert.ok(q.explain.length >= 20, q.id);
    assert.ok((q.passage ?? '').split(/\s+/).length <= 150, `${q.id}: passage is longer than the test allows`);
    if (['words', 'boundaries', 'form', 'transitions', 'quant', 'inference'].includes(q.skill)) assert.match(q.passage!, /______/, q.id);
  }
});

test('written bank: the key cannot be guessed from position or length', () => {
  for (const letter of ['A', 'B', 'C', 'D']) {
    const share = RW_BANK.filter((q) => q.answer === letter).length / RW_BANK.length;
    assert.ok(share > 0.12 && share < 0.4, `${letter}: ${share}`);
  }
  const longest = RW_BANK.filter((q) => {
    const key = q.options!.find((o) => o.id === q.answer)!;
    return q.options!.every((o) => o === key || o.text.length < key.text.length);
  }).length;
  assert.ok(longest / RW_BANK.length < 0.35, `the key is the longest option ${longest} times`);
});

test('every skill has questions at every difficulty', () => {
  for (const skill of ALL_SKILLS) {
    for (const level of [1, 2, 3] as const) {
      const found = domainOf(skill).section === 'rw'
        ? RW_BANK.some((q) => q.skill === skill && q.difficulty === level)
        : TEMPLATES.some((t) => t.skill === skill && t.level === level);
      assert.ok(found, `${skill}/${level}`);
    }
  }
});

for (const template of TEMPLATES) {
  test(`generator ${template.id}: the key holds for 1500 seeds`, () => {
    for (let seed = 0; seed < 1500; seed++) {
      const draft = template.make(rng(`${template.id}:${seed}`));
      assert.equal(draft.proof, true, `seed ${seed}: proof`);
      assert.equal(draft.wrong.length, 3, `seed ${seed}: three distractors`);
      assert.equal(new Set([draft.answer, ...draft.wrong.map(([text]) => text)]).size, 4, `seed ${seed}: distinct options`);
      assert.doesNotMatch(JSON.stringify(draft), /NaN|Infinity|undefined/, `seed ${seed}`);
      const question = buildMath(mathId(template, seed, true))!;
      assert.equal(grade(question, question.answer), true, `seed ${seed}: the key grades as correct`);
    }
  });
}

test('question ids rebuild the same question and reject junk', () => {
  const id = mathId(TEMPLATES[0], 4242, false);
  assert.deepEqual(buildMath(id), buildMath(id));
  for (const junk of ['m.nope.1', 'm.linear11.999999', 'm.linear11.1.y', 'r.zzz', '', '../../x', 'm.constructor.1', 'r.__proto__']) {
    assert.equal(getQuestion(junk), null, junk);
  }
});

test('typed answers follow the entry rules', () => {
  for (const ok of ['2/3', '.6666', '.6667', '0.666', '0.667', '4/6']) assert.ok(acceptsTyped('2/3', ok), ok);
  for (const bad of ['.66', '.67', '0.67', '0.665', '', 'abc', '2/0', '1e3']) assert.ok(!acceptsTyped('2/3', bad), bad);
  for (const ok of ['-.6666', '-.6667', '-2/3']) assert.ok(acceptsTyped('-2/3', ok), ok);
  for (const ok of ['7', '7.0', '14/2', '7.']) assert.ok(acceptsTyped('7', ok), ok);
  assert.ok(!acceptsTyped('7', '6.999'));
  assert.ok(acceptsTyped('3.5', '3,5'));
});

test('apportion keeps the total', () => {
  for (let n = 1; n <= 30; n++) assert.equal(apportion([8, 7, 7, 5], n).reduce((a, b) => a + b, 0), n);
});

test('modules match the test blueprint', () => {
  for (const size of ['full', 'mini'] as const) {
    for (const section of ['rw', 'math'] as const) {
      for (const route of ['first', 'higher', 'lower'] as const) {
        for (let seed = 0; seed < 25; seed++) {
          const ids = composeModule(section, size, route, emptyProgress(), new Set(), seeded(seed));
          assert.equal(ids.length, TEST[size].modules[section].questions);
          assert.equal(new Set(ids).size, ids.length);
          const questions = ids.map((id) => getQuestion(id)!);
          assert.ok(questions.every((q) => q.section === section));
          if (size === 'full') {
            for (const domain of domainsOf(section)) {
              assert.equal(questions.filter((q) => domain.skills.includes(q.skill)).length, domain.perModule, `${route} ${domain.id}`);
            }
            if (section === 'math') {
              const typed = questions.filter((q) => !q.options).length;
              assert.ok(typed >= 4 && typed <= 6, `typed responses: ${typed}`);
            }
          }
        }
      }
    }
  }
});

function sit(size: 'full' | 'mini', answer: 'right' | 'blank', progress = emptyProgress(), seed = 7) {
  let state: ExamState = createExam(progress, size, seeded(seed), 1_800_000_000_000);
  const fill = () => {
    const module = state.modules[state.modules.length - 1];
    if (answer === 'right') for (const id of module.ids) module.answers[id] = getQuestion(id)!.answer;
  };
  fill();
  state = endModule(state, progress, seeded(1));
  fill();
  state = endModule(state, progress, seeded(2));
  assert.equal(state.phase, 'break');
  state = endBreak(state, progress, seeded(3));
  fill();
  state = endModule(state, progress, seeded(4));
  fill();
  state = endModule(state, progress, seeded(5));
  assert.equal(state.phase, 'done');
  return { state, ...finishExam(state, 1_800_000_100_000) };
}

test('a perfect full mock is 98 questions, the higher route and 1600', () => {
  const { state, result, attempts } = sit('full', 'right');
  assert.equal(attempts.length, 98);
  assert.equal(new Set(attempts.map((a) => a.q)).size, 98);
  assert.deepEqual(result.route, { rw: 'higher', math: 'higher' });
  assert.equal(result.rw + result.math, 1600);
  assert.ok(restoreExam(JSON.parse(JSON.stringify(state))));
});

test('an empty mock is the lower route and 400', () => {
  const { result } = sit('full', 'blank');
  assert.deepEqual(result.route, { rw: 'lower', math: 'lower' });
  assert.equal(result.rw + result.math, 400);
});

test('two full mocks share no written question', () => {
  const first = sit('full', 'right');
  const progress = { ...emptyProgress(), attempts: first.attempts };
  const second = sit('full', 'right', progress, 99);
  const seen = new Set(first.attempts.map((a) => a.q));
  assert.equal(second.attempts.filter((a) => a.q.startsWith('r.') && seen.has(a.q)).length, 0);
});

test('broken saved exams are not resumed', () => {
  for (const raw of [null, {}, { v: 1, modules: [] }, { v: 1, size: 'full', phase: 'module', left: 5, modules: [{ section: 'rw', ids: ['r.nope'] }] }]) {
    assert.equal(restoreExam(raw), null);
  }
});

test('scores rise with correct answers and stay in range', () => {
  let last = 0;
  for (let right = 0; right <= 44; right++) {
    const score = sectionScore(Array.from({ length: 44 }, (_, i) => ({ difficulty: ((i % 3) + 1) as 1 | 2 | 3, ok: i < right, typed: false })));
    assert.ok(score >= 200 && score <= 800 && score % 10 === 0 && score >= last, `${right}: ${score}`);
    last = score;
  }
  assert.equal(estimate([]), null);
  const short = estimate(Array.from({ length: 8 }, () => ({ difficulty: 2 as const, ok: true, typed: false })))!;
  assert.ok(short.score < 800 && short.high - short.low >= 60);
});

test('practice picks what was asked for and never repeats inside a session', () => {
  const used = new Set<string>();
  for (let i = 0; i < 150; i++) {
    const q = pickNext(emptyProgress(), { section: 'math' }, used, seeded(i + 1));
    assert.ok(!used.has(q.id));
    used.add(q.id);
  }
  for (const skill of ALL_SKILLS) assert.equal(pickNext(emptyProgress(), { skill, difficulty: 3 }, new Set(), seeded(3)).skill, skill);
  const all = { ...emptyProgress(), attempts: RW_BANK.map((q, i) => attempt(q.id, 1000 + i, true)) };
  assert.ok(pickNext(all, { section: 'rw' }, new Set(), seeded(4)), 'an exhausted bank still answers');
  const placement = placementSet(emptyProgress(), seeded(5));
  assert.equal(new Set(placement).size, 16);
});

test('mistakes come back and close after three right answers', () => {
  const t = 1_800_000_000_000;
  const p = emptyProgress();
  p.attempts = [attempt('r.w01', t, false, true)];
  assert.deepEqual(reviewQueue(p, t + 1), ['r.w01']);
  assert.equal(mistakesOf(p)[0].blindSpot, true);
  p.attempts.push(attempt('r.w01', t + 10, true));
  assert.deepEqual(reviewQueue(p, t + DAY), []);
  assert.deepEqual(reviewQueue(p, t + 3 * DAY), ['r.w01']);
  p.attempts.push(attempt('r.w01', t + 3 * DAY, true), attempt('r.w01', t + 11 * DAY, true));
  assert.equal(mistakesOf(p).length, 0);
});

test('two devices merge without losing answers', () => {
  const a = { ...emptyProgress(), attempts: [attempt('r.w01', 10, true), attempt('r.w02', 30, false)] };
  const b = { ...emptyProgress(), attempts: [attempt('r.w01', 10, true), attempt('r.w03', 20, true)], profile: { target: 1520, testDate: '', dailyGoal: 30, at: 5 } };
  const merged = mergeProgress(a, b);
  assert.deepEqual(merged.attempts.map((x) => x.q), ['r.w01', 'r.w03', 'r.w02']);
  assert.equal(merged.profile.target, 1520);
  assert.deepEqual(mergeProgress(b, a), merged);
});

test('progress from a browser is never trusted', () => {
  const out = normalizeProgress({
    attempts: [attempt('r.w01', 10, true), { q: '<script>', at: 5, ok: true, mode: 'practice' }, { q: 'r.w02', at: 5, ok: 'yes', mode: 'practice' }, null],
    profile: { target: 99999, testDate: 'soon', dailyGoal: -4 },
    cards: { 'BAD KEY': {}, lucid: { box: 99, due: 1, at: 1 } },
    mocks: [{ id: 'abcdef1', size: 'full', rw: 9000, math: 10 }],
  });
  assert.equal(out.attempts.length, 1);
  assert.deepEqual([out.profile.target, out.profile.testDate, out.profile.dailyGoal], [1600, '', 5]);
  assert.equal(out.cards.lucid.box, 5);
  assert.deepEqual([out.mocks[0].rw, out.mocks[0].math], [800, 200]);
});

test('streak survives an empty today', () => {
  const now = new Date(2026, 10, 22, 12).getTime();
  const p = { ...emptyProgress(), attempts: [attempt('r.w01', now - 2 * DAY, true), attempt('r.w02', now - DAY, true)] };
  assert.equal(activity(p, now).streak, 2);
  assert.equal(activity(p, now).today, 0);
  assert.equal(rateCard(rateCard(undefined, true, now), false, now).box, 0);
});

test('the daily five are the same for everyone', () => {
  const day = dailyKey(Date.UTC(2026, 10, 22, 20));
  assert.equal(day, '2026-11-23', 'the day turns at Kazakhstan midnight');
  assert.deepEqual(dailySet(day), dailySet(day));
  for (let i = 0; i < 400; i++) {
    const set = dailySet(`day-${i}`);
    assert.equal(new Set(set).size, 5);
    assert.ok(set.every((id) => getQuestion(id)));
  }
});

test('Study Hall blocks contacts and abuse', () => {
  const blocked = (text: string) => checkText(cleanText(text), 2, 500);
  for (const text of [
    'write me on telegram', 'мой тг @someone_01', 'see https://x.co/abc', 'join squad-helper.com', 'a.b@mail.kz',
    '+7 701 123 45 67', '8 (701) 123-45-67', 'напиши в инсту', 'ватсапқа жаз ватсап', 'email me someone [at] gmail . com',
  ]) assert.equal(blocked(text), 'contact', text);
  for (const text of ['what the fuck', 'f​uck this', 'ну бля', 'иди на хуй']) assert.equal(blocked(text), 'language', text);
});

test('Study Hall lets normal study talk through', () => {
  for (const text of [
    'I went from 1200 to 1380 in two months', 'scores: 1200 1300 1400', 'class assessment was hard', 'страхуйся от ошибок',
    'употребление запятой', 'Why is it B and not C?', 'x = 3.5 and y = 12', 'оскорблять не надо', 'Рубль и тенге', 'колебание',
  ]) assert.equal(checkText(cleanText(text), 2, 500), null, text);
  assert.equal(publicName('Aigerim Serikova'), 'Aigerim');
  assert.equal(publicName('@handle_here'), 'Student');
});

test('a public name never carries an e-mail, cut or whole', () => {
  for (const name of [
    'al@example.com', 'verylongname2009@example.com', 'averyveryverylongname@example.com', 'verylongname2009@exa',
    'VeryLongName2009＠example.com', 'verylongname\u200b2009@example.com', 'someone[at]example.com',
    'averyveryverylongname[at]example.com', 'aliya @ example.com', 'Aliya (aliya@example.com)',
  ]) assert.equal(publicName(name), 'Student', name);

  for (const [name, shown] of [
    ['Aigerim Serikova', 'Aigerim'], ['Әлия', 'Әлия'], ['Сквад мүшесі', 'Сквад'],
    ['Abdurakhmanberdievbekov', 'Abdurakhmanberdievbe'],
  ]) {
    assert.equal(publicName(name), shown);
    assert.equal(publicName(shown), shown, 'showing a stored name again must not change it');
  }

  const started = Date.now();
  assert.equal(typeof publicName('a'.repeat(1_000_000)), 'string');
  assert.ok(Date.now() - started < 500, 'a huge profile name must not stall the server');
});
