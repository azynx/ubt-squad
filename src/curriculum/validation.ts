import { evaluationDate, isActiveSpecification } from './catalog';
import { SUBJECT_REGISTRY, PROFILE_COMBINATIONS } from './registry';
import { OFFICIAL_SPECIFICATIONS } from './specifications';
import { INTERNAL_SKILLS } from './skills';
import { LEARNING_RECIPES } from './recipes';
import type { CurriculumSubject, InternalSkill, LearningRecipe, OfficialSpecification, ProfileCombination, QuestionMapping, QuestionMetadata, Provenance } from './types';

export interface CurriculumDataset {
  subjects: readonly CurriculumSubject[]; combinations: readonly ProfileCombination[];
  specifications: readonly OfficialSpecification[]; skills: readonly InternalSkill[];
  recipes: readonly LearningRecipe[]; mappings: readonly QuestionMapping[]; questions: readonly QuestionMetadata[];
}
export const curriculumDataset = (mappings: readonly QuestionMapping[] = [], questions: readonly QuestionMetadata[] = []): CurriculumDataset => ({
  subjects:SUBJECT_REGISTRY,combinations:PROFILE_COMBINATIONS,specifications:OFFICIAL_SPECIFICATIONS,
  skills:INTERNAL_SKILLS,recipes:LEARNING_RECIPES,mappings,questions,
});
export function validateCurriculum(data: CurriculumDataset, asOf: string): string[] {
  evaluationDate(asOf);
  const errors: string[]=[];
  const check = (condition: unknown, message: string) => {if (!condition) errors.push(message);};
  const unique = (ids: string[], scope: string) => check(new Set(ids).size===ids.length,`Duplicate IDs: ${scope}`);
  unique(data.subjects.map(s=>s.id),'subjects'); unique(data.combinations.map(p=>p.id),'combinations');
  unique(data.specifications.map(s=>s.id),'specifications'); unique(data.skills.map(s=>s.skillId),'skills');
  unique(data.recipes.map(s=>s.id),'recipes'); unique(data.questions.map(q=>q.id),'questions');
  unique(data.mappings.map(m=>m.questionId),'question mappings');
  const subjects = new Map(data.subjects.map(s=>[s.id,s])), specs = new Map(data.specifications.map(s=>[s.id,s]));
  const skills = new Map(data.skills.map(s=>[s.skillId,s])), recipes = new Map(data.recipes.map(r=>[r.id,r]));
  const topics = new Map(data.specifications.flatMap(s=>s.sections.flatMap(section=>section.topics.map(t=>[t.id,t] as const))));
  const allOfficialIds = data.specifications.flatMap(s=>s.sections.flatMap(section=>[section.id,...section.topics.map(t=>t.id)]));
  unique(allOfficialIds,'official taxonomy'); unique([...allOfficialIds,...data.skills.map(s=>s.skillId)],'official/internal taxonomy');
  const provenance = (p: Provenance, spec: OfficialSpecification, id: string) => {
    check(p.sourceUrl===spec.sourceUrl && p.sourceSha256===spec.sourceSha256 && /^[a-f0-9]{64}$/.test(p.sourceSha256) && Number.isInteger(p.page) && p.page>0 && /^\d{4}-\d{2}-\d{2}$/.test(p.checkedOn),`Invalid provenance: ${id}`);
  };
  for (const subject of data.subjects) {
    check(/^[a-z][a-z0-9_]*$/.test(subject.id),`Invalid subject ID: ${subject.id}`);
    check(subject.name.kk && subject.name.ru && ['mandatory','profile'].includes(subject.type),`Invalid subject fields: ${subject.id}`);
    check(recipes.has(subject.learningRecipeId),`Unknown subject recipe: ${subject.id}`);
    const active=specs.get(subject.activeSpecId);
    check(active && active.subjectId===subject.id && isActiveSpecification(active,asOf),`No current active specification: ${subject.id}`);
  }
  unique(data.combinations.filter(p=>p.active).map(p=>[...p.subjects].sort().join('/')),'active pair members');
  for (const pair of data.combinations) {
    check(pair.subjects.length===2 && pair.subjects[0]!==pair.subjects[1] && pair.subjects.every(id=>subjects.get(id)?.type==='profile'),`Invalid profile combination: ${pair.id}`);
    check(pair.sourceUrl.startsWith('https://testcenter.kz/') && pair.checkedOn && /^\d{4}$/.test(pair.effectiveFrom),`Missing pair provenance: ${pair.id}`);
  }
  for (const spec of data.specifications) {
    check(subjects.has(spec.subjectId) && spec.program==='full_unt' && spec.id===`${spec.subjectId}@${spec.specVersion}` && /^\d{4}$/.test(spec.effectiveFrom),`Invalid specification identity: ${spec.id}`);
    check(['active','archived','unresolved'].includes(spec.status) && spec.sourceUrl.startsWith('https://testcenter.kz/') && /^[a-f0-9]{64}$/.test(spec.sourceSha256),`Invalid specification source/status: ${spec.id}`);
    check(spec.sections.length>0 && spec.sections.every(s=>s.topics.length>0),`Empty official taxonomy: ${spec.id}`);
    check(spec.questionFormats.length>0 && spec.questionFormats.every(f=>['single_choice','context_single_choice','matching','multiple_choice'].includes(f.format) && Number.isInteger(f.count) && f.count>0) && spec.questionFormats.reduce((sum,f)=>sum+f.count,0)===spec.questionCount,`Invalid question counts/formats: ${spec.id}`);
    unique(spec.questionFormats.map(f=>f.format),`formats ${spec.id}`);
    const d=spec.difficultyDistribution;
    check(d.unit==='percent' && [d.easy,d.medium,d.hard].every(n=>Number.isFinite(n) && n>=0) && d.easy+d.medium+d.hard===100,`Invalid difficulty distribution: ${spec.id}`);
    provenance(d.provenance,spec,spec.id); for (const f of spec.questionFormats) provenance(f.provenance,spec,spec.id);
    for (const section of spec.sections) {
      check(section.kind==='official_section' && section.id===`${spec.id}/section/${section.officialCode}` && section.officialName.trim(),`Invalid official section: ${section.id}`);
      provenance(section.provenance,spec,section.id);
      for (const topic of section.topics) {
        check(topic.kind==='official_topic' && topic.id===`${spec.id}/topic/${topic.officialCode}` && topic.subjectId===spec.subjectId && topic.specId===spec.id && topic.sectionId===section.id && topic.officialName.trim() && ['verified','unresolved'].includes(topic.sourceReview),`Invalid official topic: ${topic.id}`);
        provenance(topic.provenance,spec,topic.id);
      }
    }
  }
  for (const skill of data.skills) {
    const spec=specs.get(skill.specId), recipe=recipes.get(skill.learningRecipeId);
    check(skill.kind==='internal_skill' && skill.skillId.startsWith(`${skill.specId}/skill/`) && spec?.subjectId===skill.subjectId,`Invalid internal taxonomy: ${skill.skillId}`);
    check(skill.officialTopicIds.length>0 && skill.officialTopicIds.every(id=>topics.get(id)?.specId===skill.specId),`Invalid skill topic mapping: ${skill.skillId}`);
    check(recipe && skill.supportedProofTypes.length>0 && skill.supportedProofTypes.every(p=>recipe.steps.some(s=>s.proofTypes.includes(p))),`Invalid skill recipe/proofs: ${skill.skillId}`);
    check(skill.prerequisiteOrigin==='squad_pedagogy' && skill.prerequisiteSkillIds.every(id=>skills.get(id)?.specId===skill.specId),`Invalid prerequisite: ${skill.skillId}`);
    check(skill.estimatedLearningMinutes===null || (Number.isFinite(skill.estimatedLearningMinutes) && skill.estimatedLearningMinutes>0),`Invalid learning estimate: ${skill.skillId}`);
  }
  const visited=new Set<string>(), visiting=new Set<string>();
  const visit=(id:string) => {
    if (visiting.has(id)) {errors.push(`Circular prerequisite: ${id}`);return;}
    if (visited.has(id)) return;
    visiting.add(id); for (const p of skills.get(id)?.prerequisiteSkillIds ?? []) visit(p);
    visiting.delete(id);visited.add(id);
  };
  for (const id of skills.keys()) visit(id);
  const questions=new Map(data.questions.map(q=>[q.id,q]));
  for (const m of data.mappings) {
    const q=questions.get(m.questionId),topic=topics.get(m.officialTopicId);
    check(q && q.subjectId===m.subjectId && topic?.subjectId===m.subjectId && topic.specId===m.specId && topic.sourceReview==='verified',`Invalid question topic mapping: ${m.questionId}`);
    check(m.internalSkillIds.length>0 && m.internalSkillIds.every(id=>{const s=skills.get(id);return s?.subjectId===m.subjectId && s.specId===m.specId && s.mappingReview==='reviewed' && s.officialTopicIds.includes(m.officialTopicId);}),`Invalid question skill mapping: ${m.questionId}`);
  }
  return errors;
}
