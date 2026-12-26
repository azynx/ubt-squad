import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {addDays,allEvents,dateKey,daysUntil,decodePlanner,effectiveGoal,emptyPlanner,freeSlot,minuteLimit,proposalIssues,questStates,recommendation,saveEvent,weekDates} from '../src/features/planner/domain';
import {loadPlanner,persistPlanner,plannerKey} from '../src/features/planner/storage';
import {profilePlannerAdapter,scopedInputs} from '../src/features/planner/adapters';
import {plannerCopy} from '../src/features/planner/copy';
import type {PlannerEvent,PlannerInputs} from '../src/features/planner/types';
const date='2026-10-07',subject={id:'chemistry',name:'Химия'};
const input:PlannerInputs={ownerId:'alice',selectedSubjects:[subject]};
const event=(overrides:Partial<PlannerEvent>={}):PlannerEvent=>({id:'study',title:'Химия',date,startMinute:600,duration:20,category:'study',blocksStudy:false,subject,topic:'Моль',source:'user',...overrides});
test('35-minute availability is a hard aggregate limit; boundary slots remain legal',()=>{
  const state=saveEvent({...emptyPlanner(),availability:[{date,minutes:35}]},event());
  assert.deepEqual(proposalIssues(event({id:'second',startMinute:620,duration:15}),state,input),[]);
  assert.deepEqual(proposalIssues(event({id:'second',startMinute:620,duration:16}),state,input),['budget']);
  assert.equal(minuteLimit(state,{...input,availability:[{date,minutes:90}]},date),35);
  assert.deepEqual(proposalIssues(event({duration:36}),state,input),['budget']);
});
test('unavailable time, existing study and adding a blocking event are respected',()=>{
  const state=saveEvent(emptyPlanner(),event({id:'school',category:'school',startMinute:540,duration:120,blocksStudy:true}));
  assert.deepEqual(proposalIssues(event(),state,input),['unavailable']);
  assert.deepEqual(proposalIssues(event({startMinute:660}),state,input),[]);
  const studying=saveEvent(emptyPlanner(),event());
  assert.deepEqual(proposalIssues(event({id:'other',startMinute:610}),studying,input),['overlap']);
  assert.deepEqual(proposalIssues(event({id:'busy',category:'unavailable',blocksStudy:true}),studying,input),['overlap']);
  assert.equal(freeSlot(event(),state,input),480);
});
test('move/resize proposals do not mutate state or imported engine tasks',()=>{
  const external=event({id:'engine-1',source:'system'}),engine={...input,dailyPlan:{date,tasks:[external]}};
  const state=emptyPlanner(),snapshot=JSON.stringify(engine);
  assert.deepEqual(proposalIssues({...external,duration:25},state,engine),[]);
  assert.equal(state.events.length,0);assert.equal(JSON.stringify(engine),snapshot);
  const override=saveEvent(state,{...external,startMinute:720});
  assert.equal(allEvents(override,engine).length,1);assert.equal(allEvents(override,engine)[0].startMinute,720);
  assert.equal(allEvents({...state,hiddenTaskIds:['engine-1']},engine).length,0);
});
test('civil dates are timezone-independent across month, leap-day and DST boundaries',()=>{
  assert.equal(daysUntil('2026-11-01','2026-10-31'),1);
  assert.equal(addDays('2024-02-28',1),'2024-02-29');assert.equal(addDays('2024-02-29',1),'2024-03-01');
  assert.deepEqual(weekDates('2026-10-11'),['2026-10-05','2026-10-06','2026-10-07','2026-10-08','2026-10-09','2026-10-10','2026-10-11']);
});
test('local persistence round-trips tasks, goal, placements, completions and timer records by account',()=>{
  const map=new Map<string,string>(),storage={getItem:(key:string)=>map.get(key)??null,setItem:(key:string,value:string)=>{map.set(key,value);}};
  const state={...saveEvent(emptyPlanner(),event({completedAt:'2026-10-07T08:00:00Z'})),goal:{targetScore:125,examDate:'2027-06-01',personal:'Алға'},goalConfigured:true,
    focus:[{id:'focus1',taskId:'study',date,seconds:120}],availability:[{date,minutes:35}]};
  assert.ok(persistPlanner(storage,'alice',state));assert.deepEqual(loadPlanner(storage,'alice').state,state);
  assert.equal(loadPlanner(storage,'bob').state.events.length,0);assert.notEqual(plannerKey('alice'),plannerKey('bob'));
  assert.equal(map.size,1);
});
test('corrupt and unavailable storage are reported without replacing original data',()=>{
  const storage={getItem:()=>'{bad',setItem:()=>{throw Error('should not write');}};
  assert.equal(loadPlanner(storage,'alice').status,'corrupt');assert.equal(storage.getItem(),'{bad');
  assert.equal(loadPlanner({getItem:()=>{throw Error('blocked');},setItem:()=>{}},'alice').status,'unavailable');
  assert.equal(persistPlanner({getItem:()=>null,setItem:()=>{throw Error('quota');}},'alice',emptyPlanner()),false);
  assert.equal(decodePlanner(JSON.stringify({...emptyPlanner(),events:[event({duration:-5})]})),null);
  assert.equal(decodePlanner(JSON.stringify({...emptyPlanner(),goal:{examDate:'2026-02-30'}})),null);
});
test('recommendations require actual recent evidence AND a known remaining capacity',()=>{
  const state={...emptyPlanner(),availability:[{date,minutes:10}]};
  assert.equal(recommendation(state,input,date).insight,undefined);
  const withEvidence={...input,learningInsights:{evidence:[],topics:[{subject,topic:'Моль',correct:6,answered:10,observedAt:'2026-10-07T08:00:00Z',evidenceIds:['event-1','event-2']}]}};
  const now=Date.parse('2026-10-07T09:00:00Z');
  assert.equal(recommendation(state,withEvidence,date,now).duration,10);
  assert.equal(recommendation(emptyPlanner(),withEvidence,date,now).insight,undefined);
  withEvidence.learningInsights.topics[0].evidenceIds=[];assert.equal(recommendation(state,withEvidence,date,now).insight,undefined);
});
test('performance milestones cannot be unlocked by completed tasks, XP or partial mock scores',()=>{
  const state=saveEvent(emptyPlanner(),event({completedAt:'2026-10-07T08:00:00Z'}));
  assert.equal(questStates(state,input,date).score100,false);assert.equal(questStates(state,input,date).hours50,false);
  const partial={...input,learningInsights:{topics:[],evidence:[{id:'part',kind:'mock_unt' as const,completedAt:'2026-10-06',score:120,maxScore:140,fullExam:false}]}};
  assert.equal(questStates(state,partial,date).score120,false);
  const full={...partial,learningInsights:{topics:[],evidence:[{...partial.learningInsights.evidence[0],fullExam:true}]}};
  assert.equal(questStates(state,full,date).score120,true);
  assert.equal(questStates({...state,focus:[{id:'actual',taskId:'study',date,seconds:50*3600}]},input,date).hours50,true);
});
test('future adapter is account scoped and production adapter does not invent plans or subject assumptions',async()=>{
  const real=await profilePlannerAdapter(['Физика','Химия']).read('alice');
  assert.equal(real.selectedSubjects.length,2);assert.equal(real.dailyPlan,undefined);assert.equal(real.learningInsights,undefined);
  assert.throws(()=>scopedInputs('bob',real));
  assert.equal(effectiveGoal({...emptyPlanner(),goalConfigured:true}, {...input,goal:{targetScore:120}}).targetScore,undefined);
});
test('Kazakh/Russian copy keys match and all labels use one layout',()=>{
  assert.deepEqual(Object.keys(plannerCopy.kk).sort(),Object.keys(plannerCopy.ru).sort());
  assert.deepEqual(Object.keys(plannerCopy.kk.categories),Object.keys(plannerCopy.ru.categories));
  const adapter=readFileSync('src/features/planner/adapters.ts','utf8');
  assert.equal(/firebase|learningEventService|mockUntService/.test(adapter),false);
});
