import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createContext,runInContext } from 'node:vm';
import { mapEvents,mapQuestions,canPractice } from '../src/features/knowledgeMap/data';
import { KNOWLEDGE_MAPS } from '../src/features/knowledgeMap/mapDefinition';
import { ALL_COMBINED_STARTER_QUESTIONS } from '../src/data/questionBank';
import { subjects,questions,events } from './knowledge-map-fixture';
import { twinReason } from '../src/features/knowledgeMap/reasons';

test('presentation fixture derives all six states from actual Twin Engine, without fabricated state props',()=>{
  for(const subject of subjects)assert.deepEqual(subject.topics.map(t=>t.knowledgeState).sort(),['insufficient','learning','proven','review_due','unseen','unstable']);
});
test('presentation translates deterministic reasons without inventing new rules; unknown reasons remain verbatim',()=>{
  for(const topic of subjects[0].topics){assert.notEqual(twinReason(topic.reason,'kk'),topic.reason);assert.notEqual(twinReason(topic.reason,'ru'),topic.reason);}
  assert.equal(twinReason('Future engine reason','kk'),'Future engine reason');
});
test('map definitions cover every canonical topic once, deterministically within bounds; edges stay in a section',()=>{
  for(const map of KNOWLEDGE_MAPS){
    assert.equal(new Set(map.nodes.map(n=>n.id)).size,map.nodes.length);
    for(const n of map.nodes)assert.ok(n.x>100&&n.x<map.width-100&&n.y>100&&n.y<map.height-100);
    for(const[a,b]of map.links)assert.equal(map.nodes.find(n=>n.id===a)?.sectionId,map.nodes.find(n=>n.id===b)?.sectionId);
  }
});
test('topic-name integration preserves IDs/hints, fixes exact canonical names, and never guesses mismatches',()=>{
  const e={...events[0],topicId:questions.find(q=>q.id===events[0].questionId)!.topicName,hintUsed:true};
  const [adapted]=mapEvents([e],questions);
  assert.equal(adapted.topicId,questions.find(q=>q.id===e.questionId)!.topicId);assert.equal(adapted.hintUsed,true);
  assert.equal(adapted.id,e.id);assert.equal(mapEvents([{...e,topicId:'Unknown'}],questions)[0].topicId,'Unknown');
});
test('authoritative archive/private overrides cannot resurrect starter metadata; missing difficulty is never defaulted',()=>{
  const starter=ALL_COMBINED_STARTER_QUESTIONS.find(q=>q.status==='published')!;
  const archived=mapQuestions([{...starter,status:'archived'}]);assert.equal(archived.some(q=>q.id===starter.id),false);
  assert.equal(mapQuestions([{...starter,visibility:'private'}]).some(q=>q.id===starter.id),false);
  assert.equal(mapQuestions([{...starter,difficulty:undefined}]).some(q=>q.id===starter.id),false);
  assert.equal(canPractice({...questions[0],options:[]}),false);assert.equal(canPractice(questions[0]),true);
});
async function transport(){
  const bundle=await build({entryPoints:['src/features/knowledgeMap/service.ts'],bundle:true,write:false,format:'cjs',platform:'node',plugins:[{name:'map-transport',setup(b){
    b.onResolve({filter:/firebase\/firestore$/},()=>({path:'sdk',namespace:'test'}));
    b.onResolve({filter:/lib\/firebase$/},()=>({path:'auth',namespace:'test'}));
    b.onLoad({filter:/.*/,namespace:'test'},args=>({contents:args.path==='auth'?`export const auth={currentUser:{uid:'student'}},db={};globalThis.auth=auth;`:`export const collection=(_,...p)=>({path:p.join('/')});export const where=(...a)=>a;export const limit=n=>n;export const query=(ref,...filters)=>({...ref,filters});export const onSnapshot=(ref,options,next,error)=>{globalThis.reads.push(ref);globalThis.feeds[ref.path]={next,error};return()=>globalThis.closed++;};`}));
  }}]});
  const sandbox:any=createContext({module:{exports:{}},reads:[],feeds:{},closed:0,console});runInContext(bundle.outputFiles[0].text,sandbox);return{sandbox,watch:sandbox.module.exports.watchKnowledgeMap};
}
const snap=(values:any[],fromCache=false,hasPendingWrites=false)=>({docs:values.map(v=>({id:v.id,data:()=>v,metadata:{hasPendingWrites:false}})),size:values.length,empty:!values.length,metadata:{fromCache,hasPendingWrites}});
test('live map queries own UID only; waits for metadata, preserves partial flags, and ignores stale account/disposed callbacks',async()=>{
  const{sandbox,watch}=await transport();const published:any[]=[];
  const stop=watch('student',(data:any)=>published.push(data),(error:Error)=>{throw error;});
  assert.equal(sandbox.reads[0].path,'learningEvents');assert.equal(JSON.stringify(sandbox.reads[0].filters),JSON.stringify([['userId','==','student'],2000]));
  sandbox.feeds.learningEvents.next(snap([events[0]],true));assert.equal(published.length,0);
  sandbox.feeds.questionBank.next(snap([],true));assert.equal(published.length,0);
  sandbox.feeds.questionBank.next(snap([]));assert.equal(published.length,1);assert.equal(published[0].partial,true);
  sandbox.feeds.learningEvents.next(snap([events[0]]));assert.equal(published.at(-1).partial,false);
  sandbox.auth.currentUser={uid:'other'};sandbox.feeds.learningEvents.next(snap(events));assert.equal(published.length,2);
  stop();sandbox.auth.currentUser={uid:'student'};sandbox.feeds.learningEvents.next(snap(events));assert.equal(published.length,2);assert.equal(sandbox.closed,2);
  const before=sandbox.reads.length;sandbox.auth.currentUser=null;watch('student',()=>{},()=>{});assert.equal(sandbox.reads.length,before);
});
test('a permission error cannot publish fake empty states or recover through another feed callback',async()=>{
  const{sandbox,watch}=await transport();const results:any[]=[],errors:string[]=[];
  watch('student',(data:any)=>results.push(data),(error:Error)=>errors.push(error.message));
  sandbox.feeds.learningEvents.error(new Error('permission-denied'));sandbox.feeds.questionBank.next(snap([]));
  assert.deepEqual(errors,['permission-denied']);assert.equal(results.length,0);
});
