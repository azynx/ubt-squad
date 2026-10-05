import { CHRONICLE_COURSE, CHRONICLE_ID } from '../data/story/chronicle/courseDefinition';
import { apiFetch } from '../lib/apiFetch';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, auth, isFirestoreQuotaExceeded, isQuotaExceededError, setFirestoreQuotaExceeded } from '../lib/firebase';
import { UserStoryProgress, ChapterStatus } from '../types/story';
import { recordQuestionAttempt } from './learningEventService';
import { removeUndefined } from '../utils/firestorePayload';

const DEFAULT_COURSE_ID = 'physics_project_zero';
const DEFAULT_SEASON_ID = 'season_01_mechanics';

type Bookmark = { sceneId: string; patch: Pick<UserStoryProgress['chapterStates'][string], 'sceneStates' | 'choiceMemory' | 'lastCheckpointId'> };
type Outbox = { bookmarks: Record<string, Bookmark>; completions: string[] };
const outboxKey = (uid: string, course: string) => `squad_story_outbox_${uid}_${course}`;
function readOutbox(uid: string, course: string): Outbox {
  try { return JSON.parse(localStorage.getItem(outboxKey(uid, course)) || 'null') || { bookmarks: {}, completions: [] }; }
  catch { return { bookmarks: {}, completions: [] }; }
}
function writeOutbox(uid: string, course: string, outbox: Outbox) {
  localStorage.setItem(outboxKey(uid, course), JSON.stringify(removeUndefined(outbox)));
}
export function hasPendingStoryCompletion(course: string, chapter: string) {
  return readOutbox(auth.currentUser?.uid || 'guest_user', course).completions.includes(chapter);
}
export function markStoryCompletionPending(course: string, chapter: string) {
  const uid = auth.currentUser?.uid || 'guest_user', outbox = readOutbox(uid, course);
  if (!outbox.completions.includes(chapter)) outbox.completions.push(chapter);
  writeOutbox(uid, course, outbox);
}
function overlayBookmarks(progress: UserStoryProgress): UserStoryProgress {
  const outbox = readOutbox(progress.userId, progress.courseId);
  for (const [chapter, bookmark] of Object.entries(outbox.bookmarks)) {
    if (progress.chapterStates[chapter]) progress.chapterStates[chapter] = { ...progress.chapterStates[chapter], ...bookmark.patch, lastSceneId: bookmark.sceneId };
  }
  return progress; // Outbox contains only retryable UI answers; never completion, access or XP.
}

function getLocalProgressKey(userId: string, courseId: string) {
  return `squad_story_progress_${userId}_${courseId}`;
}

/**
 * Creates default progress starting at Prologue
 */
export function createDefaultStoryProgress(userId: string, courseId = DEFAULT_COURSE_ID): UserStoryProgress {
  const now = new Date().toISOString();
  if (courseId === CHRONICLE_ID) {
    const season = CHRONICLE_COURSE.seasons[0];
    return { userId, courseId, seasonId: season.id, currentChapterId: season.chapters[0].id, completedChapterIds: [], chapterStates: Object.fromEntries(season.chapters.map((ch, i) => [ch.id, { status: i ? 'locked' : 'available' }])), totalXpEarned: 0, startedAt: now, lastPlayedAt: now, soundEnabled: false };
  }
  return {
    userId,
    courseId,
    seasonId: DEFAULT_SEASON_ID,
    currentChapterId: 'ch_00_prologue',
    completedChapterIds: [],
    chapterStates: {
      ch_00_prologue: {
        status: 'available',
        lastSceneId: 'sc_00_1'
      },
      ch_01_motion: {
        status: 'locked'
      },
      ch_02_velocity: {
        status: 'locked'
      },
      ch_03_acceleration: {
        status: 'locked'
      },
      ch_04_newton: {
        status: 'locked'
      },
      ch_05_forces: {
        status: 'locked'
      },
      ch_06_energy: {
        status: 'locked'
      },
      ch_07_momentum: {
        status: 'locked'
      },
      ch_08_ghost_trial: {
        status: 'locked'
      },
      ch_09_final_boss: {
        status: 'locked'
      }
    },
    totalXpEarned: 0,
    startedAt: now,
    lastPlayedAt: now,
    soundEnabled: false
  };
}

/**
 * Loads authenticated completion/XP from Firestore and overlays only unsent bookmarks.
 */
