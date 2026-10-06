import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {BRIDGE_BEATS,bridgeLoads,bridgeSolved,busReady,counterweightReady,supportBalance} from '../src/utils/fallingBridge';
import {FALLING_BRIDGE_CHAPTER as chapter} from '../src/data/story/physicsProjectZero/chapters/fallingBridge';
import {SEASON_1_MECHANICS} from '../src/data/story/physicsProjectZero/season1Mechanics';

test('CH05 retains its identity, 80 XP, three checkpoints and CH06 transition',()=>{
  assert.equal(SEASON_1_MECHANICS.chapters[5],chapter);assert.equal(chapter.id,'ch_05_forces');assert.equal(chapter.xpReward,80);
  assert.equal(SEASON_1_MECHANICS.chapters[6].id,'ch_06_energy');assert.equal(chapter.missions?.length,7);
  assert.deepEqual(chapter.scenes.map(s=>s.fallingBridge),[...BRIDGE_BEATS]);
  assert.equal(chapter.scenes.filter(s=>s.isCheckpoint).length,3);
  chapter.scenes.forEach((s,i)=>assert.equal(s.nextSceneId,chapter.scenes[i+1]?.id));
});
test('equal mass farther from the hinge causes greater torque; mass center includes the deck',()=>{
  const near=bridgeLoads([{mass:4,x:1}]),far=bridgeLoads([{mass:4,x:6}]);
  assert.equal(near.moment,40);assert.equal(far.moment,240);assert.equal(near.weight,160);
  assert.equal(far.center,1.5);assert.equal(far.left+far.right,far.weight);
  assert.equal(4*(far.right-far.left),far.moment);
  assert.equal(bridgeLoads([{mass:4,x:-3},{mass:2,x:6}]).center,0);
  assert.equal(bridgeLoads([{mass:100,x:7}]).inside,false);
  assert.throws(()=>bridgeLoads([{mass:NaN,x:0}]));
});
test('equilibrium requires BOTH force and torque balance; supports cannot pull and cables have limits',()=>{
  const loads=[{mass:4,x:4},{mass:4,x:0}];
  assert.equal(supportBalance(loads,80,120).safe,true);
  assert.equal(supportBalance(loads,100,100).netForce,0);assert.equal(supportBalance(loads,100,100).safe,false);
  assert.equal(supportBalance(loads,60,100).netMoment,0);assert.equal(supportBalance(loads,60,100).safe,false);
  assert.equal(supportBalance(loads,-20,20).safe,false);assert.equal(supportBalance(loads,NaN,120).safe,false);
  assert.equal(bridgeSolved('cable',{values:{tested:1,left:90,right:110}}),true);
  assert.equal(bridgeSolved('cable',{values:{tested:1,left:70,right:130}}),false);
});
test('more than one counterweight can be physically valid, but anchoring and safe limits are mandatory',()=>{
  assert.equal(counterweightReady(4,-6,1),true);assert.equal(counterweightReady(6,-4,1),true);
  assert.equal(counterweightReady(2,-6,1),false);assert.equal(counterweightReady(4,-6,0),false);
  assert.equal(counterweightReady(12,-2,1),false);assert.equal(counterweightReady(4,NaN,1),false);
});
test('passenger rescue needs counterload, isolation and auxiliary support within the 40-second window',()=>{
  assert.equal(busReady(-4,1,1),true);assert.equal(busReady(0,1,1),false);
  assert.equal(busReady(-4,0,1),false);assert.equal(busReady(-4,1,0),false);
  assert.equal(bridgeSolved('bus',{values:{rescued:1,rescueTime:40,ballast:-4,support:1,isolated:1}}),true);
  assert.equal(bridgeSolved('bus',{values:{rescued:1,rescueTime:41,ballast:-4,support:1,isolated:1}}),false);
  // Emergency supports raise capacity to 160 kN for the entire crossing.
  for(let x=6;x>=-6;x-=.5){const b=bridgeLoads([{mass:4,x},{mass:2,x:-4}]);assert.ok(b.left>=0&&b.left<=160&&b.right>=0&&b.right<=160);}
});
test('a resolved flag alone cannot complete any scene; actual saved control evidence is required',()=>{
  for(const beat of BRIDGE_BEATS)assert.equal(bridgeSolved(beat,{resolved:true}),false);
  assert.equal(bridgeSolved('lever',{values:{tested:1,arm:6}}),true);
  assert.equal(bridgeSolved('core',{values:{tested:1,cargoX:-3}}),true);
  assert.equal(bridgeSolved('balance',{values:{held:1,heldSeconds:2,left:100,right:100,blockMass:4,blockX:-6,anchor:1}}),false);
  assert.equal(bridgeSolved('balance',{values:{held:1,heldSeconds:3,left:100,right:100,blockMass:4,blockX:-6,anchor:1}}),true);
});
test('reused recordings exist locally and match their recorded provenance hashes',()=>{
  const manifest=JSON.parse(readFileSync('public/story/project-zero/ch03/audio/sources.json','utf8'));
  for(const filename of ['dark-tension-musinova.mp3','engine.mp3','click.mp3','warning.mp3','glitch.mp3','boost.mp3']){
    const entry=manifest.assets.find((a:any)=>a.file===filename);assert.ok(entry?.source&&entry?.author&&entry?.license);
    assert.equal(createHash('sha256').update(readFileSync('public/story/project-zero/ch03/audio/'+filename)).digest('hex'),entry.sha256);
  }
});
