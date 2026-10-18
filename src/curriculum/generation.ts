import { activeSpecification } from './catalog';
import { internalSkill } from './skills';
import { learningRecipe } from './recipes';
import type { ContentGenerationRequest } from './types';

const keys = ['subjectId','specId','officialSectionId','officialTopicId','skillId','learningAction','proofType','difficulty','questionFormat','language'];
export function validateGenerationRequest(value: unknown, asOf: string): asserts value is ContentGenerationRequest {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Generation request must be an object');
  const r = value as ContentGenerationRequest;
  const fields = value as Record<string,unknown>;
  if (Object.keys(r).length !== keys.length || keys.some(k=>!Object.hasOwn(r,k) || typeof fields[k] !== 'string') || Object.keys(r).some(k=>!keys.includes(k))) throw new Error('Invalid generation request fields');
  const spec = activeSpecification(r.subjectId,asOf);
  if (!spec || spec.id !== r.specId) throw new Error('Generation requires the current active specification');
  const section = spec.sections.find(s=>s.id===r.officialSectionId);
  const topic = section?.topics.find(t=>t.id===r.officialTopicId);
  if (!topic || topic.sourceReview !== 'verified') throw new Error('Unknown or unresolved official topic');
  const skill = internalSkill(r.skillId);
  if (!skill || skill.subjectId !== r.subjectId || skill.specId !== spec.id || !skill.officialTopicIds.includes(topic.id) || skill.mappingReview !== 'reviewed') throw new Error('Unknown or unreviewed internal skill');
  const action = learningRecipe(skill.learningRecipeId)?.steps.find(s=>s.action===r.learningAction);
  if (!action || !action.proofTypes.includes(r.proofType) || !skill.supportedProofTypes.includes(r.proofType)) throw new Error('Unsupported action/proof combination');
  if (!['easy','medium','hard'].includes(r.difficulty) || !['kk','ru'].includes(r.language) || !spec.questionFormats.some(f=>f.format===r.questionFormat)) throw new Error('Unsupported assessment format, difficulty or language');
}
/** A draft envelope cannot publish content. Publishing stays in the existing trusted pipeline. */
export function assessmentDraft<T>(request: unknown, payload: T, asOf: string) {
  validateGenerationRequest(request,asOf);
  return {request:{...request},payload,sourceType:'ai_generated' as const,status:'needs_review' as const};
}
