import type { Question } from './index';

export interface CanonicalQuestion {
  id: string;
  questionText: string;
  options: Array<{ id: string; text: string }>;
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  subjectId: string;
  status: 'published' | 'draft' | 'needs_review' | 'rejected' | 'archived';
  [key: string]: any;
}

export function normalizeLegacyQuestion(q: any): CanonicalQuestion {
  if (!q) return {} as CanonicalQuestion;
  return {
    ...q,
    id: q.id || '',
    questionText: q.questionText || q.text || '',
    options: Array.isArray(q.options)
      ? q.options.map((opt: any, idx: number) =>
          typeof opt === 'string'
            ? { id: String.fromCharCode(65 + idx), text: opt }
            : opt
        )
      : [],
    correctAnswer: q.correctAnswer || q.correctAnswerId || q.correctOptionId || 'A',
    explanation: q.explanation || '',
    difficulty: q.difficulty || 'medium',
    subjectId: q.subjectId || 'math_literacy',
    status: q.status || 'published'
  };
}

export function canonicalToQuizQuestion(canonical: any): Question {
  return {
    id: canonical.id,
    subjectId: canonical.subjectId === 'math_literacy' ? 'math' : canonical.subjectId || 'history',
    topic: canonical.topicName,
    difficulty: canonical.difficulty || 'medium',
    question: canonical.questionText,
    options: canonical.options || [],
    correctAnswer: canonical.correctAnswer,
    explanation: canonical.explanation || ''
  };
}