export async function loadStoryProgress(courseId = DEFAULT_COURSE_ID): Promise<UserStoryProgress> {
  await auth.authStateReady();
  const currentUid = auth.currentUser?.uid || 'guest_user';
  const progressDocId = `${currentUid}_${courseId}`;

  // 1. Check local cache first for instant rendering
  let cached: UserStoryProgress | null = null;
  try {
    const raw = localStorage.getItem(getLocalProgressKey(currentUid, courseId));
    if (raw) {
      cached = JSON.parse(raw);
    }
  } catch {}

  // History unlocks must come from the backend; local data is only a bookmark cache.
  if (courseId === CHRONICLE_ID && auth.currentUser && isFirestoreQuotaExceeded()) throw new Error('Story progress unavailable');
  // If not logged in or quota exceeded, return local cache or default
  if (!auth.currentUser || isFirestoreQuotaExceeded()) {
    return overlayBookmarks(cached || createDefaultStoryProgress(currentUid, courseId));
  }

  // 2. Fetch from Firestore
  try {
    const docRef = doc(db, 'storyProgress', progressDocId);
    const snap = await getDoc(docRef);

    if (snap.exists()) {
      const raw = snap.data() as UserStoryProgress;
      const defaults = createDefaultStoryProgress(currentUid, courseId);
      const remoteData = { ...defaults, ...raw, chapterStates: { ...defaults.chapterStates, ...raw.chapterStates } };
      // Update local cache
      try {
        localStorage.setItem(getLocalProgressKey(currentUid, courseId), JSON.stringify(remoteData));
      } catch {}
      return overlayBookmarks(remoteData);
    } else {
      // First time player: Initialize in Firestore
      const initial = createDefaultStoryProgress(currentUid, courseId);
      try {
        await setDoc(docRef, initial, { merge: true });
      } catch (writeErr) {
        if (isQuotaExceededError(writeErr)) {
          setFirestoreQuotaExceeded(true);
        }
        if (courseId === CHRONICLE_ID) throw writeErr;
      }
      try {
        localStorage.setItem(getLocalProgressKey(currentUid, courseId), JSON.stringify(initial));
      } catch {}
      return overlayBookmarks(initial);
    }
  } catch (err) {
    if (isQuotaExceededError(err)) {
      setFirestoreQuotaExceeded(true);
    }
    if (courseId === CHRONICLE_ID) throw err;
    console.warn('[StoryProgressService] Firestore read failed, falling back to local progress:', err);
    return overlayBookmarks(cached || createDefaultStoryProgress(currentUid, courseId));
  }
}

/**
 * Saves scene progress (last scene reached inside a chapter)
 */
let bookmarkQueue: Promise<void> = Promise.resolve();
export async function saveSceneProgress(
  courseId: string,
  chapterId: string,
  sceneId: string,
  patch: Pick<UserStoryProgress['chapterStates'][string], 'sceneStates' | 'choiceMemory' | 'lastCheckpointId'> = {},
  requireRemote = false
): Promise<void> {
  await auth.authStateReady();
  const currentUid = auth.currentUser?.uid || 'guest_user';
  if (!(courseId === DEFAULT_COURSE_ID && /^ch_0[0-9]_[a-z_]+$/.test(chapterId)) && !(courseId === CHRONICLE_ID && CHRONICLE_COURSE.seasons[0].chapters.some(ch => ch.id === chapterId && ch.scenes.some(scene => scene.id === sceneId)))) throw new Error('Invalid Story bookmark');
  const pending = readOutbox(currentUid, courseId);
  const bookmark: Bookmark = { sceneId, patch: removeUndefined(patch) };
  pending.bookmarks[chapterId] = bookmark;
  writeOutbox(currentUid, courseId, pending); // Persist BEFORE a read/write can fail.
  const operation = async () => {
    if ((auth.currentUser?.uid || 'guest_user') !== currentUid) throw new Error('Story account changed');
    if (requireRemote && auth.currentUser && isFirestoreQuotaExceeded()) throw new Error('Story bookmark pending quota recovery');
    const progress = await loadStoryProgress(courseId);
    if (requireRemote && auth.currentUser && isFirestoreQuotaExceeded()) throw new Error('Story bookmark pending quota recovery');
    const currentChapterState = progress.chapterStates[chapterId];
    if (!currentChapterState) throw new Error('Unknown Story chapter');

    const updatedProgress: UserStoryProgress = {
      ...progress,
      currentChapterId: chapterId,
      lastPlayedAt: new Date().toISOString(),
      chapterStates: {
        ...progress.chapterStates,
        [chapterId]: {
          ...currentChapterState,
          lastSceneId: sceneId,
          ...patch
        }
      }
    };

    // Update local cache
    try {
      localStorage.setItem(getLocalProgressKey(currentUid, courseId), JSON.stringify(updatedProgress));
    } catch {}

    // Update Firestore if user is authenticated and quota not exceeded
    if (auth.currentUser && !isFirestoreQuotaExceeded()) {
      if (auth.currentUser.uid !== currentUid) throw new Error('Story account changed');
      try {
        const docRef = doc(db, 'storyProgress', `${currentUid}_${courseId}`);
        const fields: Record<string, unknown> = { currentChapterId: chapterId, lastPlayedAt: updatedProgress.lastPlayedAt, [`chapterStates.${chapterId}.lastSceneId`]: sceneId };
        for (const key of ['sceneStates', 'choiceMemory', 'lastCheckpointId'] as const) if (patch[key] !== undefined) fields[`chapterStates.${chapterId}.${key}`] = patch[key];
        // Update only bookmarks: never overwrite backend completion/status/XP in a racing save.
        await updateDoc(docRef, removeUndefined(fields));
      } catch (err) {
        if (isQuotaExceededError(err)) {
          setFirestoreQuotaExceeded(true);
        }
        if (courseId === CHRONICLE_ID || requireRemote) throw err;
        console.warn('[StoryProgressService] Scene bookmark update failed, saved locally:', err);
      }
    }
    const remaining = readOutbox(currentUid, courseId);
    if (JSON.stringify(remaining.bookmarks[chapterId]) === JSON.stringify(bookmark)) delete remaining.bookmarks[chapterId];
    writeOutbox(currentUid, courseId, remaining);
  };
  const write = bookmarkQueue.catch(() => {}).then(operation);
  bookmarkQueue = write;
  return write;
}

