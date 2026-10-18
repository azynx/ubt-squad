import type { StoryCourse } from '../../../types/story';
import { ENGLISH_EP00 } from './episode00';
export const ENGLISH_ID = 'squad_english';
export const ENGLISH_EPISODE_ID = 'en_ep00_no_words';
export const ENGLISH_COURSE: StoryCourse = {
  id: ENGLISH_ID, title: 'SQUAD ENGLISH', subtitle: 'Первые слова меняют целый мир.', tagline: 'Оригинальная интерактивная история', subjectId: 'english', badge: 'БЕСПЛАТНО', isFree: true,
  seasons: [{ id: 'english_prologue', seasonNumber: 0, title: 'NO WORDS', subtitle: 'Одна встреча. Первый мост.', subjectId: 'english', subjectName: 'English', chapters: [{
    id: ENGLISH_EPISODE_ID, chapterNumber: 0, code: 'EP00', title: 'NO WORDS', subtitle: 'Первый мост', locationName: 'Somewhere in America', iconName: 'BookOpen', topicId: 'english_first_words', learningTarget: 'Понять первые слова через ситуацию', estimatedMinutes: 8, xpReward: 0, isPlayable: true,
    scenes: ENGLISH_EP00.map(scene => ({ id: scene.id, type: 'cinematic', title: scene.title, english: scene })),
  }] }],
};
