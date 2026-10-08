import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SUBJECT_REGISTRY, PROFILE_COMBINATIONS, activeProfileCombinations } from '../src/curriculum/registry';
import { OFFICIAL_SPECIFICATIONS } from '../src/curriculum/specifications';
import { activeSpecification, officialTopics, specification } from '../src/curriculum/catalog';
import { INTERNAL_SKILLS, internalSkill } from '../src/curriculum/skills';
import { curriculumDataset, validateCurriculum } from '../src/curriculum/validation';
import { QUESTION_CURRICULUM, CANONICAL_QUESTION_METADATA, mapQuestions } from '../src/curriculum/questionMappings';
import { buildCurriculumGraph } from '../src/curriculum/graph';
import { validateGenerationRequest, assessmentDraft } from '../src/curriculum/generation';
import { curriculumCoverage } from '../src/curriculum/coverage';
import { skillProofPassport } from '../src/curriculum/proof';
import { canonicalStudySubject, configuration as studyConfiguration, SUBJECT_CATALOG } from '../src/data/study/subjectCatalog';
import { deriveSquadTwin } from '../src/features/squadTwin';
import type { ContentGenerationRequest, QuestionMetadata } from '../src/curriculum/types';
import type { LearningEvent } from '../src/types/learningEvent';
import type { TwinQuestion } from '../src/features/squadTwin';

const asOf='2026-10-08';
const dataset=()=>structuredClone(curriculumDataset(QUESTION_CURRICULUM.mappings,CANONICAL_QUESTION_METADATA));
const request=():ContentGenerationRequest=>({subjectId:'math_literacy',specId:'math_literacy@2026',
  officialSectionId:'math_literacy@2026/section/01',officialTopicId:'math_literacy@2026/topic/01',
  skillId:'math_literacy@2026/skill/numeric_expressions',learningAction:'solve',proofType:'apply',
  difficulty:'medium',questionFormat:'single_choice',language:'kk'});