/**
 * Marks a chapter as completed and unlocks the next chapter
 */
export async function completeChapter(params: {
  courseId: string;
  seasonId: string;
  chapterId: string;
  nextChapterId?: string;
  score?: number;
  xpEarned?: number;
}): Promise<UserStoryProgress & { xpAwarded: number }> {
  await auth.authStateReady();
  const completingUid = auth.currentUser?.uid;
  await bookmarkQueue.catch(() => {});
  if (auth.currentUser?.uid !== completingUid) throw new Error('Story account changed');
  if (auth.currentUser) {
    markStoryCompletionPending(params.courseId, params.chapterId);
    const response = await apiFetch('/api/story/complete-chapter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(params) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Story completion failed');
    if (auth.currentUser?.uid !== completingUid) throw new Error('Story account changed during completion');
    const outbox = readOutbox(completingUid!, params.courseId);
    outbox.completions = outbox.completions.filter(id => id !== params.chapterId);
    writeOutbox(completingUid!, params.courseId, outbox);
    try { localStorage.setItem(getLocalProgressKey(completingUid!, params.courseId), JSON.stringify(result.progress)); } catch {}
    return { ...result.progress, xpAwarded: result.xpAwarded };
  }
  const { courseId, chapterId, nextChapterId, score = 100, xpEarned = 50 } = params;
  const currentUid = 'guest_user';

  const progress = await loadStoryProgress(courseId);
  const now = new Date().toISOString();

  const clearGuestIntent = () => {
    const outbox = readOutbox(currentUid, courseId);
    outbox.completions = outbox.completions.filter(id => id !== chapterId);
    writeOutbox(currentUid, courseId, outbox);
  };
  if (progress.completedChapterIds.includes(chapterId)) { clearGuestIntent(); return { ...progress, xpAwarded: 0 }; }
  const completedSet = new Set(progress.completedChapterIds);
  completedSet.add(chapterId);

  const updatedChapterStates = { ...progress.chapterStates };

  // 1. Mark current chapter as completed
  updatedChapterStates[chapterId] = {
    ...updatedChapterStates[chapterId],
    status: 'completed',
    score,
    completedAt: now
  };

  // 2. Unlock next chapter if provided
  if (nextChapterId) {
    const nextCurrent = updatedChapterStates[nextChapterId];
    if (!nextCurrent || nextCurrent.status === 'locked') {
      updatedChapterStates[nextChapterId] = {
        status: 'available'
      };
    }
  }

  const updatedProgress: UserStoryProgress = {
    ...progress,
    currentChapterId: nextChapterId || chapterId,
    completedChapterIds: Array.from(completedSet),
    chapterStates: updatedChapterStates,
    totalXpEarned: (progress.totalXpEarned || 0) + xpEarned,
    lastPlayedAt: now
  };

  // Save to localStorage
  try {
    localStorage.setItem(getLocalProgressKey(currentUid, courseId), JSON.stringify(updatedProgress));
  } catch {}

  clearGuestIntent();
  return { ...updatedProgress, xpAwarded: xpEarned };
}

/**
 * Records a physics interaction into both story progress and canonical LearningEvent system
 */
export async function recordStoryQuestionAttempt(params: {
  courseId?: string; seasonId?: string; subjectId?: string; sectionId?: string;
  chapterId: string;
  questionId: string;
  topicId: string;
  selectedOptionId: string;
  correctOptionId: string;
  isCorrect: boolean;
  responseTimeMs?: number;
  skillIds?: string[];
  attemptNumber?: number;
  hintUsed?: boolean;
}): Promise<void> {
  // Dispatches to unified LearningEvent Engine
  recordQuestionAttempt({
    questionId: `story_${params.chapterId}_${params.questionId}`,
    subjectId: params.subjectId || 'physics',
    topicId: params.topicId,
    sectionId: params.sectionId || 'mechanics',
    difficulty: 'story',
    skillIds: params.skillIds,
    attemptNumber: params.attemptNumber,
    hintUsed: params.hintUsed,
    source: 'course',
    correct: params.isCorrect,
    selectedAnswer: params.selectedOptionId,
    correctAnswer: params.correctOptionId,
    responseTimeMs: params.responseTimeMs,
    metadata: {
      courseId: params.courseId || DEFAULT_COURSE_ID,
      seasonId: params.seasonId || DEFAULT_SEASON_ID,
      chapterId: params.chapterId,
      storyMode: true
    }
  }).catch((e) => {
    console.debug('[StoryProgressService] Learning event note:', e);
  });
}
