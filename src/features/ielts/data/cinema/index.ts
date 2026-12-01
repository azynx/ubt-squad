import type { Bi } from '../../types';
import { CARTOON_ITEMS } from './cartoons';
import { KDRAMA_ANIME_ITEMS } from './kdramaAnime';
import { MOVIES_A } from './moviesA';
import { MOVIES_B } from './moviesB';
import type { CinemaCategory, CinemaItem } from './types';

export * from './types';

export const CINEMA_ITEMS: CinemaItem[] = [
  ...CARTOON_ITEMS,
  ...MOVIES_A,
  ...MOVIES_B,
  ...KDRAMA_ANIME_ITEMS,
];

export const CINEMA_CATEGORIES: Array<{
  id: 'all' | CinemaCategory;
  emoji: string;
  label: Bi;
}> = [
  { id: 'all', emoji: '✨', label: ['Всё', 'Барлығы'] },
  { id: 'cartoon', emoji: '🧸', label: ['Мультфильмы', 'Мультфильмдер'] },
  { id: 'movie', emoji: '🎬', label: ['Фильмы', 'Фильмдер'] },
  { id: 'kdrama', emoji: '🇰🇷', label: ['K-Дорамы', 'K-Дорамалар'] },
  { id: 'anime', emoji: '🌸', label: ['Аниме', 'Аниме'] },
];

export const cinemaCountByCategory = (cat: 'all' | CinemaCategory) =>
  cat === 'all' ? CINEMA_ITEMS.length : CINEMA_ITEMS.filter((item) => item.category === cat).length;
