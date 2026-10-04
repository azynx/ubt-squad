export type LearningEventType =
  | 'question_answer'
  | 'explanation'
  | 'recall'
  | 'peer_teaching'
  | 'mistake_review';

export type LearningEventSource =
  | 'quiz'
  | 'history'
  | 'math_literacy'
  | 'course'
  | 'mock_unt'
  | 'flow'
  | 'mistake_bank'
  | 'battle'
  | 'challenge'
  | 'feynman';

/**
 * Standardized Canonical LearningEvent representing ONE immutable learning interaction.
 * Serves as the foundational proof layer for future Misconception Engine,
 * Knowledge DNA, Proof Dashboard, and Adaptive Learning.
 */
export interface LearningEvent {
  id: string;
  userId: string;
  questionId?: string;
  subjectId: string;
  sectionId?: string;
  topicId?: string;
  skillIds?: string[];
  eventType: LearningEventType;
  source: LearningEventSource;
  correct?: boolean;
  selectedAnswer?: string;
  correctAnswer?: string;
  responseTimeMs?: number;
  hintUsed?: boolean;
  attemptNumber?: number;
  createdAt: any; // Firestore serverTimestamp or ISO string
  metadata?: Record<string, any>;
}
