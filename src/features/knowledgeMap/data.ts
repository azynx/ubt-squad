import { ALL_COMBINED_STARTER_QUESTIONS } from '../../data/questionBank';
import { normalizeQuestionText } from '../../data/questionBank/types';
import type { CanonicalQuestion } from '../../types/canonicalQuestion';
import type { LearningEvent } from '../../types/learningEvent';

/** Keep real starter metadata, but let every server publication record override it. */
export function mapQuestions(records: readonly Record<string, unknown>[]): CanonicalQuestion[] {
  const bank = new Map<string, CanonicalQuestion>(ALL_COMBINED_STARTER_QUESTIONS.map(q => [q.id,q]));
  for (const record of records) {
    const text = typeof record.questionText === 'string' ? normalizeQuestionText(record.questionText) : '';
    for (const [id,q] of bank) if (id === record.id || (text && normalizeQuestionText(q.questionText) === text)) bank.delete(id);
  }
  for (const record of records) {
    const text = typeof record.questionText === 'string' ? normalizeQuestionText(record.questionText) : '';
    if (typeof record.id !== 'string' || !['history','math_literacy'].includes(String(record.subjectId)) ||
        typeof record.topicId !== 'string' || !record.topicId || typeof record.questionText !== 'string' || !text ||
        !['easy','medium','hard'].includes(String(record.difficulty)) || record.status !== 'published' || record.visibility !== 'public') continue;
    // No inferred difficulty, topic or publication defaults from legacy normalization.
    bank.set(record.id,record as unknown as CanonicalQuestion);
  }
  return [...bank.values()].filter(q => q.status === 'published' && (!q.visibility || q.visibility === 'public'));
}
/** Legacy answer events use the exact canonical topic name in topicId. */
export function mapEvents(events: readonly LearningEvent[], questions: readonly CanonicalQuestion[]): LearningEvent[] {
  const byId = new Map(questions.map(q=>[q.id,q]));
  return events.map(event => {
    const q = event.questionId ? byId.get(event.questionId) : undefined;
    return q && event.topicId === q.topicName ? {...event,topicId:q.topicId} : event;
  });
}
export function canPractice(q: CanonicalQuestion): boolean {
  return q.status === 'published' && (!q.visibility || q.visibility === 'public') &&
    Array.isArray(q.options) && q.options.length >= 2 && q.options.every(o=>typeof o.id === 'string' && typeof o.text === 'string') &&
    typeof q.correctAnswer === 'string' && q.options.some(o=>o.id === q.correctAnswer);
}
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
