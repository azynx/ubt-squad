import { findTopicById } from '../topicStructure';
import { normalizeQuestionText, type QuestionBankItem } from '../types';

/** Correct answer first in the source; deterministic rotation avoids an A-only bank. */
export type QuestionRow = readonly [
  skill: string, question: string, answer: string,
  distractors: readonly [string, string, string], explanation: string,
  difficulty: QuestionBankItem['difficulty'], calculation?: string,
];

export function authorTopic(topicId: string, rows: readonly QuestionRow[], historyStatus: 'published' | 'needs_review' = 'needs_review'): QuestionBankItem[] {
  const topic = findTopicById(topicId);
  if (!topic) throw new Error(`Unknown expansion topic: ${topicId}`);
  return rows.map(([skill, questionText, answer, distractors, explanation, difficulty], i) => {
    const position = i % 4;
    const texts = [...distractors];
    texts.splice(position, 0, answer);
    const letters = ['A', 'B', 'C', 'D'] as const;
    return {
      id: `qb_expand_${topic.subjectId}_${topicId}_${String(i + 1).padStart(2, '0')}`,
      subjectId: topic.subjectId, sectionId: topic.sectionId, topicId, topicName: topic.name,
      questionText, options: texts.map((text, n) => ({ id: letters[n], text })),
      correctAnswer: letters[position], explanation, difficulty, sourceType: 'ai_generated',
      status: topic.subjectId === 'history' ? historyStatus : 'published', visibility: 'public',
      createdAt: '2026-10-07T00:00:00Z', usageCount: 0,
      tags: [`expansion:2026-10`, `skill:${skill}`],
      normalizedQuestionText: normalizeQuestionText(questionText),
    };
  });
}
