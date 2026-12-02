import type { Bi } from '../../types';
import { CARTOON_ITEMS } from './cartoons';
import { FULL_FEATURE_FILMS } from './fullFeatures';
import { KDRAMA_ANIME_ITEMS } from './kdramaAnime';
import { MOVIES_A } from './moviesA';
import { MOVIES_B } from './moviesB';
import type { CinemaCategory, CinemaItem } from './types';

export * from './types';
export { FULL_FEATURE_FILMS };

export const CINEMA_ITEMS: CinemaItem[] = [
  ...FULL_FEATURE_FILMS,
  ...CARTOON_ITEMS,
  ...MOVIES_A,
  ...MOVIES_B,
  ...KDRAMA_ANIME_ITEMS,
];

export const CINEMA_CATEGORIES: Array<{
  id: 'all' | 'full' | CinemaCategory;
  emoji: string;
  label: Bi;
}> = [
  { id: 'full', emoji: '🎞️', label: ['Полные фильмы HD', 'Толық фильмдер HD'] },
  { id: 'all', emoji: '✨', label: ['Все', 'Барлығы'] },
  { id: 'cartoon', emoji: '🧸', label: ['Мультфильмы', 'Мультфильмдер'] },
  { id: 'movie', emoji: '🎬', label: ['Фильмы', 'Фильмдер'] },
  { id: 'kdrama', emoji: '🇰🇷', label: ['K-Дорамы', 'K-Дорамалар'] },
  { id: 'anime', emoji: '🌸', label: ['Аниме', 'Аниме'] },
];

export const cinemaCountByCategory = (cat: 'all' | 'full' | CinemaCategory) =>
  cat === 'all'
    ? CINEMA_ITEMS.length
    : cat === 'full'
      ? CINEMA_ITEMS.filter((item) => item.isFullFeature).length
      : CINEMA_ITEMS.filter((item) => item.category === cat).length;
