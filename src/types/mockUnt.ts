export type MockSubjectId =
  | 'history'
  | 'math_literacy'
  | 'reading_literacy'
  | 'math'
  | 'physics'
  | 'cs'
  | 'biology'
  | 'chemistry'
  | 'geography'
  | 'world_history'
  | 'kazakh_lang'
  | 'english'
  | 'law';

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

export interface BlueprintSection {
  subjectId: MockSubjectId;
  subjectName: string;
  questionCount: number;
  order: number;
  isProfile?: boolean;
  profileSlot?: 1 | 2;
  scoringRule: 'single_1pt' | 'context_1pt' | 'multi_2pt';
  maxScore: number;
  difficultyDistribution?: {
    easy: number;
    medium: number;
    hard: number;
  };
  topicDistribution?: Record<string, number>;
}

export interface ExamBlueprint {
  id: string;
  title: string;
  version: number;
  totalQuestions: number;
  maxScore: number;
  timeLimitMinutes: number; // e.g. 240 min = 4 hours
  isActive: boolean;
  sections: BlueprintSection[];
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionOption {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  text: string;
}

export interface QuestionBankItem {
  id: string;
  questionText: string;
  options: QuestionOption[];
  correctAnswer: 'A' | 'B' | 'C' | 'D' | 'E';
  explanation: string;
  subjectId: MockSubjectId;
  topicId: string;
  topicName: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questionType: 'single' | 'context' | 'multiple';
  sourceType: 'source_extracted' | 'ai_generated' | 'official_sample';
  sourceMaterialId?: string;
  sourceReference?: string; // e.g. "ҰБТ форматына бейімделген пробный нұсқа"
  status: 'draft' | 'needs_review' | 'reviewed' | 'published' | 'archived';
  reviewNote?: string;
  createdAt: string;
  createdBy: string;
  usageCount: number;
  lastUsedAt?: string;
}

export interface SourceMaterial {
  id: string;
  title: string;
  subjectId: MockSubjectId;
  topicName?: string;
  sourceType: 'pdf' | 'txt' | 'docx' | 'image' | 'sample_test' | 'spec';
  yearOrVersion?: string;
  rawTextSnippet?: string;
  rawTextLength?: number;
  questionsExtractedCount?: number;
  status: 'uploaded' | 'parsed' | 'error';
  errorMessage?: string;
  createdAt: string;
  createdBy: string;
}

export interface ExamVariant {
  id: string;
  variantNumber: number;
  title: string;
  blueprintId: string;
  blueprintVersion: number;
  profileCombinationKey: string; // e.g. "math_cs" or "biology_chemistry"
  profileSubjectNames: string;
  totalQuestions: number;
  maxScore: number;
  timeLimitMinutes: number;
  questionIds: string[];
  createdAt: string;
  createdBy: string;
  usageCount: number;
  isPublished: boolean;
}

export interface ExamSubjectScore {
  // Optional so result views can spread a row after their own subjectId key.
  subjectId?: MockSubjectId;
  subjectName: string;
  score: number;
  maxScore: number;
  correctCount: number;
  totalCount: number;
  percentage: number;
}

export interface WeakTopicItem {
  topicName: string;
  subjectId: MockSubjectId;
  subjectName: string;
  totalQuestions: number;
  wrongCount: number;
  accuracyPercentage: number;
  courseTabLink?: string;
}

export interface ExamScoreSummary {
  totalScore: number;
  maxScore: number;
  percentage: number;
  passedThreshold: boolean;
  subjectScores: Record<string, ExamSubjectScore>;
  weakTopics: WeakTopicItem[];
}

export interface ExamAttempt {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  variantId?: string;
  variantTitle: string;
  /** Older local attempts stored the title here. */
  title?: string;
  blueprintVersion?: number;
  mode?: 'standard' | 'random' | 'subject' | 'saved_variant';
  subjectFilterId?: MockSubjectId;
  profileSubjects: {
    slot1: MockSubjectId;
    slot2: MockSubjectId;
  };
  startedAt: string;
  expiresAt?: string;
  timeLimitMinutes: number;
  remainingSeconds: number;
  isCompleted: boolean;
  completedAt?: string;
  answers: Record<string, { selectedOption: string; isMarked?: boolean; answeredAt?: string }>;
  markedQuestions: Record<string, boolean>;
  score?: ExamScoreSummary;
  timeSpentSeconds?: number;
  questions: QuestionBankItem[];
}

export interface ProfilePairOption {
  key: string;
  slot1: MockSubjectId;
  slot2: MockSubjectId;
  title: string;
  specialties: string;
}