test('current full UNT registry excludes other programs; onboarding preserves old IDs and pairs',()=>{
  assert.equal(SUBJECT_REGISTRY.length,18); assert.equal(PROFILE_COMBINATIONS.length,16);
  assert.equal(SUBJECT_REGISTRY.filter(s=>s.type==='mandatory').length,3);
  assert.equal(new Set(PROFILE_COMBINATIONS.map(p=>p.officialRow)).size,11);
  assert.deepEqual(studyConfiguration('standard')!.profilePairs,PROFILE_COMBINATIONS.map(p=>p.subjects));
  assert.equal(canonicalStudySubject('informatics'),'cs'); assert.equal(canonicalStudySubject('math','math_literacy'),'math_literacy');
  assert.equal(canonicalStudySubject('math','mock_unt'),'math');
  assert.ok(SUBJECT_CATALOG.some(s=>s.id==='creative_exam_1'));
  assert.ok(!SUBJECT_REGISTRY.some(s=>s.id==='creative_exam_1'));
  assert.equal(studyConfiguration('creative')!.maxScore,130);
  assert.equal(studyConfiguration('shortened')!.maxScore,70);
  assert.ok(!PROFILE_COMBINATIONS.some(p=>p.subjects.includes('math') && p.subjects.includes('biology')));
});
test('pinned source taxonomy counts and full curriculum invariants hold',()=>{
  assert.equal(officialTopics().length,370);
  assert.deepEqual(validateCurriculum(dataset(),asOf),[]);
  const expected:Record<string,[number,number]>={history:[7,55],math_literacy:[4,10],reading_literacy:[3,14],
    math:[10,18],physics:[10,25],chemistry:[6,19],geography:[7,21],law:[6,19],world_history:[13,41],
    english:[5,7],biology:[3,12],cs:[6,13],kazakh_lang:[6,6],kazakh_literature:[8,30],
    russian_lang:[7,30],russian_literature:[8,29],german:[5,10],french:[5,11]};
  for (const [id,[sections,topics]] of Object.entries(expected)) {
    const s=activeSpecification(id,asOf)!; assert.equal(s.sections.length,sections,id);
    assert.equal(s.sections.flatMap(t=>t.topics).length,topics,id);
  }
});
test('historical versions remain readable but archived/future/expired versions cannot be current',()=>{
  const current=activeSpecification('history',asOf)!;
  assert.equal(activeSpecification('history','2025-12-31'),undefined);
  const archived={...current,status:'archived' as const};
  assert.equal(specification(current.id,[archived]),archived);
  assert.equal(activeSpecification('history',asOf,[archived]),undefined);
  assert.equal(activeSpecification('history',asOf,[{...current,activeUntil:'2026-01-01'}]),undefined);
  assert.equal(activeSpecification('history',asOf,[{...current,effectiveFrom:'2027'}]),undefined);
  assert.throws(()=>activeProfileCombinations('2026-02-30'));
  const d=dataset();d.specifications[0].status='archived';
  assert.ok(validateCurriculum(d,asOf).some(e=>e.includes('No current active')));
});
test('validator catches invalid IDs, pair references, provenance, duplicate taxonomy and cycles',()=>{
  const d=dataset();d.subjects[0].id='invalid id';d.combinations[0].subjects[1]='absent';
  d.specifications[0].sections[0].topics[0].provenance.page=0;
  d.skills[0].officialTopicIds=['imaginary_topic'];d.skills[0].prerequisiteSkillIds=[d.skills[0].skillId];
  d.skills=[...d.skills,{...d.skills[1]}];
  const errors=validateCurriculum(d,asOf).join('\n');
  for (const message of ['Invalid subject ID','Invalid profile combination','Invalid provenance','Invalid skill topic mapping','Circular prerequisite','Duplicate IDs']) assert.ok(errors.includes(message),message);
});
test('graph preserves taxonomy distinction and reviewed Python prerequisites without a linear syllabus',()=>{
  const graph=buildCurriculumGraph(asOf,CANONICAL_QUESTION_METADATA,QUESTION_CURRICULUM.mappings);
  const ids=new Set(graph.nodes.map(n=>n.id));assert.equal(ids.size,graph.nodes.length);
  assert.ok(graph.edges.every(e=>ids.has(e.from) && ids.has(e.to)));
  const loop=graph.nodes.find(n=>n.id==='cs@2026/skill/loops')!;
  assert.equal(loop.kind,'internal_skill');assert.ok(loop.metadata.prerequisiteSkillIds.includes('cs@2026/skill/conditions'));
  assert.ok(graph.edges.filter(e=>e.relation==='prerequisite').every(e=>e.origin==='squad_pedagogy'));
  assert.equal(graph.nodes.find(n=>n.id==='cs@2026/topic/06')!.kind,'official_topic');
  for (const node of graph.nodes) {assert.equal(node.metadata.estimatedLearningMinutes,null);assert.ok(node.metadata.proofTypes.length>0);assert.ok(!('examWeight' in node.metadata));}
});
test('generation rejects unknown/cross-subject/unresolved nodes, invalid proof actions and extra fields',()=>{
  validateGenerationRequest(request(),asOf);
  for (const patch of [{officialTopicId:'unknown'},{skillId:'unknown'},{specId:'math_literacy@2025'},
    {officialSectionId:'math_literacy@2026/section/02'},{skillId:'cs@2026/skill/variables'},
    {proofType:'recall'},{questionFormat:'matching'},{difficulty:'impossible'},{language:'en'},
    {status:'published'},{skillId:'math_literacy@2026/skill/surface_area',officialTopicId:'math_literacy@2026/topic/10',officialSectionId:'math_literacy@2026/section/04'}]) {
    assert.throws(()=>validateGenerationRequest({...request(),...patch},asOf),JSON.stringify(patch));
  }
  assert.throws(()=>validateGenerationRequest(request(),'2025-12-31'));
  const unresolved=officialTopics().find(t=>t.subjectId==='kazakh_literature' && t.officialCode==='23')!;
  assert.throws(()=>validateGenerationRequest({...request(),subjectId:unresolved.subjectId,specId:unresolved.specId,officialSectionId:unresolved.sectionId,officialTopicId:unresolved.id,skillId:'kazakh_literature@2026/skill/topic_23_reasoning'},asOf),/unresolved/);
  const draft=assessmentDraft(request(),{status:'published',sourceType:'official'},asOf);
  assert.equal(draft.status,'needs_review');assert.equal(draft.sourceType,'ai_generated');
});
test('uncertain and heuristic question mappings require review; published status alone is not coverage',()=>{
  const q=(id:string,topicId:string):QuestionMetadata=>({id,topicId,subjectId:'math_literacy',status:'published',difficulty:'easy'});
  const result=mapQuestions([q('clear','numeric_expressions'),q('broad','financial_literacy'),q('heuristic','numeric_expressions'),q('volume','volume_capacity'),q('unknown','missing')],INTERNAL_SKILLS,new Set(['heuristic']));
  assert.deepEqual(result.mappings.map(m=>m.questionId),['clear']);assert.equal(result.reviewQueue.length,4);
  const coverage=curriculumCoverage(asOf,[q('clear','numeric_expressions'),q('broad','financial_literacy')],result.mappings,result.reviewQueue);
  const math=coverage.find(r=>r.subjectId==='math_literacy')!;
  assert.equal(math.questionCount,2);assert.equal(math.mappedPublishedQuestions,1);assert.equal(math.topicsWithQuestions,1);
  const draftCoverage=curriculumCoverage(asOf,[{...q('clear','numeric_expressions'),status:'needs_review'}],result.mappings,[]);
  assert.equal(draftCoverage.find(r=>r.subjectId==='math_literacy')!.topicsWithQuestions,0);
  assert.equal(coverage.find(r=>r.subjectId==='cs')!.knowledgeTwinSupported,false);
});
test('proof bridge preserves actual Twin receipts and never grants split skills or apply evidence',()=>{
  const topics=deriveSquadTwin({userId:'student',asOf:'2026-10-08T00:00:00Z',questions:[],events:[],topics:[{subjectId:'history',topicId:'stone_age'}]});
  const state=topics[0].topics[0], skill=internalSkill('history@2026/skill/stone_age')!;
  const passport=skillProofPassport(skill,state);
  assert.deepEqual(passport.proofs.understand,state.proofs.understand);assert.equal(passport.proofs.apply.state,'unsupported');
  assert.equal(skillProofPassport(internalSkill('history@2026/skill/topic_01_reasoning')!,state).origin,'no_skill_evidence');
  assert.equal(skillProofPassport({...skill,legacyTopicId:'another'},state).origin,'no_skill_evidence');
  assert.ok(Object.values(skillProofPassport(internalSkill('cs@2026/skill/variables')!,state).proofs).every(p=>p.state==='unsupported' && p.eventIds.length===0));
});
test('question mappings preserve repository IDs and reject invalid mapping references',()=>{
  const ids=new Set(CANONICAL_QUESTION_METADATA.map(q=>q.id));
  assert.ok(QUESTION_CURRICULUM.mappings.every(m=>ids.has(m.questionId)));
  assert.equal(QUESTION_CURRICULUM.mappings.length+QUESTION_CURRICULUM.reviewQueue.length,ids.size);
  const d=dataset();d.mappings[0].internalSkillIds=['absent'];
  assert.ok(validateCurriculum(d,asOf).some(e=>e.includes('Invalid question skill mapping')));
});
test('real distinct answers and delayed recall retain Twin receipts without fabricating apply or split-skill proof',()=>{
  const questions: TwinQuestion[]=['easy','easy','medium','medium','hard'].map((d,i)=>({
    id:`proof-q${i}`,subjectId:'math_literacy',topicId:'numeric_expressions',questionText:`Distinct question ${i}`,difficulty:d as TwinQuestion['difficulty'],status:'published'}));
  const events: LearningEvent[]=questions.map((q,i)=>({id:`proof-e${i}`,userId:'student',questionId:q.id,
    subjectId:q.subjectId,topicId:q.topicId,eventType:'question_answer',source:'math_literacy',correct:true,createdAt:`2026-10-05T00:00:0${i}Z`}));
  events.push({...events[0],id:'delayed-recall',createdAt:'2026-10-07T00:00:00Z'});
  const state=deriveSquadTwin({userId:'student',asOf:'2026-10-08T00:00:00Z',questions,events})[0].topics[0];
  assert.equal(state.knowledgeState,'proven');
  const passport=skillProofPassport(internalSkill('math_literacy@2026/skill/numeric_expressions')!,state);
  for (const kind of ['understand','transfer','recall','challenge'] as const) {
    assert.deepEqual(passport.proofs[kind],state.proofs[kind]);assert.equal(passport.proofs[kind].state,'supported');
  }
  assert.equal(passport.proofs.apply.state,'unsupported');
  assert.equal(skillProofPassport(internalSkill('math_literacy@2026/skill/topic_01_reasoning')!,state).origin,'no_skill_evidence');
});
