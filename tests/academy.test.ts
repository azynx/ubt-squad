import {courses} from '../src/features/academy/journeys';
import {existsSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { route } from '../src/features/academy/reading';
import { restore, correct, score, recommendation, weakest } from '../src/features/academy/progress';

test('Each Reading Express station has usable bilingual exercises and evidence',()=>{
  assert.equal(route.length,7);
  assert.equal(route.flatMap(l=>l.tasks).length,30);
  for(const lesson of route){
    for(const item of [lesson.skill,lesson.tip,lesson.walkthrough]) assert.ok(item.every(Boolean));
    for(const task of lesson.tasks){
      assert.ok(task.why.every(Boolean));
      assert.equal(task.options.length,new Set(task.options).size);
      assert.equal(task.key.length,task.kind==='order'?task.options.length:1);
      assert.equal(task.key.length,new Set(task.key).size);
      for(const id of task.key) assert.ok(task.options[id]);
      if(task.proof)assert.ok(lesson.passage.includes(task.proof),task.proof);
      if(task.kind==='evidence')assert.equal(task.options.join(' '), lesson.passage);
      assert.ok(correct(task,task.key));
      assert.ok(!correct(task,[]));
    }
  }
});

test('Restore ignores bad data, keeps attempts separate and prioritises work in progress',()=>{
  assert.deepEqual(restore('broken'),restore(null));
  assert.deepEqual(restore('[{"answers":[[88]],"done":true}]'),restore(null));
  const runs=restore(null);
  runs[2]={...runs[2],answers:[[1]],started:true,checked:true};
  assert.equal(recommendation(runs),2);
  assert.deepEqual(restore(JSON.stringify(runs)),runs);
  runs[2]={...runs[2],answers:route[2].tasks.map(q=>q.key),done:true,checked:false,best:4};
  assert.equal(score(2,runs[2]),4);
  assert.equal(recommendation(runs),0);
  assert.deepEqual(restore(JSON.stringify(runs)),runs);
});

test('Review compares percentages across different lesson sizes',()=>{
  const runs=restore(null);
  assert.equal(weakest(runs),null);
  runs[1].best=3;
  runs[6].best=4;
  assert.equal(weakest(runs),6);
  runs[6].best=6;
  assert.equal(weakest(runs),1);
});

test('Both courses can be scored and restored separately',()=>{
  for(const world of ['ielts','sat'] as const){
    const lessons=courses(world);

    const runs=restore(null,lessons);
    assert.equal(runs.length,lessons.length);
    assert.equal(lessons.flatMap(l=>l.tasks).length,world==='ielts'?30:13);
    lessons.forEach((l,i)=>{
      assert.ok(existsSync('public/academy/audio/'+world+'-'+i+'.mp3'));

      for(const q of l.tasks)for(const k of q.key) assert.ok(q.options[k]);
      runs[i]={answers:l.tasks.map(q=>q.key),started:true,done:true,checked:false,best:l.tasks.length};
      assert.equal(score(i,runs[i],lessons),l.tasks.length);
    });
    assert.deepEqual(restore(JSON.stringify(runs),lessons),runs);
    assert.equal(weakest(runs,lessons),null);
  }
});
