import { ALL_COMBINED_STARTER_QUESTIONS } from '../data/questionBank';
import type { Question } from '../types';
import type { CanonicalQuestion } from '../types/canonicalQuestion';
import { canonicalToQuizQuestion } from '../types/canonicalQuestion';

export interface MigrationDiagnostics {
  subject: string;
  total: number;
  migrated: number;
  pending: number;
}

export function getAllQuestionsAsQuizFormat(subjectId?: string): Question[] {
  const all = ALL_COMBINED_STARTER_QUESTIONS.map(q => canonicalToQuizQuestion(q));
  if (subjectId) {
    return all.filter(q => q.subjectId === subjectId || (subjectId === 'math' && q.subjectId === 'math_literacy'));
  }
  return all;
}

export function getQuestionsBySubject(subjectId: string): Question[] {
  return getAllQuestionsAsQuizFormat(subjectId);
}

export function getTopicQuestionCount(topicId: string): number {
  return ALL_COMBINED_STARTER_QUESTIONS.filter(q => q.topicId === topicId).length;
}

export function generateTopicPractice(topicId: string, count = 10): Question[] {
  const filtered = ALL_COMBINED_STARTER_QUESTIONS.filter(q => q.topicId === topicId);
  return filtered.slice(0, count).map(q => canonicalToQuizQuestion(q));
}

export function generateMixedPractice(subjectId: string, count = 20): Question[] {
  const filtered = ALL_COMBINED_STARTER_QUESTIONS.filter(q => q.subjectId === subjectId || (subjectId === 'math' && q.subjectId === 'math_literacy'));
  return filtered.slice(0, count).map(q => canonicalToQuizQuestion(q));
}

export async function loadUnifiedQuestionBank(subjectId: string): Promise<any[]> {
  return ALL_COMBINED_STARTER_QUESTIONS.filter(q => q.subjectId === subjectId);
}

export async function saveCanonicalQuestion(_question: Partial<CanonicalQuestion>): Promise<void> {}

export async function deleteCanonicalQuestion(_questionId: string): Promise<void> {}

export async function getMigrationDiagnostics(subject: string): Promise<MigrationDiagnostics> {
  const filtered = ALL_COMBINED_STARTER_QUESTIONS.filter(q => q.subjectId === subject);
  return {
    subject,
    total: filtered.length,
    migrated: filtered.filter(q => q.status === 'published').length,
    pending: filtered.filter(q => q.status !== 'published').length
  };
}
