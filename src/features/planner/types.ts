export type PlannerLanguage = 'kk' | 'ru';
export const EVENT_CATEGORIES = ['study', 'school', 'homework', 'tutoring', 'sport', 'rest', 'personal', 'unavailable'] as const;
export type EventCategory = typeof EVENT_CATEGORIES[number];
export interface SelectedSubject { id: string; name: string }
export interface Goal { targetScore?: number; examDate?: string; personal?: string }
export interface StudyAvailability { date: string; minutes: number }
export interface PlannerEvent {
  id: string; title: string; date: string; startMinute: number; duration: number;
  category: EventCategory; blocksStudy: boolean; subject?: SelectedSubject;
  topic?: string; questionTarget?: number; reason?: string;
  source: 'user' | 'system'; sourceTaskId?: string; completedAt?: string;
}
export interface DailyPlan { date: string; tasks: PlannerEvent[] }
export interface LearningInsight {
  subject: SelectedSubject; topic: string; correct: number; answered: number;
  observedAt: string; evidenceIds: string[];
}
/** Supplied by an authenticated evidence adapter; never inferred from XP or checkboxes. */
export interface PerformanceEvidence {
  id: string; kind: 'diagnostic' | 'mock_unt'; completedAt: string;
  fullExam?: boolean; score?: number; maxScore?: number;
}
export interface LearningInsights { topics: LearningInsight[]; evidence: PerformanceEvidence[] }
export interface PlannerInputs {
  ownerId: string; selectedSubjects: SelectedSubject[]; dailyPlan?: DailyPlan;
  availability?: StudyAvailability[]; examDate?: string; goal?: Goal;
  learningInsights?: LearningInsights;
}
export interface PlannerAdapter {
  read(ownerId: string): Promise<PlannerInputs>;
  startTask?(task: PlannerEvent): Promise<void>;
}
export interface FocusRecord { id: string; taskId: string; date: string; seconds: number }
export interface PlannerState {
  version: 1; events: PlannerEvent[]; goal: Goal; availability: StudyAvailability[];
  focus: FocusRecord[]; language: PlannerLanguage; hiddenTaskIds: string[]; goalConfigured: boolean;
}
export type PlannerIssue = 'invalid' | 'unavailable' | 'overlap' | 'budget';
