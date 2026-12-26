// Verifies the IELTS PRO Studio 2.0 update: Shadowing tracks & matcher,
// 10 Cambridge full mock extensions (Writing + Speaking), Band 8-9 Vault,
// updated offer counts and progress normalization.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  EXAM_TRAPS, PARAPHRASE_UPGRADES, SPEAKING_BOOSTERS, WRITING_BLUEPRINTS,
} from '../src/features/ielts/data/bandVault';
import { getMockExtra, MOCK_EXTRAS } from '../src/features/ielts/data/mockFull';
import { scoreShadowingMatch, SHADOWING_TRACKS } from '../src/features/ielts/data/shadowing';
import { emptyProgress, normalizeProgress } from '../src/features/ielts/progress';
import { countWords } from '../src/features/ielts/writingAnalysis';

const bilingual = (value: unknown, where: string) => {
  assert.ok(Array.isArray(value) && value.length === 2, `${where}: expected [ru, kk]`);
  for (const text of value as string[]) assert.ok(typeof text === 'string' && text.trim().length > 0, `${where}: empty text`);
};

const unique = (ids: string[], where: string) => assert.equal(new Set(ids).size, ids.length, `${where}: duplicate ids`);

test('shadowing tracks are complete, bilingual and have stress words inside each sentence', () => {
  assert.equal(SHADOWING_TRACKS.length, 12);
  unique(SHADOWING_TRACKS.map((t) => t.id), 'shadowing tracks');
  assert.ok(SHADOWING_TRACKS.filter((t) => t.free).length >= 3, 'at least 3 free shadowing tracks');

  for (const track of SHADOWING_TRACKS) {
    bilingual(track.title, track.id);
    bilingual(track.blurb, track.id);
    assert.equal(track.lines.length, 6, `${track.id}: expected 6 sentences`);
    track.lines.forEach((line, idx) => {
      const where = `${track.id}#${idx + 1}`;
      assert.ok(line.text.trim().length > 10, `${where}: empty English line`);
      assert.ok(line.ru.trim().length > 5 && line.kk.trim().length > 5, `${where}: missing ru/kk`);
      bilingual(line.tip, where);
      assert.ok(line.stress.length >= 2 && line.stress.length <= 5, `${where}: expected 2-5 stress beats`);
      const lower = line.text.toLowerCase();
      for (const word of line.stress) {
        assert.ok(lower.includes(word.toLowerCase()), `${where}: stressed word "${word}" not present in "${line.text}"`);
      }
    });
  }
});

test('shadowing speech matcher scores exact, contraction, partial and empty attempts accurately', () => {
  const line = "To be honest, I'm definitely a morning person.";
  assert.equal(scoreShadowingMatch(line, '').pct, 0);
  assert.equal(scoreShadowingMatch(line, '   ').pct, 0);

  const exact = scoreShadowingMatch(line, 'to be honest i am definitely a morning person');
  assert.equal(exact.pct, 100);
  assert.ok(exact.words.every((w) => w.matched));

  const contracted = scoreShadowingMatch("Don't rush when it's raining.", 'do not rush when it is raining');
  assert.equal(contracted.pct, 100);

  const partial = scoreShadowingMatch('One two three four', 'one three');
  assert.equal(partial.pct, 50);
  assert.deepEqual(
    partial.words.map((w) => w.matched),
    [true, false, true, false],
  );
});

