import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { FORCE_COLLISION_CHAPTER as chapter } from '../src/data/story/physicsProjectZero/chapters/forceCollision';
import { SEASON_1_MECHANICS } from '../src/data/story/physicsProjectZero/season1Mechanics';
import { FORCE_BEATS, collisionSafe, forceMotion, forceSolved, frictionMotion, splitSafe, worldMotion } from '../src/utils/forceCollision';
test('CH04 retains server identity/80 XP and links twelve scenes to CH05',()=>{
  assert.equal(chapter.id,'ch_04_newton');assert.equal(chapter.xpReward,80);
  assert.equal(SEASON_1_MECHANICS.chapters[4],chapter);assert.equal(SEASON_1_MECHANICS.chapters[5].id,'ch_05_forces');
  assert.deepEqual(chapter.scenes.map(s=>s.forceCollision),FORCE_BEATS);
  chapter.scenes.forEach((scene,i)=>assert.equal(scene.nextSceneId,chapter.scenes[i+1]?.id));
});
test('balanced forces preserve velocity and one pulse accelerates different masses differently',()=>{
  assert.deepEqual(forceMotion(1200,0,8,2),{acceleration:0,velocity:8,position:16});
  assert.equal(forceMotion(200,1200,0,2).acceleration,6);assert.equal(forceMotion(1200,1200,0,2).acceleration,1);
  for(const args of [[0,600,0,2],[1200,Infinity,0,2],[1200,600,0,-1]])assert.throws(()=>forceMotion(...args as [number,number,number,number]));
});
test('limited force budget respects masses and stopping distance',()=>{
  assert.equal(splitSafe(40,35,25),true);assert.equal(splitSafe(34,33,33),false);assert.equal(splitSafe(100,100,100),false);
  for(const [mass,power] of [[800,40],[700,35],[500,25]])assert.deepEqual(frictionMotion(4,2000*power/100/mass/10,4),{velocity:0,position:8,stopDistance:8});
});
test('friction opposes signed motion and never reverses it',()=>{
  assert.equal(frictionMotion(8,.1,3).velocity,5);assert.equal(frictionMotion(8,.4,3).velocity,0);
  assert.equal(frictionMotion(8,.4,30).position,8);assert.equal(frictionMotion(-8,.4,30).position,-8);
  assert.equal(frictionMotion(8,0,3).stopDistance,Infinity);assert.throws(()=>frictionMotion(8,-.1,3));
});
test('reaction acts on different bodies with equal forces and opposite momentum changes',()=>{
  const cargo=forceMotion(1200,600,0,2),drone=forceMotion(150,-600,0,2);
  assert.equal(cargo.velocity,1);assert.equal(drone.velocity,-8);assert.equal(1200*cargo.velocity+150*drone.velocity,0);
});
test('collision clearance and final rescue require a route AND braking after balance',()=>{
  assert.equal(collisionSafe(600,1),true);assert.equal(collisionSafe(500,1),false);assert.equal(collisionSafe(600,0),false);
  const mid=worldMotion(1,1,1,1,4),end=worldMotion(1,1,1,1,8);
  assert.equal(mid.c.velocity,4);assert.equal(mid.allStopped,false);assert.equal(end.allStopped,true);
  assert.equal(worldMotion(1,1,1,0,8).allStopped,false);assert.equal(worldMotion(1,0,1,1,8).allStopped,false);
});
test('resolved flags cannot skip observed physical evidence or restored vectors',()=>{
  for(const beat of FORCE_BEATS)assert.equal(forceSolved(beat,{resolved:true}),false);
  assert.equal(forceSolved('ghost',{values:{observed:1,flipA:1,flipB:1,flipC:1}}),false);
  assert.equal(forceSolved('balance',{values:{observed:1,left:1200,right:1200,finalSpeed:0}}),false);
  assert.equal(forceSolved('world',{values:{observed:1,surface:1,route:1,balance:1,brake:0,allStopped:1}}),false);
});
test('new audio is local and matches verified license manifests',()=>{
  const manifest=JSON.parse(readFileSync('public/story/project-zero/ch04/audio/sources.json','utf8'));
  for(const asset of manifest.assets){const bytes=readFileSync('public/story/project-zero/ch04/audio/'+asset.file);assert.ok(bytes.length>1000);assert.equal(asset.sha256,createHash('sha256').update(bytes).digest('hex'));assert.equal(asset.license,'Mixkit Sound Effects Free License');assert.equal(asset.verifiedOn,'2026-10-06');}
});
