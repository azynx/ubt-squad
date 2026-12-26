export interface AliQuestionOption {
  id: string;
  text: string;
}

export interface AliQuestion {
  id: string; // e.g. "10_1_1"
  q: string;
  options: string[];
  correct: number; // 0, 1, 2, 3
  why: string;
  isBonus?: boolean;
}

export interface AliFlashcard {
  front: string;
  back: string;
  hint?: string;
}

export interface AliLesson {
  id: string; // e.g. "10_p1_2"
  grade: number; // 10 or 11
  paragraphNumber: string; // "§1-2"
  title: string;
  icon: string;
  pathPosition: number;
  konspekt: string;
  keyFacts: string[];
  flashcards: AliFlashcard[];
  questions: AliQuestion[];
  feynmanTask: {
    prompt: string;
    requiredKeywords: string[];
    rubricCriteria?: string[];
    sampleAnswer?: string;
  };
  xpReward?: number;
  xp: {
    read: number;
    flashcards: number;
    test: number;
    feynman: number;
    perfectBonus: number;
  };
}

export interface AliMistakeItem {
  id: string;
  questionId: string;
  grade?: number;
  lessonId: string;
  lessonTitle: string;
  q: string;
  options: string[];
  userAnswerIndex: number;
  correctAnswerIndex: number;
  why: string;
  timestamp?: string;
  stage: number; // 0=1 day, 1=3 days, 2=7 days, 3=14 days, 4=30 days, 5=mastered
  nextReviewDate: string; // ISO string
  resolved: boolean;
}

export interface StudyMethod {
  id: string;
  title: string;
  subtitle: string;
  category: 'university' | 'cognitive' | 'productivity' | 'memory';
  icon: string;
  badge: string;
  description: string;
  howToUseInAliCourse: string;
  toolType: 'pomodoro' | 'blurting' | 'cornell' | 'active_recall' | 'spaced_calc' | 'feynman_guide' | 'mindmap_tips' | 'sq3r_checker' | 'interleaving_planner' | 'pareto_selector';
}
