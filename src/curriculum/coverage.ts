import { activeSpecification } from './catalog';
import { SUBJECT_REGISTRY } from './registry';
import { INTERNAL_SKILLS } from './skills';
import type { MappingReview, QuestionMapping, QuestionMetadata } from './types';

export function curriculumCoverage(asOf: string, questions: readonly QuestionMetadata[], mappings: readonly QuestionMapping[], reviews: readonly MappingReview[]) {
  return SUBJECT_REGISTRY.map(subject=>{
    const spec=activeSpecification(subject.id,asOf);
    const topics=spec?.sections.flatMap(s=>s.topics) ?? [], skills=INTERNAL_SKILLS.filter(s=>s.specId===spec?.id);
    const subjectQuestions=questions.filter(q=>q.subjectId===subject.id);
    const published=new Set(subjectQuestions.filter(q=>q.status==='published').map(q=>q.id));
    const mapped=mappings.filter(m=>m.specId===spec?.id && published.has(m.questionId));
    const coveredTopics=new Set(mapped.map(m=>m.officialTopicId)), coveredSkills=new Set(mapped.flatMap(m=>m.internalSkillIds));
    return {subjectId:subject.id,name:subject.name,specId:spec?.id ?? null,
      officialSections:spec?.sections.length ?? 0,officialTopics:topics.length,internalSkills:skills.length,
      questionCount:subjectQuestions.length,publishedQuestions:published.size,mappedPublishedQuestions:new Set(mapped.map(m=>m.questionId)).size,
      topicsWithQuestions:coveredTopics.size,topicsWithoutQuestions:topics.filter(t=>!coveredTopics.has(t.id)).map(t=>t.id),
      skillsWithoutQuestions:skills.filter(s=>!coveredSkills.has(s.skillId)).map(s=>s.skillId),
      mappingReviewCount:reviews.filter(r=>r.subjectId===subject.id).length,
      knowledgeTwinSupported:subject.knowledgeTwinSupported,learningRecipe:subject.learningRecipeId,
      missingSourceData:!spec ? ['No current active specification'] : topics.filter(t=>t.sourceReview==='unresolved').map(t=>`Unresolved official transcription: ${t.id}`),
    };
  });
}
