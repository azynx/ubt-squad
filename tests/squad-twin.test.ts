import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deriveSquadTwin, TWIN_POLICY, type TwinInput, type TwinQuestion } from '../src/features/squadTwin';
import type { LearningEvent } from '../src/types/learningEvent';
import { ALL_COMBINED_STARTER_QUESTIONS } from '../src/data/questionBank';
import { ALL_HISTORY_TOPICS, ALL_MATH_TOPICS } from '../src/data/questionBank/topicStructure';

const start = Date.parse('2026-10-08T00:00:00Z');
const at = (days = 0, seconds = 0) => new Date(start + days * 86400000 + seconds * 1000).toISOString();
const questions: TwinQuestion[] = ['easy','easy','medium','medium','hard'].map((difficulty, i) => ({
  id: 'q'+i, subjectId:'history', topicId:'stone_age', questionText:'Distinct canonical item '+i,
  difficulty: difficulty as TwinQuestion['difficulty'], status:'published',
}));
function answer(i: number, correct = true, days = 0, seconds = i): LearningEvent {
  return { id:`e${i}-${days}-${seconds}`, userId:'student', questionId:'q'+i, subjectId:'history',
    topicId:'stone_age', eventType:'question_answer', source:'history', correct, createdAt:at(days,seconds) };
}
const base = () => questions.map((_, i) => answer(i));
function run(events: LearningEvent[], overrides: Partial<TwinInput> = {}) {
  return deriveSquadTwin({userId:'student', asOf:at(2), events, questions, ...overrides});
}
const topic = (events: LearningEvent[], overrides: Partial<TwinInput> = {}) => run(events, overrides)[0].topics[0];
const proven = () => [...base(),answer(0,true,2)];

