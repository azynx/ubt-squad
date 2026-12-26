import { StoryCourse } from '../../../types/story';
import { SEASON_1_MECHANICS } from './season1Mechanics';

export const PHYSICS_PROJECT_ZERO_COURSE: StoryCourse = {
  id: 'physics_project_zero',
  title: 'PHYSICS: PROJECT ZERO',
  subtitle: 'Физиканы оқыма. Оқиғаның ішінде өмір сүр.',
  tagline: '2147 жыл. Қозғалысын жоғалтқан NEXUS қаласының заңдарын қалпына келтір.',
  subjectId: 'physics',
  badge: 'ТЕГІН',
  isFree: true,
  seasons: [
    SEASON_1_MECHANICS
  ]
};
