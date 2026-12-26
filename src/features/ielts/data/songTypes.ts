import type { Bi, Cefr } from '../types';
import type { WordGloss } from './cinema/types';

export interface SongLine {
  section?: string;
  text: string;
  ru?: string;
  kk?: string;
}

export interface Song {
  id: string;
  cefr: Cefr;
  title: string;
  /** Artist name; defaults to 'ҰБТ SQUAD' for original course tracks */
  artist?: string;
  year?: number;
  grammar: Bi;
  about: Bi;
  /** Style line or mood description */
  style: string;
  /** Cover gradient colors [c1, c2] */
  colors?: [string, string];
  /** Official YouTube video/audio ID for full-track playback */
  youtubeId?: string;
  /** Backup embeddable YouTube ID (e.g. Official Audio / Topic upload) */
  altYoutubeId?: string;
  /** Full track duration in seconds */
  durationSec?: number;
  /** Query for public Apple iTunes 30-second audio preview & cover */
  itunesQuery?: string;
  /** Official album/single cover artwork URL (600x600 CDN) */
  artworkUrl?: string;
  /** Official 30-second AAC audio preview URL */
  previewUrl?: string;
  lines: SongLine[];
  /** Key song words/expressions with RU & KZ translations and examples */
  glossary?: WordGloss[];
  /** Start time of each line in seconds, same length as `lines`. */
  times?: number[];
  /** Whether /ielts/songs/<id>.mp3 exists. */
  audio?: boolean;
}
