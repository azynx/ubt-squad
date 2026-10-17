import { UserStoryProgress } from '../types/story';

export function createDefaultStoryProgress(userId: string, courseId: string): UserStoryProgress {
  return {
    userId,
    courseId,
    seasonId: 'season_1',
    currentChapterId: '',
    completedChapterIds: [],
    totalXpEarned: 0,
    startedAt: new Date().toISOString(),
    lastPlayedAt: new Date().toISOString(),
    soundEnabled: true,
    chapterStates: {},
  };
}

export async function loadStoryProgress(userId: string, courseId: string): Promise<UserStoryProgress> {
  try {
    const raw = localStorage.getItem(`story_progress_${userId}_${courseId}`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return createDefaultStoryProgress(userId, courseId);
}

export function hasPendingStoryCompletion(): boolean {
  return false;
}

export function markStoryCompletionPending(_chapterId?: string): void {}

export async function saveSceneProgress(
  userId: string,
  courseId: string,
  chapterId: string,
  sceneId: string,
  state?: any
): Promise<void> {
  try {
    const progress = await loadStoryProgress(userId, courseId);
    progress.chapterStates[chapterId] = {
      ...progress.chapterStates[chapterId],
      lastSceneId: sceneId,
      ...state,
    };
    progress.lastPlayedAt = new Date().toISOString();
    localStorage.setItem(`story_progress_${userId}_${courseId}`, JSON.stringify(progress));
  } catch {}
}

export async function completeChapter(
  userId: string,
  courseId: string,
  chapterId: string,
  xpEarned: number = 0
): Promise<UserStoryProgress> {
  const progress = await loadStoryProgress(userId, courseId);
  if (!progress.completedChapterIds.includes(chapterId)) {
    progress.completedChapterIds.push(chapterId);
    progress.totalXpEarned += xpEarned;
  }
  progress.lastPlayedAt = new Date().toISOString();
  try {
    localStorage.setItem(`story_progress_${userId}_${courseId}`, JSON.stringify(progress));
  } catch {}
  return progress;
}

export async function recordStoryQuestionAttempt(
  _userId: string,
  _questionId: string,
  _isCorrect: boolean
): Promise<void> {}
