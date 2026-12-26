export type LearningEventSource = 'practice' | 'battle' | 'mock_unt' | 'challenge' | 'mistake_bank' | string;

export interface LearningEvent {
  id?: string;
  userId: string;
  questionId: string;
  subjectId: string;
  isCorrect: boolean;
  selectedOptionId?: string;
  timestamp: string;
  source: LearningEventSource;
  [key: string]: any;
}
