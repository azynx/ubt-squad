export type StoryMetric = string;
export type StoryWorld = string;

export interface StoryControl {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step?: number;
}

export interface StorySimulation {
  world: StoryWorld;
  model: string;
  metric: StoryMetric;
  metricLabel: string;
  unit: string;
  formula: string;
  values: Record<string, number>;
  controls: StoryControl[];
  note?: string;
  [key: string]: any;
}

export interface StoryProof {
  kind: string;
  metric?: StoryMetric;
  prompt: string;
  unit?: string;
  [key: string]: any;
}

export interface StoryCharacter {
  id: string;
  name: string;
  title: string;
  role: string;
  avatarEmoji: string;
  badgeColor: string;
  avatarBg: string;
  [key: string]: any;
}

export interface StoryScene {
  id: string;
  type?: string;
  title?: string;
  isCheckpoint?: boolean;
  chronicle?: any;
  fallingBridge?: any;
  momentum?: any;
  energyCore?: any;
  forceCollision?: any;
  theChase?: any;
  lostDrone?: any;
  runawayTrain?: any;
  [key: string]: any;
}

export interface StoryChapter {
  id: string;
  title: string;
  subtitle?: string;
  xpReward: number;
  isPlayable: boolean;
  scenes: StoryScene[];
  [key: string]: any;
}

export interface StorySeason {
  id: string;
  title: string;
  chapters: StoryChapter[];
  [key: string]: any;
}

export interface StoryCourse {
  id: string;
  title: string;
  subtitle?: string;
  tagline?: string;
  subjectId: string;
  badge?: string;
  isFree?: boolean;
  seasons: StorySeason[];
  [key: string]: any;
}

export interface UserStoryProgress {
  userId: string;
  courseId: string;
  seasonId: string;
  currentChapterId: string;
  completedChapterIds: string[];
  totalXpEarned: number;
  startedAt: string;
  lastPlayedAt: string;
  soundEnabled: boolean;
  chapterStates: Record<string, any>;
}
