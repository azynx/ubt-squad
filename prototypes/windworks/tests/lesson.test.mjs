import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LESSON,judgeRope,rigPoints,cameraPose,clamp,MATH_LINK} from '../lesson.mjs';
test('physical rig is a perpendicular 6/8/10 triangle at its declared scale',()=>{
 const [a,b,c]=rigPoints(1);const u=b.map((n,i)=>n-a[i]),v=c.map((n,i)=>n-a[i]);
 assert.equal(u.reduce((n,x,i)=>n+x*v[i],0),0);assert.equal(Math.hypot(...u),8);assert.equal(Math.hypot(...v),6);assert.equal(Math.hypot(...b.map((n,i)=>n-c[i])),10);
});
test('one exact answer; plausible cathetus-sum and too-short mistakes fail',()=>{
 assert.deepEqual(LESSON.choices.map(n=>judgeRope(n).correct),[false,true,false]);assert.equal(judgeRope(14).reason,'long');assert.equal(judgeRope(9).reason,'short');
 for(const value of [null,'10',NaN,Infinity,0,11,undefined])assert.deepEqual(judgeRope(value),{correct:false,reason:'invalid'});
});
test('camera is deterministic, finite and genuinely moves with bounded native scroll',()=>{
 assert.notDeepEqual(cameraPose(0),cameraPose(1));assert.deepEqual(cameraPose(-1),cameraPose(0));assert.deepEqual(cameraPose(2),cameraPose(1));
 for(let i=0;i<=20;i++)for(const mobile of [false,true])assert.ok(cameraPose(i/20,mobile).position.every(Number.isFinite));
 assert.equal(clamp(-10),0);assert.equal(clamp(5),1);
});
test('course handoff preserves existing route and canonical skill ID; demo grants nothing',()=>{
 assert.equal(new URL(MATH_LINK).pathname,'/learn/math');
 const definitions=JSON.parse(readFileSync(new URL('../../../src/curriculum/mathSkillDefinitions.json',import.meta.url),'utf8'));
 const skill=definitions.find(s=>s.id==='pythagorean_theorem');assert.equal(skill.topic,'15');assert.equal(LESSON.skillId,'math@2026/skill/'+skill.id);
 const source=readFileSync(new URL('../main.js',import.meta.url),'utf8');assert.doesNotMatch(source,/from\s+['"].*(?:firebase|AppContext)|\b(?:setDoc|addDoc|writeBatch|fetch|localStorage)\s*\(/);
});
