import { ANIME_ART } from './animeArt';

/**
 * The anime avatars a student picks from. They have no names: everyone writes their own name.
 * A profile stores the picture itself (a data URL, like an uploaded photo), so avatars picked
 * earlier keep showing even when this list changes.
 */
export interface AnimeAvatar {
  id: string;
  /** Square portrait: this is what a profile stores. */
  src: string;
}

export const ANIME_AVATARS: AnimeAvatar[] = ANIME_ART.map((src, i) => ({ id: `anime-${i + 1}`, src }));

export const DEFAULT_ANIME_AVATAR = ANIME_AVATARS[0].src;

export const isImageAvatar = (avatar?: string): boolean =>
  typeof avatar === 'string' && /^(data:image|https?:\/\/|\/assets|\/curator_ali)/.test(avatar);

/** Old emoji avatars stay stored; they just show as an avatar picked steadily from the name. */
export function animeFallback(seed = ''): string {
  let x = 0;
  for (let i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) >>> 0;
  return ANIME_AVATARS[x % ANIME_AVATARS.length].src;
}
