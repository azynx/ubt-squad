import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { allocation, doorWork, energySolved, fallEnergy, heartFlow, impactEnergy, transformEnergy, ENERGY_BEATS } from '../src/utils/energyCore';
import { HEART_OF_NEXUS_CHAPTER, ENERGY_DIALOGUE } from '../src/data/story/physicsProjectZero/chapters/heartOfNexus';
import { SEASON_1_MECHANICS } from '../src/data/story/physicsProjectZero/season1Mechanics';
import type { StorySceneState } from '../src/types/story';
export const energyEvidence:Record<string,StorySceneState>={
  ec_pulse:{values:{emptyGenerator:1,sourceFound:1}},ec_blackout:{values:{tested:1,hospital:30,transport:15,lights:5}},
  ec_fall:{values:{lowHeight:4,highHeight:10,lowSpeed:Math.sqrt(80),highSpeed:Math.sqrt(200)}},
  ec_catch:{values:{tested:1,brakeSeen:1,regenSeen:1,mode:1}},ec_work:{values:{tested:1,force:300,distance:4,ratio:2}},
  ec_power:{values:{tested:1,time:3,kaiFinished:1,ariaFinished:1}},ec_ghost:{values:{tested:1,trapSeen:1,route:1}},
  ec_debt:{values:{tested:1,cooling:26,transport:25,core:30}},ec_drop:{values:{tested:1,mass:200,height:6}},
  ec_waste:{inspected:['heat','sound','useful']},ec_heart:{order:['source>motion','motion>generator','generator>electric','electric>city'],values:{tested:1,flow:.8,elapsed:4,held:4}},
  ec_impact:{values:{collision:1,observed:1}},
};
test('CH06 replaces only Energy Core; preserves CH00–05 and unlock target CH07',()=>{
  assert.equal(SEASON_1_MECHANICS.chapters[6],HEART_OF_NEXUS_CHAPTER);assert.equal(HEART_OF_NEXUS_CHAPTER.xpReward,90);assert.equal(HEART_OF_NEXUS_CHAPTER.scenes.length,12);
  assert.deepEqual(SEASON_1_MECHANICS.chapters.slice(0,6).map(ch=>ch.scenes[0].id),['ep00_blackout','ld_signal','rt_route','tc_launch','fc_warning','fb_tilt']);
  assert.equal(SEASON_1_MECHANICS.chapters[7].id,'ch_07_momentum');
});
test('gravity transfers potential to motion without creating energy over the entire descent',()=>{
  for(const mass of [100,200,300])for(const height of [2,4,6,10,12])for(const t of [0,.1,.3,.5,1,2,10]){
    const f=fallEnergy(mass,height,t);assert.ok(Math.abs(f.potential+f.kinetic-f.total)<1e-9);assert.ok(f.potential>=0);assert.ok(f.distance<=height);
  }
  assert.ok(fallEnergy(200,10).speed>fallEnergy(200,4).speed);
  assert.throws(()=>fallEnergy(NaN,4));assert.throws(()=>fallEnergy(200,-4));
});
test('friction, sound and generator efficiency always balance input; regeneration preserves useful energy',()=>{
  for(const input of [0,20,60,100])for(const eta of [0,.15,.8,.9,.95]){
    const e=transformEnergy(input,eta);assert.ok(Math.abs(e.total-input)<1e-9);assert.ok(e.heat>=0);assert.ok(e.sound>=0);
  }
  assert.equal(transformEnergy(20,0).heat,19.6);assert.equal(transformEnergy(20,.8).useful,16);
  const impact=impactEnergy();assert.equal(impact.momentum,impact.afterMomentum);assert.ok(Math.abs(impact.initial-impact.kinetic-impact.heat-impact.sound)<1e-9);
  assert.throws(()=>transformEnergy(10,1));
});
test('pulley trades force for distance, not energy; power changes time for the same work',()=>{
  const direct=doorWork(600,2,1),pulley=doorWork(300,4,2);
  assert.equal(direct.useful,1.2);assert.equal(pulley.useful,direct.useful);assert.equal(pulley.input,direct.input);
  assert.equal(doorWork(300,2,2).open,false);assert.equal(doorWork(200,6,2).open,false);
  assert.equal(1200/3,400);assert.equal(1200/6,200);
});
test('finite reservoirs and exact drop target have multiple physical solutions',()=>{
  assert.equal(allocation(60,[30,15,5],[30,15,5]).safe,true);assert.equal(allocation(60,[40,20,10],[30,15,5]).safe,false);
  assert.equal(allocation(90,[26,25,30],[26,25,30]).reserve,9);
  for(const [mass,height] of [[200,6],[300,4]])assert.equal(energySolved('drop',{values:{tested:1,mass,height}}),true);
  for(const flow of [.8,.9]){const e=heartFlow(flow,4);assert.equal(e.safe,true);assert.ok(Math.abs(e.total+e.reserve-100)<1e-9);}
  assert.equal(heartFlow(1.2,4).safe,false);assert.equal(heartFlow(.8,100).safe,false);
});
test('all 12 scenes require evidence; forged resolved flags, incomplete wiring and nonfinite values fail',()=>{
  for(const beat of ENERGY_BEATS){assert.equal(energySolved(beat,energyEvidence['ec_'+beat]),true,beat);assert.equal(energySolved(beat,{resolved:true}),false,beat);assert.equal(energySolved(beat,{...energyEvidence['ec_'+beat],values:{...energyEvidence['ec_'+beat].values,extra:Infinity}}),false);}
  assert.equal(energySolved('heart',{...energyEvidence.ec_heart,order:['source>motion','source>motion','generator>electric','electric>city']}),false);
  assert.equal(energySolved('heart',{...energyEvidence.ec_heart,values:{tested:1,flow:.8,elapsed:2,held:4}}),false);
  assert.equal(energySolved('waste',{inspected:'heat sound useful' as any}),false);
  assert.equal(energySolved('fall',{values:{lowHeight:4,highHeight:10,lowSpeed:100,highSpeed:100}}),false);
});
test('Kazakh voices and licensed local audio have exact provenance and no runtime hotlinks',()=>{
  const provenance=JSON.parse(readFileSync('public/story/project-zero/ch06/audio/provenance.json','utf8'));
  for(const a of provenance.assets){for(const key of ['sourceUrl','author','license','licenseUrl','retrievalDate','localFilename'])assert.ok(a[key]);assert.equal(createHash('sha256').update(readFileSync(a.localFilename)).digest('hex'),a.sha256);assert.ok(!a.sourceUrl.includes('_jwt'));}
  for(const beat of ENERGY_BEATS){const a=provenance.assets.find((a:any)=>a.localFilename.endsWith(ENERGY_DIALOGUE[beat].voice+'.mp3'));assert.equal(a?.model,'eleven_v3');assert.equal(a?.languageCode,'kk');}
  const helper=readFileSync('src/utils/energyAudio.ts','utf8');assert.equal(/new (?:window\.)?Audio\(['"]https?:/.test(helper),false);
});
