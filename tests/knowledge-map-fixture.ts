import type { LearningEvent } from '../src/types/learningEvent';
import type { CanonicalQuestion } from '../src/types/canonicalQuestion';
import type { TopicDefinition } from '../src/data/questionBank/topicStructure';
import { deriveSquadTwin } from '../src/features/squadTwin';
import { defineKnowledgeMaps } from '../src/features/knowledgeMap/mapDefinition';

export const asOf='2026-10-16T12:00:00Z';
export const questions:CanonicalQuestion[]=[],events:LearningEvent[]=[],topics:TopicDefinition[]=[];
for (const subjectId of ['history','math_literacy'] as const) {
  for (const scenario of ['unseen','insufficient','learning','unstable','proven','review_due']) {
    const id=subjectId+'_'+scenario;
    topics.push({id,subjectId,sectionId:scenario==='unseen'||scenario==='insufficient'||scenario==='learning'?'basics':'evidence',sectionName:scenario==='unseen'||scenario==='insufficient'||scenario==='learning'?'Foundations':'Evidence',name:scenario,targetCount:5});
    const qs:CanonicalQuestion[]=Array.from({length:5},(_,i)=>({id:id+'_q'+i,subjectId,topicId:id,topicName:scenario,sectionId:'basics',questionText:scenario+' question '+i,options:[{id:'A',text:'Answer A'},{id:'B',text:'Answer B'}],correctAnswer:'A',explanation:'Real fixture explanation',difficulty:i<2?'easy':i<4?'medium':'hard',status:'published',visibility:'public',sourceType:'manual',createdAt:asOf,usageCount:0}));
    questions.push(...qs);
    const make=(i:number,correct:boolean,day:number,second=i):LearningEvent=>({id:id+'_e'+day+'_'+second,userId:'student',questionId:qs[i].id,subjectId,topicId:id,eventType:'question_answer',source:subjectId,correct,createdAt:`2026-10-${String(day).padStart(2,'0')}T00:00:${String(second).padStart(2,'0')}Z`});
    if(scenario==='unseen')continue;
    if(scenario==='insufficient'){events.push(make(0,false,14));continue;}
    const day=scenario==='review_due'?8:14;
    events.push(...qs.map((_,i)=>make(i,true,day)));
    if(scenario==='proven'||scenario==='review_due')events.push(make(0,true,day+2));
    if(scenario==='unstable')events.push(make(0,false,15,0),make(0,false,15,1),make(1,false,15,2),make(2,false,15,3),make(0,false,15,4));
  }
}
export const definitions=defineKnowledgeMaps(topics);
export const subjects=deriveSquadTwin({userId:'student',asOf,events,questions,topics:topics.map(t=>({subjectId:t.subjectId,topicId:t.id}))});