test('all 10 Cambridge full mocks have valid Writing Task 1+2 and 3-part Speaking specs', () => {
  assert.equal(Object.keys(MOCK_EXTRAS).length, 10);
  for (let n = 1; n <= 10; n++) {
    const extra = getMockExtra(n);
    assert.equal(extra.n, n);
    bilingual(extra.theme, `mock ${n} theme`);

    const [w1, w2] = extra.writing;
    assert.equal(w1.task, 1);
    assert.equal(w1.minWords, 150);
    assert.ok(w1.chart, `mock ${n} w1: needs chart`);
    assert.ok(w1.chart.rows.length >= 2, `mock ${n} w1: needs chart rows`);
    for (const row of w1.chart.rows) {
      assert.equal(row.values.length, w1.chart.series.length, `mock ${n} w1 row "${row.label}": value count mismatch`);
    }
    assert.ok(countWords(w1.model) >= 150, `mock ${n} w1: short model (${countWords(w1.model)} words)`);
    w1.plan.forEach((p) => bilingual(p, `mock ${n} w1 plan`));

    assert.equal(w2.task, 2);
    assert.equal(w2.minWords, 250);
    assert.ok(countWords(w2.model) >= 250, `mock ${n} w2: short model (${countWords(w2.model)} words)`);
    w2.plan.forEach((p) => bilingual(p, `mock ${n} w2 plan`));

    bilingual(extra.speaking.part1Topic, `mock ${n} s1`);
    bilingual(extra.speaking.part3Topic, `mock ${n} s3`);
    bilingual(extra.speaking.modelNote, `mock ${n} speaking note`);
    assert.equal(extra.speaking.part1.length, 4, `mock ${n}: 4 part 1 questions`);
    assert.equal(extra.speaking.part2Bullets.length, 4, `mock ${n}: 4 cue card bullets`);
    assert.equal(extra.speaking.part3.length, 4, `mock ${n}: 4 part 3 questions`);
    assert.ok(extra.speaking.phrases.length >= 3, `mock ${n}: phrases`);
  }
});

test('Band 8-9 Vault bank is complete, unique and has free preview items', () => {
  assert.equal(PARAPHRASE_UPGRADES.length, 36);
  unique(PARAPHRASE_UPGRADES.map((u) => u.id), 'paraphrase upgrades');
  assert.ok(PARAPHRASE_UPGRADES.filter((u) => u.free).length >= 6);
  for (const u of PARAPHRASE_UPGRADES) {
    assert.ok(u.band5 && u.band7 && u.band9 && u.example && u.ru && u.kk, `${u.id}: missing field`);
  }

  assert.equal(WRITING_BLUEPRINTS.length, 8);
  unique(WRITING_BLUEPRINTS.map((b) => b.id), 'writing blueprints');
  assert.ok(WRITING_BLUEPRINTS.some((b) => b.free && b.task === 1));
  assert.ok(WRITING_BLUEPRINTS.some((b) => b.free && b.task === 2));
  for (const b of WRITING_BLUEPRINTS) {
    bilingual(b.title, b.id);
    bilingual(b.when, b.id);
    assert.equal(b.steps.length, 4, `${b.id}: 4 paragraph steps`);
    b.steps.forEach((s) => bilingual(s.tip, `${b.id}/${s.label}`));
  }

  assert.equal(SPEAKING_BOOSTERS.length, 24);
  unique(SPEAKING_BOOSTERS.map((s) => s.id), 'speaking boosters');
  assert.ok(SPEAKING_BOOSTERS.filter((s) => s.free).length >= 5);

  assert.equal(EXAM_TRAPS.length, 14);
  unique(EXAM_TRAPS.map((t) => t.id), 'exam traps');
  assert.ok(EXAM_TRAPS.filter((t) => t.free).length >= 4);
  for (const t of EXAM_TRAPS) {
    bilingual(t.title, t.id);
    bilingual(t.why, t.id);
    assert.ok(t.wrong && t.right, `${t.id}: missing wrong/right`);
  }
});

test('progress normalization preserves backward compatibility and sanitizes new IELTS studio fields', () => {
  assert.deepEqual(normalizeProgress(null), emptyProgress());
  assert.deepEqual(normalizeProgress('corrupt'), emptyProgress());

  const restored = normalizeProgress({
    xp: 45,
    shadowing: { 'sh-p1-daily': { best: 91, attempts: 2, at: '2026-11-22T00:00:00Z' } },
    mocks: { '1': { listening: { raw: 34, total: 40, band: 7.5, at: '2026-11-22T00:00:00Z' }, at: '2026-11-22T00:00:00Z' } },
    vaultSaved: ['up-op-1', 123, null, 'sb-bt-1'],
  });
  assert.equal(restored.xp, 45);
  assert.equal(restored.shadowing['sh-p1-daily'].best, 91);
  assert.equal(restored.mocks['1'].listening?.band, 7.5);
  assert.deepEqual(restored.vaultSaved, ['up-op-1', 'sb-bt-1']);
});
