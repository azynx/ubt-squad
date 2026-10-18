import { FORCE_COLLISION_CHAPTER } from './chapters/forceCollision';
import { StorySeason, StoryChapter } from '../../../types/story';
import { PROLOGUE_CHAPTER } from './chapters/prologue';
import { LOST_DRONE_CHAPTER } from './chapters/lostDrone';
import { RUNAWAY_TRAIN_CHAPTER } from './chapters/runawayTrain';
import { THE_CHASE_CHAPTER } from './chapters/theChase';
import { FALLING_BRIDGE_CHAPTER } from './chapters/fallingBridge';
import { MOMENTUM_LAST_IMPACT_CHAPTER } from './chapters/momentumLastImpact';
import { HEART_OF_NEXUS_CHAPTER } from './chapters/heartOfNexus';
import { MECHANICS_PLAYABLE_CHAPTERS } from './mechanicsMissions';

// Ghost Trial and Final Boss remain reserved map nodes; no playable scenes.
const UPCOMING_CHAPTERS: StoryChapter[] = [
  {
    id: 'ch_08_ghost_trial',
    chapterNumber: 8,
    code: 'CH-08',
    title: 'Өткендегі өзің',
    subtitle: 'GHOST TRIAL — Қателер мен сынақтар лабиринті',
    locationName: 'NEXUS • Елес Палатасы',
    iconName: 'Ghost',
    topicId: 'ghost_trial',
    learningTarget: 'Бұрын жіберілген қателерді жою және синтетикалық серіктеспен дуэль',
    estimatedMinutes: 10,
    xpReward: 100,
    isPlayable: false,
    scenes: []
  },
  {
    id: 'ch_09_final_boss',
    chapterNumber: 9,
    code: 'CH-09',
    title: 'THE LAW BREAKER',
    subtitle: 'Механика Заңдарын Қорғаушылар Шайқасы',
    locationName: 'NEXUS • Басты Физикалық Ядро (Core 0)',
    iconName: 'Skull',
    topicId: 'mechanics_boss',
    learningTarget: 'Бүкіл механика бөлімін толық дәлелдеу және қаланы құтқару',
    estimatedMinutes: 15,
    xpReward: 200,
    isPlayable: false,
    isBoss: true,
    bossName: 'THE LAW BREAKER',
    scenes: []
  }
];

export const SEASON_1_MECHANICS: StorySeason = {
  id: 'season_01_mechanics',
  seasonNumber: 1,
  title: 'МЕХАНИКА',
  subtitle: 'Физикалық заңдарды қайта жаңғырту',
  subjectId: 'physics',
  subjectName: 'Физика',
  chapters: [
    PROLOGUE_CHAPTER,
    ...MECHANICS_PLAYABLE_CHAPTERS.map(chapter => {
      switch (chapter.id) {
        case 'ch_01_motion': return LOST_DRONE_CHAPTER;
        case 'ch_02_velocity': return RUNAWAY_TRAIN_CHAPTER;
        case 'ch_03_acceleration': return THE_CHASE_CHAPTER;
        case 'ch_04_newton': return FORCE_COLLISION_CHAPTER;
        case 'ch_05_forces': return FALLING_BRIDGE_CHAPTER;
        case 'ch_06_energy': return HEART_OF_NEXUS_CHAPTER;
        case 'ch_07_momentum': return MOMENTUM_LAST_IMPACT_CHAPTER;
        default: return chapter;
      }
    }),
    ...UPCOMING_CHAPTERS
  ]
};
