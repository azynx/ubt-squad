export type MockSubjectId =
  | 'history'
  | 'math_literacy'
  | 'reading_literacy'
  | 'math'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'geography'
  | 'world_history'
  | 'kazakh_literature'
  | 'russian_literature'
  | 'foreign_language'
  | 'law'
  | 'informatics';

export interface ExamSubject {
  id: MockSubjectId;
  name: string;
  shortName: string;
  isMandatory: boolean;
  defaultQuestionCount: number;
  maxScore: number;
  icon: string;
  color: string;
  description: string;
}

export interface ProfilePairOption {
  id: string;
  name: string;
  subject1: MockSubjectId;
  subject2: MockSubjectId;
  description?: string;
  icon?: string;
}

export interface ExamBlueprintSection {
  subjectId: MockSubjectId;
  subjectName: string;
  questionCount: number;
  order: number;
  isProfile: boolean;
  scoringRule: string;
  maxScore: number;
  difficultyDistribution?: Record<string, number>;
  topicDistribution?: Record<string, number>;
}

export interface ExamBlueprint {
  id: string;
  title: string;
  version: number;
  totalQuestions: number;
  maxScore: number;
  timeLimitMinutes: number;
  isActive: boolean;
  sections: ExamBlueprintSection[];
}

export interface QuestionBankItem {
  id: string;
  subjectId: MockSubjectId;
  topicId?: string;
  topicName?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questionType: 'single' | 'context' | 'multiple';
  questionText: string;
  options: { id: string; text: string }[];
  correctAnswer: string | string[];
  explanation?: string;
  sourceType?: string;
  sourceReference?: string;
  status: 'draft' | 'needs_review' | 'published';
  createdAt?: string;
  createdBy?: string;
  usageCount?: number;
}

export interface ExamAttempt {
  id: string;
  userId: string;
  blueprintId: string;
  title: string;
  createdAt: string;
  completedAt?: string;
  timeLimitMinutes: number;
  remainingSeconds: number;
  status: 'in_progress' | 'completed' | 'abandoned';
  questions: QuestionBankItem[];
  answers: Record<string, { selectedOption: string; isMarked?: boolean }>;
  markedQuestions: Record<string, boolean>;
  profilePairId?: string;
  profilePairName?: string;
  scoreSummary?: ExamScoreSummary;
}

export interface ExamScoreSummary {
  attemptId: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  passedThreshold: boolean;
  subjectScores: Record<string, { score: number; maxScore: number; correctCount: number; totalCount: number }>;
  completedAt: string;
  timeSpentSeconds: number;
}

export interface SourceMaterial {
  id: string;
  title: string;
  subjectId: MockSubjectId;
  content: string;
  uploadedAt: string;
  status?: string;
}

export interface ExamVariant {
  id: string;
  title: string;
  createdAt: string;
  questions: QuestionBankItem[];
  profilePairId?: string;
}
