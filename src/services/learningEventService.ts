import type { LearningEventSource } from '../types/learningEvent';

export async function recordQuestionAttempt(
  _userId: string,
  _questionId: string,
  _subjectId: string,
  _isCorrect: boolean,
  _selectedOptionId?: string,
  _source: LearningEventSource = 'practice'
): Promise<void> {}

export async function recordMistakeReview(
  _userId: string,
  _questionId: string
): Promise<void> {}

export async function recordExplanationAttempt(
  _userId: string,
  _lessonId: string,
  _accuracy: number,
  _text?: string
): Promise<void> {}

export async function recordRecallAttempt(
  _userId: string,
  _flashcardId: string,
  _rating: number
): Promise<void> {}
