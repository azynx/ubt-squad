import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {collide,brake,brakeAt,deflect,intercept,momentumArchive,momentumSolved,MOMENTUM_BEATS} from '../src/utils/momentum';
import {SEASON_1_MECHANICS} from '../src/data/story/physicsProjectZero/season1Mechanics';
import type {StorySceneState,UserStoryProgress} from '../src/types/story';
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('approaching collisions conserve signed momentum; restitution controls energy, not disappearance',()=>{
 for(const m1 of [50,200,600])for(const m2 of [100,400,800])for(const v1 of [2,6,12])for(const v2 of [-5,0])for(const e of [0,.5,1]){
  const r=collide(m1,v1,m2,v2,e);near(r.momentum,r.afterMomentum);near(r.b-r.a,e*(v1-v2));assert.ok(r.heat>=0);near(r.initialEnergy,r.finalEnergy+r.heat);if(e===1)near(r.heat,0);if(e===0)near(r.a,r.b);
 }
 const r=collide(200,6,400,0,1);near(r.a,-2);near(r.b,4);
 for(const args of [[0,6,200,0,1],[200,0,200,6,1],[200,6,200,0,2],[200,NaN,200,0,1]])assert.throws(()=>collide(...args as [number,number,number,number,number]));
});
test('CH06 coupled pair continues into CH07 without retconning its mass or velocity',()=>{const r=collide(600,2,200,0,1);near(r.a,1);near(r.b,3);near(r.momentum,1200);});
test('braking time reduces peak force; triangular cushions distinguish peak from average and integrate distance',()=>{
 const fast=brake(200,6,.5),slow=brake(200,6,3);near(fast.impulse,slow.impulse);assert.ok(slow.peak<fast.peak);
 const b=brake(400,8,8,true);near(b.peak,800);near(b.average,400);near(b.distance,32);near(brakeAt(400,8,8,8,true).speed,0);near(brakeAt(400,8,8,8,true).distance,32);
 let x=0,last=8;for(let t=.001;t<=8;t+=.001){const now=brakeAt(400,8,8,t,true);assert.ok(now.speed<=last+1e-8&&now.speed>=0);x+=now.speed*.001;last=now.speed;}assert.ok(Math.abs(x-32)<.01);
 assert.throws(()=>brake(400,8,0));assert.throws(()=>brakeAt(400,8,8,NaN));
});
test('rail deflection includes Earth recoil; cargo alone is not a closed system',()=>{const r=deflect(400,8,1);near(r.before.x,r.after.x+r.earth.x);near(r.before.y,r.after.y+r.earth.y);assert.deepEqual(r.after,{x:0,y:3200});});
test('final intercept jointly constrains timing, distance, force, velocity, mass and energy',()=>{const r=intercept(1,0,400);assert.equal(r.safe,true);near(r.distance,8);near(r.speed,4);near(r.energy,3200);assert.equal(intercept(3,0,600).safe,false);assert.equal(intercept(1,1,400).safe,false);assert.equal(intercept(1,0,200).safe,false);});
export const MOMENTUM_EVIDENCE:Record<typeof MOMENTUM_BEATS[number],StorySceneState>={
 aftershock:{values:{tested:1,afterA:1,afterB:3},inspected:['before','after']},mass:{values:{tested:1,mass:400,speed:6,lightSeen:1,heavySeen:1}},transfer:{values:{tested:1,targetMass:200,timing:2,afterA:0,afterB:8}},billiards:{values:{tested:1,route:1,timing:2,chainSeen:1},inspected:['earth']},stick:{values:{tested:1,targetMass:400,afterA:2,lightSeen:1,heavySeen:1},inspected:['heat']},rebound:{values:{tested:1,elastic:1,coupledSeen:1,elasticSeen:1,afterA:-2,afterB:4}},shuttle:{values:{tested:1,route:1,timing:2,brakeSeen:1},inspected:['earth']},impulse:{values:{tested:1,time:3,peak:400,shortSeen:1}},cushion:{values:{tested:1,time:8,sections:8},inspected:['heat']},storm:{values:{tested:1,redirected:3},order:['fast','reverse','heavy']},intercept:{values:{tested:1,targetMass:400,acceleration:1,timing:0}},trial:{values:{tested:1,mass:300,speed:2},inspected:['clean-record']}
};
test('server completion validates physics evidence rather than resolved flags',()=>{
 for(const beat of MOMENTUM_BEATS){assert.equal(momentumSolved(beat,MOMENTUM_EVIDENCE[beat]),true,beat);assert.equal(momentumSolved(beat,{resolved:true}),false,beat);assert.equal(momentumSolved(beat,{...MOMENTUM_EVIDENCE[beat],values:{...MOMENTUM_EVIDENCE[beat].values,tested:0}}),false,beat);assert.equal(momentumSolved(beat,{...MOMENTUM_EVIDENCE[beat],values:{...MOMENTUM_EVIDENCE[beat].values,forged:Infinity}}),false,beat);}
 assert.equal(momentumSolved('cushion',{values:{tested:1,time:8,sections:7},inspected:['heat']}),false);
 assert.equal(momentumSolved('storm',{values:{tested:1,redirected:3},order:['heavy','fast','reverse']}),false);
});
test('Ghost uses real saved retries, deterministically; a clean record never invents mistakes',()=>{
 assert.deepEqual(momentumArchive({}),[]);
 const history:UserStoryProgress['chapterStates']={ch_03_acceleration:{status:'completed',sceneStates:{chase:{mistakes:2},clean:{mistakes:0}}},ch_06_energy:{status:'completed',sceneStates:{ec_drop:{mistakes:3}}},english_ep00:{status:'completed',sceneStates:{foreign:{mistakes:99}}}};
 assert.deepEqual(momentumArchive(history).map(r=>r.id),['ch_06_energy/ec_drop','ch_03_acceleration/chase']);
 assert.equal(momentumSolved('trial',MOMENTUM_EVIDENCE.trial,history),false);
 assert.equal(momentumSolved('trial',{...MOMENTUM_EVIDENCE.trial,inspected:momentumArchive(history).map(r=>r.id)},history),true);
});
test('new CH07 has twelve interactive beats, three checkpoints, 100 XP and reserved CH08; all assets local with provenance',()=>{
 const chapters=SEASON_1_MECHANICS.chapters,ch=chapters[7];assert.equal(ch.id,'ch_07_momentum');assert.equal(ch.xpReward,100);assert.deepEqual(ch.scenes.map(s=>s.momentum),MOMENTUM_BEATS);assert.equal(ch.scenes.filter(s=>s.isCheckpoint).length,3);assert.equal(ch.scenes.some(s=>s.question||s.proof),false);assert.equal(chapters[8].id,'ch_08_ghost_trial');assert.equal(chapters[8].isPlayable,false);
 const manifest=JSON.parse(readFileSync('public/story/project-zero/ch07/audio/provenance.json','utf8'));assert.equal(manifest.assets.filter((a:any)=>a.model==='eleven_v3').length,12);for(const a of manifest.assets){for(const key of ['sourceUrl','author','license','licenseUrl','retrievalDate','localFilename','sha256'])assert.ok(a[key],key);assert.ok(readFileSync(a.localFilename).length>1000);}
});
