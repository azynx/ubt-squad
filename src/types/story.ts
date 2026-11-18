import type { ForceBeat } from '../utils/forceCollision';
import type { EpisodeZeroBeat } from '../utils/episodeZero';
// utils/lostDrone is still a stub without this type; switch back to
// `import type { LostDroneBeat } from '../utils/lostDrone'` once it is restored.
type LostDroneBeat = 'signal' | 'search' | 'coordinate' | 'moved' | 'trail' | 'routes' | 'displacement' | 'platform' | 'track' | 'repair' | 'recording' | 'complete';
import type { RunawayBeat } from '../utils/runawayTrain';
import type { ChaseBeat } from '../utils/theChase';
import type { BridgeBeat } from '../utils/fallingBridge';
import type { MomentumBeat } from '../utils/momentum';
import type { EnergyBeat } from '../utils/energyCore';
import type { ChronicleInteraction } from './chronicle';
import type { EnglishScene } from './englishStory';
export type ChapterStatus = 'locked' | 'available' | 'in_progress' | 'completed' | 'proven' | 'mastered';

export type SceneType =
  | 'story'
  | 'dialogue'
  | 'micro_lesson'
  | 'question'
  | 'decision'
  | 'visual_explanation'
  | 'checkpoint'
  | 'teaser'
  | 'cinematic' | 'choice' | 'observation' | 'interactive_simulation'
  | 'calculation' | 'drag_interaction' | 'timeline' | 'evidence'
  | 'character_error' | 'chapter_result' | 'boss_phase';

export type StoryWorld = 'academy' | 'drone' | 'train' | 'pursuit' | 'tower' | 'bridge' | 'core' | 'collision' | 'ghost';
export type StoryMetric = 'relativeSpeed' | 'path' | 'displacement' | 'speed' | 'arrival'
  | 'averageSpeed' | 'closingSpeed' | 'acceleration' | 'finalSpeed' | 'acceleratedPath'
  | 'fallTime' | 'projectileRange' | 'netForce' | 'forceAcceleration' | 'centripetal'
  | 'gravityRatio' | 'weight' | 'support' | 'tension' | 'elastic' | 'friction'
  | 'torque' | 'centerMass' | 'pressure' | 'buoyancy' | 'hydraulicForce' | 'work' | 'power'
  | 'potential' | 'kinetic' | 'energy' | 'efficiency' | 'flowSpeed' | 'pressureDrop'
  | 'momentum' | 'impulseForce' | 'collisionSpeed' | 'recoilSpeed';
export interface StoryControl {
  key: string; label: string; unit: string; min: number; max: number; step: number;
}
export interface StorySimulation {
  world: StoryWorld;
  model: 'frame' | 'path' | 'motion' | 'pursuit' | 'fall' | 'force' | 'circular' | 'gravity'
    | 'bridge' | 'spring' | 'lever' | 'fluid' | 'energy' | 'flow' | 'collision';
  values: Record<string, number>;
  controls: StoryControl[];
  metric: StoryMetric;
  metricLabel: string;
  unit: string;
  formula: string;
  note: string;
}
export type StoryProof =
  | { kind: 'numeric'; prompt: string; metric: StoryMetric; unit: string; tolerance?: number }
  | { kind: 'calibrate'; prompt: string; metric: StoryMetric; target: number; tolerance: number }
  | { kind: 'select'; prompt: string; options: { id: string; text: string }[]; answer: string }
  | { kind: 'order'; prompt: string; items: { id: string; text: string }[]; answer: string[] };
export interface StoryMission {
  id: string; title: string; skillIds: string[]; estimatedMinutes: number;
  sceneIds: string[]; checkpoint: boolean;
}
export interface StorySceneState {
  inspected?: string[];
  hintLevel?: number;
  values?: Record<string, number>;
  answer?: string;
  order?: string[];
  explored?: boolean;
  resolved?: boolean;
  attempts?: number;
  mistakes?: number;
}
export type StoryChoiceMemory = Partial<Record<'trustedKai' | 'riskPreference' | 'savedDrone' | 'bridgeApproach' | 'energyStrategy', string>>;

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
  memory?: StoryChoiceMemory;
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
  momentum?: MomentumBeat;
  energyCore?: EnergyBeat;
  english?: EnglishScene;
  fallingBridge?: BridgeBeat;
  forceCollision?: ForceBeat;
  theChase?: ChaseBeat;
  runawayTrain?: RunawayBeat;
  lostDrone?: LostDroneBeat;
  episodeZero?: EpisodeZeroBeat;
  chronicle?: ChronicleInteraction;
  goldenTrain?: 'intro' | 'learn' | 'consequence';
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
  missionId?: string;
  world?: StoryWorld;
  simulation?: StorySimulation;
  proof?: StoryProof;
  successText?: string;
  failureText?: string;
  explanation?: string;
  callback?: { key: keyof StoryChoiceMemory; equals: string; text: string };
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
  missions?: StoryMission[];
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
    choiceMemory?: StoryChoiceMemory;
    sceneStates?: Record<string, StorySceneState>;
    lastCheckpointId?: string;
  }>;
  totalXpEarned: number;
  startedAt: string;
  lastPlayedAt: string;
  soundEnabled?: boolean;
}
