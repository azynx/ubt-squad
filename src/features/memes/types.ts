export type MemeMood = 'wrong' | 'right' | 'any';

export interface MemeImage {
  id: string;
  /** A small WebP as a data URL (text, so it syncs everywhere). */
  src: string;
  w: number;
  h: number;
  mood: MemeMood;
  alt: string;
  /** Contains swearing: only for students who confirmed they are 18+. */
  adult?: boolean;
}
