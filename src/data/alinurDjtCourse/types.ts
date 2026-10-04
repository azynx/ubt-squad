export type HistoricalPeriodId = 'ancient' | 'medieval' | 'modern' | 'contemporary';

export interface DjtQuestionOption {
  id: string;
  text: string;
}

export type DjtQuestionType = 'multiple_choice' | 'chronology' | 'true_false';

export interface DjtQuestion {
  id: string;
  type: DjtQuestionType;
  q: string;
  options: string[];
  correct: number | number[]; // index or array of ordered indices for chronology
  explanation: string;
  historicalPeriod: HistoricalPeriodId;
  points?: number;
}

export interface DjtFlashcard {
  id: string;
  front: string; // Date, personality, or treaty name
  back: string;  // Detailed event, significance, key fact
  period: HistoricalPeriodId;
  category: 'date' | 'person' | 'treaty' | 'term' | 'civilization';
  mnemonicHint?: string;
}

export interface DjtLessonNode {
  id: string; // e.g. "ancient_1"
  unitNumber: number;
  periodId: HistoricalPeriodId;
  periodTitle: string;
  title: string;
  shortDesc: string;
  icon: string;
  estimatedMinutes: number;
  xpReward: number;
  
  // Concise summary before quiz
  konspekt: {
    summary: string;
    keyPoints: string[];
    datesAndEvents: Array<{ date: string; event: string }>;
    ubtTraps: string[]; // ҰБТ-да жиі кездесетін қателер мен тұзақтар
  };
  
  flashcards: DjtFlashcard[];
  questions: DjtQuestion[];
}

export interface DjtHistoricalPeriod {
  id: HistoricalPeriodId;
  order: number;
  title: string;
  kazakhTitle: string;
  timeframe: string;
  description: string;
  badgeColor: string;
  iconName: string;
  accentGradient: string;
  lessons: DjtLessonNode[];
}

export interface DjtUserProgress {
  completedLessons: Record<string, {
    completed: boolean;
    stars: number; // 1, 2, or 3 stars
    score: number;
    completedAt: string;
    xpEarned: number;
  }>;
  hearts: number; // 0 to 5
  lastHeartRegenTime: number;
  streakDays: number;
  totalXp: number;
  masteredFlashcardIds: string[];
}
