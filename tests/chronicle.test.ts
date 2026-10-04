import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHRONICLE_COURSE, CHRONICLE_SOURCES } from '../src/data/story/chronicle/courseDefinition';
import { evaluateChronicle, placeChronicleItem } from '../src/utils/chronicle';

test('pilot has six missions over two arcs, source-backed interactions and no unsupported seasons', () => {
  const chapters = CHRONICLE_COURSE.seasons.flatMap(s => s.chapters);
  assert.equal(CHRONICLE_COURSE.seasons.length, 1);
  assert.equal(chapters.length, 2);
  assert.equal(chapters.flatMap(c => c.missions || []).length, 6);
  const sourceIds = new Set(CHRONICLE_SOURCES.map(s => s.id));
  assert.ok(CHRONICLE_SOURCES.every(s => s.status === 'published'));
  for (const chapter of chapters) {
    assert.equal(chapter.scenes.at(-1)?.type, 'chapter_result');
    assert.equal(chapter.xpReward, 0);
    for (const scene of chapter.scenes.filter(s => s.chronicle)) {
      const task = scene.chronicle!;
      assert.ok(chapter.missions!.some(m => m.sceneIds.includes(scene.id)));
      assert.ok(task.evidence.every(e => sourceIds.has(e.sourceId)));
      assert.equal(task.hints.length, 4);
      assert.equal(evaluateChronicle(task, {}), false);
      assert.equal(evaluateChronicle(task, { order: task.answer }), true);
      assert.equal(evaluateChronicle(task, { order: [...task.answer, 'extra'] }), false);
      assert.equal(evaluateChronicle(task, { order: task.answer.map(() => 'invalid') }), false);
      assert.equal(task.slots.length, task.answer.length);
      for (const id of task.answer) assert.ok(task.items.some(i => i.id === id));
    }
  }
});
test('touch placement and drag swapping preserve a unique reconstruction', () => {
  assert.deepEqual(placeChronicleItem([], 0, 'a', 3), ['a', '', '']);
  assert.deepEqual(placeChronicleItem(['a', 'b', 'c'], 2, 'a', 3), ['c', 'b', 'a']);
  assert.deepEqual(placeChronicleItem(['a'], 0, 'b', 1), ['b']);
});
