import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PROLOGUE_CHAPTER } from '../src/data/story/physicsProjectZero/chapters/prologue';
import { EPISODE_ZERO_ENVIRONMENTS } from '../src/data/story/episodeZeroEnvironment';
import { episodeRoute, EPISODE_START, EPISODE_FINISH, EPISODE_TARGET, episodeAtTarget, clampEpisodePoint, connectEpisodeModule, isEpisodeReconstruction } from '../src/utils/episodeZero';

test('Episode 00 contains ten sequential beats and four actual WebP environments', () => {
  assert.equal(PROLOGUE_CHAPTER.scenes.length,10);
  assert.equal(PROLOGUE_CHAPTER.id,'ch_00_prologue');
  assert.equal(PROLOGUE_CHAPTER.xpReward,30);
  assert.equal(Object.keys(EPISODE_ZERO_ENVIRONMENTS).length,4);
  for(const art of Object.values(EPISODE_ZERO_ENVIRONMENTS)) {
    const bytes=readFileSync('public'+art.src);
    assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.ok(bytes.length>50000,'production raster, not a vector placeholder');
  }
  for(const [i,scene] of PROLOGUE_CHAPTER.scenes.entries()) {
    assert.ok(scene.episodeZero);
    assert.equal(scene.nextSceneId,PROLOGUE_CHAPTER.scenes[i+1]?.id);
    assert.equal(scene.simulation,undefined,'no formula-first screen in the onboarding');
  }
});
test('routes share endpoints and displacement, while the curved travelled distance is longer',()=>{
  for(const curve of [false,true]){assert.deepEqual(episodeRoute(0,curve),EPISODE_START);assert.ok(Math.hypot(episodeRoute(1,curve).x-EPISODE_FINISH.x,episodeRoute(1,curve).y-EPISODE_FINISH.y)<1e-10);}
  const length=(curve:boolean)=>Array.from({length:100},(_,i)=>{const a=episodeRoute(i/100,curve),b=episodeRoute((i+1)/100,curve);return Math.hypot(a.x-b.x,a.y-b.y);}).reduce((a,b)=>a+b,0);
  assert.ok(length(true)>length(false)*1.3);
  assert.deepEqual(episodeRoute(-1),EPISODE_START);assert.deepEqual(episodeRoute(2),EPISODE_FINISH);
});
test('power, target and reconstruction require correct physical interaction states',()=>{
  assert.equal(connectEpisodeModule([],'core'),null);
  assert.deepEqual(connectEpisodeModule(['cell'],'link'),['cell','link']);
  assert.equal(connectEpisodeModule(['cell','link','core'],'core'),null);
  assert.equal(episodeAtTarget(EPISODE_TARGET),true);assert.equal(episodeAtTarget(EPISODE_START),false);assert.equal(episodeAtTarget({x:NaN,y:29}),false);
  assert.deepEqual(clampEpisodePoint({x:-100,y:1000}),{x:8,y:84});
  assert.equal(isEpisodeReconstruction(['start','finish','position']),true);
  assert.equal(isEpisodeReconstruction(['finish','start','position']),false);
  assert.equal(isEpisodeReconstruction(['start','finish','position','position']),false);
});
