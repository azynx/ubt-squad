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

export type QuestionLevel = 'mixed' | 'easy' | 'medium' | 'hard';

export interface PracticeResult {
  questions: Question[];
  totalAvailable: number;
  message?: string;
}

const inSubject = (q: { subjectId: string }, subjectId: string) =>
  q.subjectId === subjectId || (subjectId === 'math' && q.subjectId === 'math_literacy');

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** A random set from the pool at this level; a level with no questions falls back to all of them. */
function practiceFrom(pool: typeof ALL_COMBINED_STARTER_QUESTIONS, count: number, level: QuestionLevel): PracticeResult {
  const atLevel = level === 'mixed' ? pool : pool.filter((q) => q.difficulty === level);
  const source = atLevel.length > 0 ? atLevel : pool;
  const questions = shuffled(source).slice(0, count).map((q) => canonicalToQuizQuestion(q));
  let message: string | undefined;
  if (pool.length > 0 && atLevel.length === 0) message = 'Бұл деңгейде сұрақ жоқ, сондықтан аралас сұрақтар берілді.';
  else if (questions.length > 0 && questions.length < count) message = `Бұл жерде ${questions.length} сұрақ бар.`;
  return { questions, totalAvailable: pool.length, message };
}

/** Canonical questions of a subject. */
export function getQuestionsBySubject(subjectId: string, _filter?: { status?: string }) {
  return ALL_COMBINED_STARTER_QUESTIONS.filter((q) => inSubject(q, subjectId));
}

const inTopic = (subjectId: string, topicId: string) =>
  ALL_COMBINED_STARTER_QUESTIONS.filter((q) => inSubject(q, subjectId) && q.topicId === topicId);

export function getTopicQuestionCount(subjectId: string, topicId: string): number {
  return inTopic(subjectId, topicId).length;
}

/** "A 12 · B 15 · C 3" for a topic card. */
export function topicLevelSummary(subjectId: string, topicId: string): string {
  const pool = inTopic(subjectId, topicId);
  const n = (level: QuestionLevel) => pool.filter((q) => q.difficulty === level).length;
  return `A ${n('easy')} · B ${n('medium')} · C ${n('hard')}`;
}

export function generateTopicPractice(subjectId: string, topicId: string, count = 10, level: QuestionLevel = 'mixed'): PracticeResult {
  return practiceFrom(inTopic(subjectId, topicId), count, level);
}

export function generateMixedPractice(subjectId: string, count = 20, level: QuestionLevel = 'mixed'): PracticeResult {
  return practiceFrom(getQuestionsBySubject(subjectId), count, level);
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
