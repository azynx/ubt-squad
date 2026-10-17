export interface VideoLesson {
  id: string;
  subjectId: string;
  title: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  duration?: string;
  order?: number;
  category?: string;
  topicId?: string;
  [key: string]: any;
}

export type VideoCategory = string;
export const VIDEO_CATEGORIES: string[] = ['theory', 'practice', 'exam_review'];
export const EXISTING_COURSES = [
  { id: 'history', name: 'Қазақстан тарихы' },
  { id: 'math_literacy', name: 'Математикалық сауаттылық' },
  { id: 'alinur_djt', name: 'Дүниежүзі тарихы' }
];

export interface VideoProgress {
  lessonId: string;
  completed: boolean;
  lastPositionSeconds: number;
}

export function extractYouTubeVideoId(url: string): string | null {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return match ? match[1] : null;
}

export const parseYouTubeVideoId = extractYouTubeVideoId;

export function getYouTubeEmbedUrl(videoIdOrUrl: string): string {
  const id = extractYouTubeVideoId(videoIdOrUrl) || videoIdOrUrl;
  return `https://www.youtube.com/embed/${id}`;
}

export async function fetchYouTubeMetadata(videoId: string) {
  return { title: `Видео сабақ: ${videoId}`, duration: '15:00' };
}

export async function fetchAllVideoLessons(): Promise<VideoLesson[]> {
  return [];
}

export async function fetchSubjectVideoLessons(_subjectId: string): Promise<VideoLesson[]> {
  return [];
}

export async function fetchVideosForTopic(_topicId: string, _subjectId?: string): Promise<VideoLesson[]> {
  return [];
}

export async function saveVideoLesson(_lesson: Partial<VideoLesson>): Promise<void> {}
export async function deleteVideoLesson(_lessonId: string): Promise<void> {}
export async function reorderVideoLessons(_lessons: VideoLesson[]): Promise<void> {}
export function getExistingTopics(_subjectId: string): { id: string; name: string }[] { return []; }

export async function getUserVideoProgress(_userId: string, _lessonId: string): Promise<VideoProgress | null> {
  return null;
}

export async function saveUserVideoProgress(_userId: string, _lessonId: string, _progress: any): Promise<void> {}
