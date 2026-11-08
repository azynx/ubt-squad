import type { VideoLesson } from '../types';

// Free YouTube lessons per official topic code. Every id was checked with youtube.com/oembed
// (title and channel below are what oembed returned on checkedOn).
export const HISTORY_VIDEOS: Record<string, VideoLesson[]> = {};
