export type ChapterStatus = 'locked' | 'available' | 'in_progress' | 'completed' | 'proven' | 'mastered';

export type SceneType =
  | 'story'
  | 'dialogue'
  | 'micro_lesson'
  | 'question'
  | 'decision'
  | 'visual_explanation'
  | 'checkpoint'
  | 'teaser';

export interface StoryCharacter {
  id: string;
  name: string;
  title: string;
  role: 'companion' | 'mentor' | 'ai' | 'cadet' | 'rival' | 'boss';
  avatarEmoji: string;
  badgeColor: string;
  avatarBg: string;
}

export interface StoryChoice {
  id: string;
  label: string;
  consequenceText?: string;
  isCorrectBranch?: boolean;
  nextSceneId?: string;
}

export interface MicroLessonCard {
  title: string;
  concept: string;
  formula?: string;
  explanation: string;
  diagramNote?: string;
  example: string;
}

export interface StoryQuestion {
  id: string;
  prompt: string;
  options: {
    id: string;
    text: string;
    isCorrect: boolean;
    misconceptionFeedback?: string;
  }[];
  explanation: string;
  hint?: string;
  formulaHint?: string;
  correctConsequence: string;
  wrongConsequence: string;
  systemRestorationSignal: string;
}

export interface StoryScene {
  id: string;
  type: SceneType;
  title?: string;
  locationName?: string;
  backgroundMood?: 'crisis' | 'alert' | 'lab' | 'transit' | 'core' | 'calm';
  narration?: string[];
  characterId?: string;
  speakerText?: string;
  choices?: StoryChoice[];
  microLesson?: MicroLessonCard;
  question?: StoryQuestion;
  nextSceneId?: string;
  isCheckpoint?: boolean;
}

export interface StoryChapter {
  id: string;
  chapterNumber: number;
  code: string;
  title: string;
  subtitle: string;
  locationName: string;
  iconName: string;
  topicId: string;
  learningTarget: string;
  estimatedMinutes: number;
  xpReward: number;
  isPlayable: boolean;
  isBoss?: boolean;
  bossName?: string;
  scenes: StoryScene[];
}

export interface StorySeason {
  id: string;
  seasonNumber: number;
  title: string;
  subtitle: string;
  subjectId: string;
  subjectName: string;
  chapters: StoryChapter[];
}

export interface StoryCourse {
  id: string;
  title: string;
  subtitle: string;
  tagline: string;
  subjectId: string;
  badge: string;
  isFree: boolean;
  seasons: StorySeason[];
}

export interface UserStoryProgress {
  userId: string;
  courseId: string;
  seasonId: string;
  currentChapterId: string;
  completedChapterIds: string[];
  chapterStates: Record<string, {
    status: ChapterStatus;
    score?: number;
    completedAt?: string;
    lastSceneId?: string;
  }>;
  totalXpEarned: number;
  startedAt: string;
  lastPlayedAt: string;
  soundEnabled?: boolean;
}
