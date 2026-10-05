import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LOST_DRONE_CHAPTER as chapter } from '../src/data/story/physicsProjectZero/chapters/lostDrone';
import { SEASON_1_MECHANICS } from '../src/data/story/physicsProjectZero/season1Mechanics';
import { LOST_DRONE_ENVIRONMENTS } from '../src/data/story/lostDroneEnvironment';
import { lostDroneSolved, routeLength, validRoute } from '../src/utils/lostDrone';

test('CH01 bridges Episode 00 to CH02 and keeps completion identity and reward', () => {
  assert.equal(chapter.id, 'ch_01_motion'); assert.equal(chapter.xpReward, 50);
  assert.equal(SEASON_1_MECHANICS.chapters[1], chapter);
  assert.equal(SEASON_1_MECHANICS.chapters[2].id, 'ch_02_velocity');
  assert.equal(chapter.scenes.length, 12);
  chapter.scenes.forEach((s, i) => { assert.equal(s.nextSceneId, chapter.scenes[i + 1]?.id); assert.equal(s.proof, undefined); });
});
test('paths and vector use consistent physical distances and ordered routes', () => {
  assert.equal(routeLength(['A', 'D']), 120);
  assert.equal(routeLength(['A', 'B', 'C', 'D']), 190);
  assert.ok(validRoute(['A', 'B', 'C', 'D'], true));
  assert.equal(validRoute(['D', 'C', 'B', 'A'], true), false);
});
test('discoveries require interaction evidence, not a resolved flag alone', () => {
  assert.equal(lostDroneSolved('track', { resolved: true }), false);
  assert.equal(lostDroneSolved('coordinate', { values: { x: 70 } }), false);
  assert.equal(lostDroneSolved('coordinate', { values: { x: 40 } }), true);
  assert.equal(lostDroneSolved('platform', { answer: 'observer', values: { building: 1 } }), false);
  assert.equal(lostDroneSolved('platform', { answer: 'observer', values: { building: 1, platform: 1 } }), true);
  assert.equal(lostDroneSolved('track', { values: { camera: 1, start: 1, finish: 1, route: 1, vector: 1 } }), true);
  assert.equal(lostDroneSolved('repair', { values: { panel: 1, contact: 1 } }), false);
});
test('every background is a real responsive raster with a JPEG fallback', () => {
  for (const art of Object.values(LOST_DRONE_ENVIRONMENTS)) {
    assert.equal(readFileSync('public' + art.src).toString('ascii', 8, 12), 'WEBP');
    assert.equal(readFileSync('public' + art.fallback).readUInt16BE(), 0xffd8);
    for (const width of [768, 1280, 1672]) assert.ok(art.srcSet.includes(`${width}w`));
  }
});
