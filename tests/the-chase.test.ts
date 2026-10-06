import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { THE_CHASE_CHAPTER as chapter } from '../src/data/story/physicsProjectZero/chapters/theChase';
import { SEASON_1_MECHANICS } from '../src/data/story/physicsProjectZero/season1Mechanics';
import { CHASE_BEATS, chaseSolved, gateCrossing, gateOpen, integrateMotion, interceptReady, motion, powerSafe } from '../src/utils/theChase';

test('CH03 preserves identity, reward, ordered twelve scenes and CH04 unlock target',()=>{
  assert.equal(chapter.id,'ch_03_acceleration');assert.equal(chapter.xpReward,70);
  assert.equal(SEASON_1_MECHANICS.chapters[3],chapter);assert.equal(SEASON_1_MECHANICS.chapters[4].id,'ch_04_newton');
  assert.deepEqual(chapter.scenes.map(s=>s.theChase),CHASE_BEATS);
  assert.equal(chapter.scenes.length,12);chapter.scenes.forEach((s,i)=>assert.equal(s.nextSceneId,chapter.scenes[i+1]?.id));
  assert.equal(chapter.scenes.at(-1)?.type,'chapter_result');
});
test('motion traces, stopping, shortcut and tunnel prediction use consistent kinematics',()=>{
  assert.deepEqual([0,1,2,3].map(t=>motion(18,4,t).speed),[18,22,26,30]);
  assert.deepEqual([0,1,2,3].map(t=>motion(34,-5,t).speed),[34,29,24,19]);
  assert.deepEqual(motion(18,3,4),{position:96,speed:30});
  assert.equal(motion(20,2,4).position,96);
  assert.deepEqual(motion(10,-5,10),{position:10,speed:0});
  assert.throws(()=>motion(20,2,NaN));
});
test('gate crossing works across variable thrust and timestep sizes; early/late attempts fail',()=>{
  assert.equal(gateCrossing(24,4,90),3);assert.equal(gateOpen(gateCrossing(24,6,90)),false);
  assert.equal(gateOpen(gateCrossing(24,0,90)),false);assert.equal(gateCrossing(4,-4,90),Infinity);
  assert.equal(gateOpen(NaN),false);assert.equal(gateOpen(3),true);assert.equal(gateOpen(3.2),true);
  for(const dt of [.01,.05,.5]) {let state={position:0,speed:24};for(let i=0;i<Math.round(3/dt);i++)state=integrateMotion(state.position,state.speed,4,dt);assert.ok(Math.abs(state.position-90)<1e-7);}
  assert.equal(chaseSolved('drop',{values:{crossed:1,crossTime:2.9,crossSpeed:40}}),false);
});
test('power and intercept require a safe model, not any maximum setting',()=>{
  assert.equal(powerSafe(60,25,15),true);assert.equal(powerSafe(100,0,0),false);assert.equal(powerSafe(60,25,25),false);
  assert.equal(interceptReady(2,4),true);assert.equal(interceptReady(4,4),false);assert.equal(interceptReady(2,3),false);assert.equal(interceptReady(NaN,4),false);
  assert.equal(interceptReady(2,-1),false);assert.equal(interceptReady(-1,4),false);
});
test('every scene requires interaction evidence; decoy timeouts and empty transmitter cannot be skipped',()=>{
  for(const beat of CHASE_BEATS)assert.equal(chaseSolved(beat,{resolved:true}),false);
  assert.equal(chaseSolved('contact',{answer:'A',values:{watched:1}}),false);
  assert.equal(chaseSolved('decoy',{answer:'right',values:{watched:1,selectedAt:4.1}}),false);
  assert.equal(chaseSolved('decoy',{answer:'right',values:{watched:1,selectedAt:3.9}}),true);
  assert.equal(chaseSolved('signal',{values:{predicted:1,marker:40}}),false);
  assert.equal(chaseSolved('empty',{values:{transmitter:1,fragment:1}}),false);
  assert.equal(chaseSolved('empty',{values:{transmitter:1,fragment:1,cliffhanger:1}}),true);
});
test('all environments are real responsive rasters and each audio asset has source/license/hash',()=>{
  for(const name of ['nexus-expressway','ghostline-tunnel','empty-transmitter']){
    assert.equal(readFileSync(`public/story/project-zero/ch03/${name}.jpg`).readUInt16BE(),0xffd8);
    for(const w of [768,1280,1672])assert.equal(readFileSync(`public/story/project-zero/ch03/${name}-${w}.webp`).toString('ascii',8,12),'WEBP');
  }
  const sources=JSON.parse(readFileSync('public/story/project-zero/ch03/audio/sources.json','utf8'));
  assert.equal(sources.assets.length,7);
  for(const asset of sources.assets){const bytes=readFileSync(`public/story/project-zero/ch03/audio/${asset.file}`);assert.ok(bytes.length>1000);assert.match(asset.source,/^https:\/\/(pixabay.com|mixkit.co)\//);assert.ok(asset.license);assert.equal(asset.sha256,createHash('sha256').update(bytes).digest('hex'));}
});