test('zero attempts yields unseen, null accuracy, no proofs or invented timestamps', () => {
  const result = topic([]);
  assert.equal(result.knowledgeState,'unseen');
  assert.equal(run([])[0].knowledgeState,'unseen');
  assert.equal(result.attempts,0); assert.equal(result.accuracy,null);
  assert.equal(result.lastAttemptAt,null); assert.equal(result.evidenceStrength,'no_data');
  for (const proof of Object.values(result.proofs)) assert.equal(proof.state,'insufficient');
});
test('one wrong answer explicitly stays insufficient with real answer accuracy', () => {
  const result = topic([answer(0,false)]);
  assert.equal(result.knowledgeState,'insufficient'); assert.equal(result.accuracy,0);
  assert.equal(result.uniqueQuestions,1); assert.equal(result.correctCount,0);
  assert.match(result.reason,/5 distinct/);
});
test('many repeats, including delayed hard repeats, cannot prove a topic or strengthen diverse evidence', () => {
  const result = topic(Array.from({length:30},(_,i)=>answer(4,true,0,i)));
  assert.equal(result.attempts,30); assert.equal(result.uniqueQuestions,1);
  assert.equal(result.accuracy,100); assert.equal(result.evidenceStrength,'insufficient');
  assert.equal(result.knowledgeState,'insufficient'); assert.equal(result.proofs.recall.state,'insufficient');
  assert.equal(result.proofs.understand.state,'insufficient');
});
test('five unique correct answers support understand/transfer/challenge, but are learning without recall', () => {
  const result = topic(base());
  assert.equal(result.uniqueQuestions,5); assert.equal(result.evidenceStrength,'preliminary');
  assert.equal(result.knowledgeState,'learning');
  assert.equal(result.proofs.understand.state,'supported');
  assert.equal(result.proofs.transfer.state,'supported');
  assert.equal(result.proofs.challenge.state,'supported');
  assert.equal(result.proofs.recall.state,'insufficient');
});
test('recurring errors on a diverse recent window produce unstable, never proven', () => {
  const events = [...base(), answer(0,false,1,0),answer(0,false,1,1),answer(1,false,1,2),answer(2,false,1,3),answer(0,false,1,4)];
  const result = topic(events);
  assert.equal(result.recurringMistakes,2); assert.equal(result.knowledgeState,'unstable');
  assert.equal(result.proofs.understand.state,'insufficient');
});
test('delayed success after a quiet 24-hour topic gap establishes recall and completes proof', () => {
  const result = topic(proven());
  assert.equal(result.proofs.recall.state,'supported'); assert.equal(result.knowledgeState,'proven');
  assert.deepEqual(result.proofs.recall.eventIds,[answer(0,true,2).id]);
  assert.equal(result.lastAttemptAt,at(2)); assert.equal(result.reviewDueAt,at(7,1));
  assert.equal(run(proven())[0].knowledgeState,'proven');
});
test('recall rejects short gaps, continuous topic exposure, failed or hinted delayed answers', () => {
  for (const events of [
    [...base(),answer(0,true,0,86399)],
    [...base(),answer(1,true,2,0),answer(0,true,2,60)],
    [...base(),answer(0,false,2)],
    [...base(),{...answer(0,true,2),hintUsed:true}],
  ]) {
    const result = topic(events);
    // The first answer after a true gap can support recall, but the second cannot.
    if (events.length === 7) assert.deepEqual(result.proofs.recall.eventIds,[answer(1,true,2,0).id]);
    else assert.equal(result.proofs.recall.state,'insufficient');
  }
  const exactly = topic([...base(),answer(0,true,0,86404)]);
  assert.equal(exactly.proofs.recall.state,'supported');
});
test('canonical hard success is required; source labels and hints never substitute', () => {
  const noHard = questions.map(q=>({...q,difficulty:'medium' as const}));
  const result = topic(proven(),{questions:noHard});
  assert.equal(result.proofs.challenge.state,'unsupported'); assert.equal(result.knowledgeState,'learning');
  const hinted = base().map(e=>e.questionId === 'q4'?{...e,hintUsed:true}:e);
  assert.equal(topic([...hinted,answer(0,true,2)]).proofs.challenge.state,'insufficient');
  assert.equal(topic([...proven(),answer(4,false,2,20)],{asOf:at(3)}).knowledgeState,'learning');
});
test('proven ages into review_due at the boundary; one fresh easy repeat cannot renew all proofs', () => {
  assert.equal(topic(proven(),{asOf:at(7,0)}).knowledgeState,'proven');
  assert.equal(topic(proven(),{asOf:at(7,1)}).knowledgeState,'review_due');
  assert.equal(topic([...proven(),answer(0,true,8)],{asOf:at(8)}).knowledgeState,'review_due');
  const renewed = [...proven(),...questions.map((_,i)=>answer(i,true,8,i)),answer(0,true,10)];
  assert.equal(topic(renewed,{asOf:at(10)}).knowledgeState,'proven');
});
test('unsupported subjects/topics and unpublished metadata never invent mastery', () => {
  const events = proven().map(e=>({...e,subjectId:'biology',topicId:'cells'}));
  const result = run(events,{questions:[],topics:[{subjectId:'biology',topicId:'cells'}]})[0].topics[0];
  assert.equal(result.support,'unsupported'); assert.equal(result.knowledgeState,'insufficient');
  assert.equal(result.accuracy,null); assert.equal(result.attempts,0);
  assert.equal(topic(proven(),{questions:questions.map(q=>({...q,status:'needs_review'}))}).support,'unsupported');
});
test('same question text under different IDs cannot manufacture diverse proofs', () => {
  const clones = questions.map(q=>({...q,questionText:'Same text!'}));
  const result = topic(proven(),{questions:clones});
  assert.equal(result.uniqueQuestions,1); assert.equal(result.support,'unsupported');
  assert.equal(result.knowledgeState,'insufficient');
});
test('foreign accounts, engagement clicks, future/malformed time and mismatched metadata are excluded', () => {
  const invalid = [
    {...answer(0),userId:'other'}, {...answer(0),eventType:'mistake_review' as const},
    {...answer(0),createdAt:at(3)}, {...answer(0),createdAt:'2026-10-08T10:00:00'},
    {...answer(0),createdAt:'invalid'}, {...answer(0),topicId:'wrong-topic'},
    {...answer(0),subjectId:'math_literacy'}, {...answer(0),questionId:'missing'},
  ].map((e,i)=>({...e,id:'invalid'+i}));
  const result = run([...proven(),...invalid]);
  assert.equal(result.find(s=>s.subjectId==='history')!.topics.find(t=>t.topicId==='stone_age')!.attempts,6);
  assert.throws(()=>run([],{asOf:'invalid'}),/explicit asOf/);
  assert.throws(()=>run([],{asOf:'2026-10-08T10:00:00'}),/explicit asOf/);
});
test('duplicate IDs/exam answers dedupe, conflicting IDs reject, and shuffled input is deterministic', () => {
  const events = proven();
  const input = {userId:'student',asOf:at(2),events:[...events,...events],questions};
  const result = deriveSquadTwin(input);
  assert.equal(result[0].attempts,6);
  assert.deepEqual(deriveSquadTwin({...input,events:[...input.events].reverse(),questions:[...questions].reverse()}),result);
  assert.equal(topic([...events,{...events[0],correct:false}]).attempts,5);
  const exam = [{...answer(0),metadata:{examAttemptId:'exam1'}},{...answer(0),id:'alias',metadata:{examAttemptId:'exam1'}}];
  assert.equal(topic(exam).attempts,1);
  const ambiguous = [...questions,{...questions[0],difficulty:'hard' as const}];
  assert.equal(topic(events,{questions:ambiguous}).support,'unsupported');
});
test('subject proof cannot hide unseen/unsupported topics; subject rollup respects catalog scope', () => {
  const extra = questions.map(q=>({...q,id:'extra'+q.id,topicId:'extra',questionText:q.questionText+' extra'}));
  const result = run(proven(),{questions:[...questions,...extra]})[0];
  assert.equal(result.knowledgeState,'learning');
  assert.equal(result.topics.find(t=>t.topicId==='extra')!.knowledgeState,'unseen');
});
test('existing history/math canonical banks validate generic subject-topic behavior without fallback metadata', () => {
  const catalog = ALL_COMBINED_STARTER_QUESTIONS.filter(q=>q.status==='published');
  const topics = [...ALL_HISTORY_TOPICS,...ALL_MATH_TOPICS].map(t=>({subjectId:t.subjectId,topicId:t.id}));
  const result = deriveSquadTwin({userId:'student',asOf:at(2),events:[],questions:catalog,topics});
  assert.deepEqual(result.map(s=>s.subjectId),['history','math_literacy']);
  for (const subject of result) {
    const qs = catalog.filter(q=>q.subjectId===subject.subjectId);
    const supported = subject.topics.find(t=>t.support==='supported');
    assert.ok(supported,subject.subjectId);
    const diverse = [...new Map(qs.filter(q=>q.topicId===supported.topicId).map(q=>[q.questionText,q])).values()].slice(0,5);
    const events: LearningEvent[] = diverse.map((q,i)=>({...answer(i),questionId:q.id,subjectId:q.subjectId,topicId:q.topicId,source:q.subjectId as 'history'|'math_literacy'}));
    if (subject.subjectId==='math_literacy') events[0].subjectId='math'; // actual legacy practice alias
    const derived = deriveSquadTwin({userId:'student',asOf:at(2),events,questions:catalog,topics});
    const state = derived.find(s=>s.subjectId===subject.subjectId)!.topics.find(t=>t.topicId===supported.topicId)!;
    assert.equal(state.attempts,5); assert.equal(state.knowledgeState,'learning');
    assert.equal(state.proofs.recall.state,'insufficient');
  }
});
test('engine does not mutate frozen inputs and policy has explicit finite time boundaries', () => {
  const events = proven().map(e=>Object.freeze(e));
  const qs = questions.map(q=>Object.freeze(q));
  assert.doesNotThrow(()=>run(Object.freeze(events) as unknown as LearningEvent[],{questions:Object.freeze(qs)}));
  assert.equal(TWIN_POLICY.recallGapMs,86400000); assert.equal(TWIN_POLICY.reviewAfterMs,604800000);
});
test('partial history and intervening unknown question answers cannot establish delayed recall', () => {
  assert.equal(topic(proven(),{partial:true}).knowledgeState,'learning');
  assert.match(topic(proven(),{partial:true}).proofs.recall.reason,/Incomplete/);
  const unknown = {...answer(0,true,1,80000),id:'unknown',questionId:'unknown'};
  assert.equal(topic([...proven(),unknown]).proofs.recall.state,'insufficient');
});
test('conflicting exam correctness and simultaneous negative evidence never manufacture proof', () => {
  const exam = [
    {...answer(0),metadata:{examAttemptId:'exam'}},
    {...answer(0,false),id:'alias',metadata:{examAttemptId:'exam'}},
  ];
  assert.equal(topic(exam).attempts,0);
  const events = [...proven(),{...answer(4,false),id:'a'}];
  assert.equal(topic(events).proofs.challenge.state,'insufficient');
  assert.equal(topic(events).knowledgeState,'learning');
  assert.deepEqual(run(events),run([...events].reverse()));
});
test('generic subjects require actual metadata, not a subject-name whitelist', () => {
  const qs = questions.map(q=>({...q,subjectId:'biology',topicId:'cells'}));
  const events = proven().map(e=>({...e,subjectId:'biology',topicId:'cells'}));
  const result = run(events,{questions:qs})[0];
  assert.equal(result.subjectId,'biology'); assert.equal(result.knowledgeState,'proven');
});
test('existing Date/Firestore timestamps normalize identically to ISO inputs', () => {
  const events = proven().map((e,i)=>({...e,createdAt:i%2?new Date(e.createdAt):{toDate:()=>new Date(e.createdAt)}}));
  assert.deepEqual(run(events),run(proven()));
});
