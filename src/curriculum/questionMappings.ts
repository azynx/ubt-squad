import { ALL_COMBINED_STARTER_QUESTIONS, MIGRATED_LEGACY_HISTORY_QUESTIONS, MIGRATED_LEGACY_MATH_QUESTIONS } from '../data/questionBank';
import { INTERNAL_SKILLS } from './skills';
import type { InternalSkill, MappingReview, QuestionMapping, QuestionMetadata } from './types';

const migratedIds = new Set([...MIGRATED_LEGACY_HISTORY_QUESTIONS,...MIGRATED_LEGACY_MATH_QUESTIONS].map(q=>q.id));
/** Metadata-only bridge. Existing question text/IDs/status and Twin input are untouched. */
export function mapQuestions(questions: readonly QuestionMetadata[], skills = INTERNAL_SKILLS, legacyIds: ReadonlySet<string> = migratedIds) {
  const mappings: QuestionMapping[] = [], reviewQueue: MappingReview[] = [];
  const legacy = new Map<string, InternalSkill>();
  for (const skill of skills) if (skill.legacyTopicId) legacy.set(`${skill.subjectId}/${skill.legacyTopicId}`,skill);
  for (const q of questions) {
    const skill = legacy.get(`${q.subjectId}/${q.topicId}`);
    const reason = !skill ? 'No reviewed curriculum crosswalk' : legacyIds.has(q.id) ?
      'Legacy migration used heuristic topic assignment; question-level review required' :
      skill.mappingReview !== 'reviewed' ? 'Broad or uncertain legacy topic; question-level review required' :
      skill.officialTopicIds.length !== 1 ? 'Multiple official topics; question-level review required' : null;
    if (reason) reviewQueue.push({questionId:q.id,subjectId:q.subjectId,legacyTopicId:q.topicId,reason,candidateOfficialTopicIds:skill?.officialTopicIds ?? []});
    else mappings.push({questionId:q.id,subjectId:q.subjectId,specId:skill!.specId,
      officialTopicId:skill!.officialTopicIds[0],internalSkillIds:[skill!.skillId],basis:'reviewed_legacy_topic'});
  }
  return {mappings, reviewQueue};
}
export const QUESTION_CURRICULUM = mapQuestions(ALL_COMBINED_STARTER_QUESTIONS);
export const CANONICAL_QUESTION_METADATA: readonly QuestionMetadata[] = ALL_COMBINED_STARTER_QUESTIONS;
