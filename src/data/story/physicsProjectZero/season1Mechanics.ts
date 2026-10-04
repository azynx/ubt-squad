import { StorySeason, StoryChapter } from '../../../types/story';
import { PROLOGUE_CHAPTER } from './chapters/prologue';
import { CHAPTER_01 } from './chapters/chapter01';
import { CHAPTER_02 } from './chapters/chapter02';

// Chapters 03 to 09 definitions for the interactive Season Map
const UPCOMING_CHAPTERS: StoryChapter[] = [
  {
    id: 'ch_03_acceleration',
    chapterNumber: 3,
    code: 'CH-03',
    title: 'Қуғын',
    subtitle: 'Үдеу және теңайнымалы қозғалыс',
    locationName: 'NEXUS • Үдеу Дистрикті',
    iconName: 'Activity',
    topicId: 'acceleration',
    learningTarget: 'Үдеу векторы, жылдамдық теңдеуі (v = v₀ + at), жүрілген жол',
    estimatedMinutes: 7,
    xpReward: 70,
    isPlayable: false,
    scenes: []
  },
  {
    id: 'ch_04_newton',
    chapterNumber: 4,
    code: 'CH-04',
    title: 'Күштер қақтығысы',
    subtitle: 'Ньютонның I, II, III заңдары',
    locationName: 'NEXUS • Ньютон Мұнарасы',
    iconName: 'ShieldAlert',
    topicId: 'newton_laws',
    learningTarget: 'Инерция, масса, күштердің теңәсерлісі, әсер мен қарсы әсер',
    estimatedMinutes: 8,
    xpReward: 80,
    isPlayable: false,
    scenes: []
  },
  {
    id: 'ch_05_forces',
    chapterNumber: 5,
    code: 'CH-05',
    title: 'Құлайтын көпір',
    subtitle: 'Ауырлық, серпімділік және үйкеліс күштері',
    locationName: 'NEXUS • Күштер Көпірі',
    iconName: 'Layers',
    topicId: 'forces',
    learningTarget: 'F = mg, Гук заңы F = kx, Үйкеліс F = μN',
    estimatedMinutes: 8,
    xpReward: 80,
    isPlayable: false,
    scenes: []
  },
  {
    id: 'ch_06_energy',
    chapterNumber: 6,
    code: 'CH-06',
    title: 'Энергия ядросы',
    subtitle: 'Механикалық жұмыс, қуат және сақталу заңы',
    locationName: 'NEXUS • Орталық Энергия Ядросы',
    iconName: 'Flame',
    topicId: 'work_energy',
    learningTarget: 'A = Fs cos α, Кинетикалық және потенциалдық энергия, E_толық = const',
    estimatedMinutes: 9,
    xpReward: 90,
    isPlayable: false,
    scenes: []
  },
  {
    id: 'ch_07_momentum',
    chapterNumber: 7,
    code: 'CH-07',
    title: 'Соқтығыс',
    subtitle: 'Дене импульсі және импульстің сақталу заңы',
    locationName: 'NEXUS • Соқтығысу Полигоны',
    iconName: 'Cpu',
    topicId: 'momentum',
    learningTarget: 'p = mv, Серпімді және серпімсіз соқтығыстар, реактивті қозғалыс',
    estimatedMinutes: 9,
    xpReward: 90,
    isPlayable: false,
    scenes: []
  },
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
    CHAPTER_01,
    CHAPTER_02,
    ...UPCOMING_CHAPTERS
  ]
};
