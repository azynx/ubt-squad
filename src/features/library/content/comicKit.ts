import type { Bilingual, CastId, ComicBubble } from './types';

/** Shared by the recap comics of parts III–VIII. */
export const t = (kk: string, ru: string): Bilingual => ({ kk, ru });
export const say = (who: CastId, kk: string, ru: string, kind?: ComicBubble['kind']): ComicBubble => ({ who, say: t(kk, ru), kind });
