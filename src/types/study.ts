import type { StudyLanguage } from "../data/study/subjectCatalog";
export type DeclaredLevel = "beginner" | "intermediate" | "confident";
export interface StudyProfile {
  version: 1;
  userId: string;
  language: StudyLanguage;
  configurationId: string;
  targetScore: number;
  examDate: string;
  studyDaysPerWeek: number;
  availableMinutesPerDay: number;
  profileSubjectIds: string[];
  selfAssessedLevels: Record<string, DeclaredLevel>;
  updatedAt: string;
}
export type EvidenceStrength =
  | "no_data"
  | "insufficient"
  | "preliminary"
  | "stronger";
export interface AttemptEvidence {
  id: string;
  userId: string;
  subjectId: string;
  questionId?: string;
  topicId?: string;
  topicName?: string;
  correct: boolean;
  createdAt: string;
  responseTimeMs?: number;
  source?: string;
}
export interface TopicInsight {
  topicId: string;
  topicName: string;
  attempts: number;
  uniqueQuestions: number;
  correctCount: number;
  accuracy: number | null;
  averageResponseTimeMs: number | null;
  evidence: EvidenceStrength;
  recurringMistakes: number;
  needsPractice: boolean;
  recentTrend: number | null;
}
export interface SubjectInsight extends TopicInsight {
  subjectId: string;
  questionBankAvailable: boolean;
  topics: TopicInsight[];
}
export interface StudyTask {
  subjectId: string;
  topicId?: string;
  topicName?: string;
  questionTarget: number;
  questionsCompleted: number;
  studyMinutesTarget: number;
  studyMinutesCompleted: number;
  source: "initial" | "declared_level" | "evidence";
  reason: Record<StudyLanguage, string>;
  evidenceAttempts: number;
  additionalMinutes: number;
}
export interface StudyPlanDay {
  date: string;
  kind: "initial" | "adapted";
  tasks: StudyTask[];
  totalMinutes: number;
  isStudyDay: boolean;
}
export interface StudySessionEvidence {
  id: string;
  userId: string;
  subjectId?: string;
  durationMinutes: number;
  timestamp: string;
}
export interface RealMockScore {
  id: string;
  completedAt: string;
  score: number;
  maxScore: number;
  subjectIds: string[];
}
export interface StudySnapshot {
  profile: StudyProfile | null;
  events: AttemptEvidence[];
  sessions: StudySessionEvidence[];
  mockScores: RealMockScore[];
  partial: boolean;
}
