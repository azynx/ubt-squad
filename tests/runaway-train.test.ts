import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RUNAWAY_TRAIN_CHAPTER as chapter } from '../src/data/story/physicsProjectZero/chapters/runawayTrain';
import { SEASON_1_MECHANICS } from '../src/data/story/physicsProjectZero/season1Mechanics';
import { RUNAWAY_ENVIRONMENTS } from '../src/data/story/runawayTrainEnvironment';
import { canSwitch, changingTelemetry, junctionTelemetry, trainBeatSolved } from '../src/utils/runawayTrain';

test('CH02 keeps its identity, 60 XP and CH03 successor across 12 sequential scenes', () => {
  assert.equal(chapter.id, 'ch_02_velocity'); assert.equal(chapter.xpReward, 60);
  assert.equal(SEASON_1_MECHANICS.chapters[2], chapter);
  assert.equal(SEASON_1_MECHANICS.chapters[3].id, 'ch_03_acceleration');
  assert.equal(chapter.scenes.length, 12);
  chapter.scenes.forEach((s, i) => { assert.equal(s.nextSceneId, chapter.scenes[i+1]?.id); assert.ok(s.runawayTrain); });
  assert.equal(chapter.scenes[3].runawayTrain, 'formula');
  assert.equal(chapter.scenes.at(-1)?.type, 'chapter_result');
});
test('changing speed and unequal five-second distances describe the same motion', () => {
  const start = changingTelemetry(0), mid = changingTelemetry(5), end = changingTelemetry(10);
  assert.deepEqual([start.speed, mid.speed, end.speed], [30,34,38]);
  assert.equal(mid.position,160); assert.equal(end.position-mid.position,180);
  assert.equal((start.speed+mid.speed)/2*5,160);
  assert.equal(changingTelemetry(-5).position,0);
});
test('junction opens only in the safe window before arrival', () => {
  assert.equal(junctionTelemetry(10).remaining,0);
  assert.equal(junctionTelemetry(7).remaining,90);
  for(const t of [-1,0,6.99,9.01,10,NaN,Infinity])assert.equal(canSwitch(t),false);
  for(const t of [7,8,9])assert.equal(canSwitch(t),true);
  assert.equal(trainBeatSolved('junction',{resolved:true,values:{switched:1,switchTime:6,arrived:1}}),false);
  assert.equal(trainBeatSolved('junction',{values:{switched:1,switchTime:8,arrived:1}}),true);
});
test('formulas, diagnosis and observations require their actual interaction evidence', () => {
  assert.equal(trainBeatSolved('formula',{order:['time','distance']}),false);
  assert.equal(trainBeatSolved('formula',{order:['distance','time']}),true);
  assert.equal(trainBeatSolved('average',{order:['segment','totalTime']}),false);
  assert.equal(trainBeatSolved('average',{order:['totalDistance','totalTime']}),true);
  assert.equal(trainBeatSolved('speed',{values:{speed:30}}),false);
  assert.equal(trainBeatSolved('control',{values:{brakes:1,engine:1,route:1}}),false);
  assert.equal(trainBeatSolved('safe',{values:{stopped:1,ghost:1}}),true);
});
test('five environments resolve to real JPEG and three WebP sizes', () => {
  for(const art of Object.values(RUNAWAY_ENVIRONMENTS)) {
    assert.equal(readFileSync('public'+art.fallback).readUInt16BE(),0xffd8);
    for(const item of art.srcSet.split(', ')) {
      const [path,width]=item.split(' ');assert.ok(['768w','1280w','1672w'].includes(width));
      assert.equal(readFileSync('public'+path).toString('ascii',8,12),'WEBP');
    }
  }
});
