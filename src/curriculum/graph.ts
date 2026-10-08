import { activeSpecification } from './catalog';
import { SUBJECT_REGISTRY } from './registry';
import { INTERNAL_SKILLS } from './skills';
import { learningRecipe } from './recipes';
import type { CurriculumGraph, CurriculumGraphNode, QuestionMapping, QuestionMetadata } from './types';

/** Pure graph builder: coverage is explicit caller-supplied published metadata, not mastery. */
export function buildCurriculumGraph(asOf: string, questions: readonly QuestionMetadata[] = [], mappings: readonly QuestionMapping[] = []): CurriculumGraph {
  const nodes: CurriculumGraph['nodes'] = [], edges: CurriculumGraph['edges'] = [];
  const published = new Set(questions.filter(q=>q.status==='published').map(q=>q.id));
  const coverage = mappings.filter(m=>published.has(m.questionId));
  for (const subject of SUBJECT_REGISTRY) {
    const spec = activeSpecification(subject.id,asOf);
    if (!spec) continue;
    const metadata = (topicIds: string[], skillId?: string): CurriculumGraphNode['metadata'] => ({
      officialTopicIds: topicIds, skillId, prerequisiteSkillIds: [], proofTypes: [...new Set(learningRecipe(subject.learningRecipeId)!.steps.flatMap(s=>s.proofTypes))],
      difficultyLevels: ['easy','medium','hard'], questionFormats: spec.questionFormats.map(f=>f.format),
      estimatedLearningMinutes: null,
      questionBankCoverage: new Set(coverage.filter(m=>m.specId===spec.id && topicIds.includes(m.officialTopicId) && (!skillId || m.internalSkillIds.includes(skillId))).map(m=>m.questionId)).size,
    });
    nodes.push({id:`subject/${subject.id}`,kind:'subject',subjectId:subject.id,specId:spec.id,metadata:metadata(spec.sections.flatMap(s=>s.topics.map(t=>t.id)))});
    for (const section of spec.sections) {
      nodes.push({id:section.id,kind:'official_section',subjectId:subject.id,specId:spec.id,metadata:metadata(section.topics.map(t=>t.id))});
      edges.push({from:`subject/${subject.id}`,to:section.id,relation:'contains',origin:'official_specification'});
      for (const topic of section.topics) {
        nodes.push({id:topic.id,kind:'official_topic',subjectId:subject.id,specId:spec.id,metadata:metadata([topic.id])});
        edges.push({from:section.id,to:topic.id,relation:'contains',origin:'official_specification'});
      }
    }
    for (const skill of INTERNAL_SKILLS.filter(s=>s.specId===spec.id)) {
      const meta = metadata(skill.officialTopicIds,skill.skillId);
      meta.prerequisiteSkillIds=[...skill.prerequisiteSkillIds]; meta.proofTypes=[...skill.supportedProofTypes];
      meta.estimatedLearningMinutes=skill.estimatedLearningMinutes;
      nodes.push({id:skill.skillId,kind:'internal_skill',subjectId:subject.id,specId:spec.id,metadata:meta});
      for (const t of skill.officialTopicIds) edges.push({from:t,to:skill.skillId,relation:'teaches',origin:'squad_pedagogy'});
      for (const p of skill.prerequisiteSkillIds) edges.push({from:p,to:skill.skillId,relation:'prerequisite',origin:'squad_pedagogy'});
    }
  }
  return {nodes,edges};
}
