import { Question } from '../../types';

export interface QuestionBankItem {
  id: string;
  subjectId: 'history' | 'math_literacy';
  sectionId: string;
  topicId: string;
  topicName: string;
  questionText: string;
  options: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  sourceType: 'manual' | 'ai_generated' | 'official_sample' | 'uploaded_material';
  visibility?: 'public' | 'group' | 'private';
  status: 'draft' | 'needs_review' | 'published' | 'archived';
  createdAt: string;
  updatedAt?: string;
  usageCount: number;
  tags?: string[];
  normalizedQuestionText?: string;
  verifiedBy?: string;
  authorId?: string;
  creatorName?: string;
  diagram?: any;
  xpReward?: number;
}

/**
 * Normalizes question text for duplicate detection (removes whitespace, lowercases, removes punctuation)
 */
export function normalizeQuestionText(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[«»"'.,!?:;()\-–—_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Converts a QuestionBankItem to standard frontend Question format
 */
export function bankItemToQuizQuestion(item: QuestionBankItem): Question {
  const diffMap: Record<'easy' | 'medium' | 'hard', 'easy' | 'medium' | 'hard'> = {
    easy: 'easy',
    medium: 'medium',
    hard: 'hard'
  };

  return {
    id: item.id,
    subjectId: item.subjectId === 'math_literacy' ? 'math' : 'history',
    topic: item.topicName,
    difficulty: diffMap[item.difficulty] || 'medium',
    question: item.questionText,
    options: item.options.map((opt) => ({
      id: opt.id,
      text: opt.text
    })),
    correctAnswerId: item.correctAnswer,
    explanation: item.explanation,
    xpReward: item.difficulty === 'hard' ? 20 : item.difficulty === 'medium' ? 15 : 10,
    source: item.sourceType,
    createdAt: item.createdAt
  };
}

/**
 * Converts a standard frontend Question to QuestionBankItem format
 */
export function quizQuestionToBankItem(
  q: Question,
  sectionId = 'general',
  topicId = 'general'
): QuestionBankItem {
  return {
    id: q.id,
    subjectId: q.subjectId === 'math' ? 'math_literacy' : 'history',
    sectionId,
    topicId,
    topicName: q.topic || 'Жалпы тақырып',
    questionText: q.question,
    options: q.options.map((opt, idx) => ({
      id: (['A', 'B', 'C', 'D'][idx] || opt.id) as 'A' | 'B' | 'C' | 'D',
      text: opt.text
    })),
    correctAnswer: (['A', 'B', 'C', 'D'].includes(q.correctAnswerId)
      ? q.correctAnswerId
      : 'A') as 'A' | 'B' | 'C' | 'D',
    explanation: q.explanation || 'Түсініктеме берілген.',
    difficulty: q.difficulty === 'hard' || q.difficulty === 'boss' ? 'hard' : q.difficulty === 'easy' ? 'easy' : 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: q.createdAt || new Date().toISOString(),
    usageCount: 1,
    normalizedQuestionText: normalizeQuestionText(q.question)
  };
}
