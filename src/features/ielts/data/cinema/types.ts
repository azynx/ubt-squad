// Shared types for IELTS Cinema, Cartoons, K-Dramas & Anime Studio.
import type { Bi, Cefr } from '../../types';

export type CinemaCategory = 'cartoon' | 'movie' | 'kdrama' | 'anime';

export interface WordGloss {
  /** Base English word or expression (e.g. "figure out", "brave", "meanwhile") */
  en: string;
  /** Short part of speech label: noun, verb, adj, adv, phrase, idiom, phrasal */
  pos: string;
  /** Russian translation */
  ru: string;
  /** Kazakh translation */
  kk: string;
  /** Natural English example sentence */
  example: string;
  /** Optional short IELTS Speaking / Writing usage note (bilingual [ru, kk] or string) */
  ieltsTip?: string;
}

export interface CinemaLine {
  /** Voice slot for multi-voice speech synthesis: A, B, or N (narrator) */
  who: 'A' | 'B' | 'N';
  /** Character display name */
  speaker: string;
  /** Display timestamp in the scene, e.g. "0:04" */
  time: string;
  /** English subtitle line */
  en: string;
  /** Russian subtitle line */
  ru: string;
  /** Kazakh subtitle line */
  kk: string;
}

export interface CinemaQuizQ {
  question: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  why: Bi;
}

export interface CinemaItem {
  id: string;
  category: CinemaCategory;
  title: string;
  /** Localized Russian & Kazakh display title, e.g. ['Зверополис', 'Аңдар шаһары'] */
  localTitle: Bi;
  /** Official theatrical/series poster URL (fast resized CDN image) */
  posterUrl: string;
  /** Original non-English title for K-Dramas or Anime, e.g. "오징어 게임" */
  originalTitle?: string;
  year: number;
  accent: 'US' | 'UK' | 'Global';
  cefr: Cefr;
  ieltsTopic: Bi;
  sceneTitle: Bi;
  synopsis: Bi;
  /** Warm pastel poster palette: [baseBg, accentShape, inkOrHighlight] */
  palette: [string, string, string];
  /** Poster emblem emoji / icon hint */
  motif: string;
  /** Official trailer or famous clip YouTube ID */
  youtubeId: string;
  /** Fallback YouTube search query */
  youtubeQuery: string;
  /** 8-10 natural English dialogue lines with RU & KZ translations */
  lines: CinemaLine[];
  /** 8-12 key vocabulary / expressions from this scene */
  glossary: WordGloss[];
  /** 3 interactive comprehension / vocabulary questions */
  quiz: [CinemaQuizQ, CinemaQuizQ, CinemaQuizQ];
}
