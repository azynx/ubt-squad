import { CHRONICLE_COURSE, CHRONICLE_ID } from '../data/story/chronicle/courseDefinition';
import { ENGLISH_COURSE, ENGLISH_ID } from '../data/story/english/courseDefinition';
import { apiFetch } from '../lib/apiFetch';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, auth, isFirestoreQuotaExceeded, isQuotaExceededError, setFirestoreQuotaExceeded } from '../lib/firebase';
import { UserStoryProgress } from '../types/story';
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
  if (courseId === CHRONICLE_ID || courseId === ENGLISH_ID) {
    const season = (courseId === ENGLISH_ID ? ENGLISH_COURSE : CHRONICLE_COURSE).seasons[0];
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

/** Keep the original error object and stage; never log tokens or answer payloads. */
function storyError(stage: string, error: unknown, context: Record<string, unknown> = {}) {
  console.error(`[story:${stage}]`, context, error);
  const code = String((error as any)?.code || '');
  if (isQuotaExceededError(error)) { setFirestoreQuotaExceeded(true); console.error('[story:quota]', context, error); }
  if (code.includes('permission-denied')) console.error('[story:rules]', context, error);
  if (code.includes('unauthenticated') || code.startsWith('auth/')) console.error('[story:auth]', context, error);
}
function localProgress(uid: string, courseId: string): UserStoryProgress {
  const defaults = createDefaultStoryProgress(uid, courseId);
  try {
    const cached = JSON.parse(localStorage.getItem(getLocalProgressKey(uid, courseId)) || 'null');
    if (cached?.userId === uid && cached.courseId === courseId) return overlayBookmarks({ ...defaults, ...cached, chapterStates: { ...defaults.chapterStates, ...cached.chapterStates } });
  } catch (error) { storyError('bookmark', error, { operation: 'read-local', courseId }); }
  return overlayBookmarks(defaults);
}
function cacheProgress(progress: UserStoryProgress) {
  try { localStorage.setItem(getLocalProgressKey(progress.userId, progress.courseId), JSON.stringify(progress)); }
  catch (error) { storyError('bookmark', error, { operation: 'cache', courseId: progress.courseId }); }
}
function sameAccount(uid: string) {
  if ((auth.currentUser?.uid || 'guest_user') !== uid) {
    const error = new Error('Story account changed'); storyError('auth', error); throw error;
  }
}

/** Read server-owned completion/XP; offline recovery overlays only local bookmarks. */
export async function loadStoryProgress(courseId = DEFAULT_COURSE_ID): Promise<UserStoryProgress> {
  try { await auth.authStateReady(); } catch (error) { storyError('auth', error); throw error; }
  const uid = auth.currentUser?.uid || 'guest_user';
  const cached = localProgress(uid, courseId);
  if (auth.currentUser && Object.keys(readOutbox(uid, courseId).bookmarks).length) scheduleBookmarks(uid, courseId);
  if (!auth.currentUser || isFirestoreQuotaExceeded()) return cached;
  try {
    const snap = await getDoc(doc(db, 'storyProgress', `${uid}_${courseId}`));
    sameAccount(uid);
    // A missing document is normal on first play. The first sync/completion creates it.
    const defaults = createDefaultStoryProgress(uid, courseId);
    const raw = snap.exists() ? snap.data() as UserStoryProgress : defaults;
    const progress = { ...defaults, ...raw, chapterStates: { ...defaults.chapterStates, ...raw.chapterStates } };
    cacheProgress(progress);
    return overlayBookmarks(progress);
  } catch (error) {
    storyError('firestore', error, { operation: 'read', courseId });
    sameAccount(uid);
    return cached;
  }
}

// Local writes are immediate. Remote writes coalesce after 3s idle, at most every
// 15s while interacting. A pending SDK write never holds navigation/completion.
const syncTimers = new Map<string, ReturnType<typeof setTimeout>>();
const firstDirty = new Map<string, number>();
const inFlight = new Map<string, Promise<void>>();
const keyFor = (uid: string, course: string) => `${uid}:${course}`;
function scheduleBookmarks(uid: string, course: string, retry = false) {
  const key = keyFor(uid, course);
  const old = syncTimers.get(key); if (old) clearTimeout(old);
  if (!firstDirty.has(key)) firstDirty.set(key, Date.now());
  const delay = retry ? 30_000 : Math.max(0, Math.min(3_000, 15_000 - (Date.now() - firstDirty.get(key)!)));
  syncTimers.set(key, setTimeout(() => { syncTimers.delete(key); firstDirty.delete(key); void flushStoryBookmarks(course, uid); }, delay));
}
export function flushStoryBookmarks(courseId = DEFAULT_COURSE_ID, uid = auth.currentUser?.uid || 'guest_user'): Promise<void> {
  const key = keyFor(uid, courseId);
  if (inFlight.has(key)) return inFlight.get(key)!;
  const operation = async () => {
    const timer = syncTimers.get(key); if (timer) clearTimeout(timer);
    syncTimers.delete(key); firstDirty.delete(key);
    if (!auth.currentUser || auth.currentUser.uid !== uid) return;
    const pending = readOutbox(uid, courseId);
    if (!Object.keys(pending.bookmarks).length) return;
    if (isFirestoreQuotaExceeded() || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      if (isFirestoreQuotaExceeded()) console.info('[story:quota]', { courseId, operation: 'bookmark-deferred' });
      scheduleBookmarks(uid, courseId, true); return;
    }
    try {
      const ref = doc(db, 'storyProgress', `${uid}_${courseId}`);
      const fields: Record<string, unknown> = { lastPlayedAt: new Date().toISOString() };
      for (const [chapterId, bookmark] of Object.entries(pending.bookmarks)) {
        fields.currentChapterId = chapterId;
        fields[`chapterStates.${chapterId}.lastSceneId`] = bookmark.sceneId;
        for (const name of ['sceneStates', 'choiceMemory', 'lastCheckpointId'] as const) if (bookmark.patch[name] !== undefined) fields[`chapterStates.${chapterId}.${name}`] = bookmark.patch[name];
      }
      sameAccount(uid);
      try { await updateDoc(ref, removeUndefined(fields)); }
      catch (error) {
        if ((error as any)?.code !== 'not-found') throw error;
        sameAccount(uid);
        // Rules allow only zero-XP initial states, so this cannot overwrite a
        // racing server completion. A denied race keeps the outbox for retry.
        const initial = createDefaultStoryProgress(uid, courseId);
        for (const [chapterId, bookmark] of Object.entries(pending.bookmarks)) {
          initial.chapterStates[chapterId] = { ...initial.chapterStates[chapterId], ...bookmark.patch, lastSceneId: bookmark.sceneId };
          initial.currentChapterId = chapterId;
        }
        await setDoc(ref, removeUndefined(initial));
      }
      sameAccount(uid);
      const remaining = readOutbox(uid, courseId);
      for (const [chapterId, bookmark] of Object.entries(pending.bookmarks)) {
        if (JSON.stringify(remaining.bookmarks[chapterId]) === JSON.stringify(bookmark)) delete remaining.bookmarks[chapterId];
      }
      writeOutbox(uid, courseId, remaining); // Only after a server-acknowledged write.
    } catch (error) { storyError('firestore', error, { operation: 'bookmark-sync', courseId }); }
    if (auth.currentUser?.uid === uid && Object.keys(readOutbox(uid, courseId).bookmarks).length) scheduleBookmarks(uid, courseId, true);
  };
  const work = operation().finally(() => { inFlight.delete(key); });
  inFlight.set(key, work); return work;
}

/** Durable locally before returning; remote errors never reject a scene transition. */
export async function saveSceneProgress(
  courseId: string, chapterId: string, sceneId: string,
  patch: Pick<UserStoryProgress['chapterStates'][string], 'sceneStates' | 'choiceMemory' | 'lastCheckpointId'> = {},
  _legacyRequireRemote = false
): Promise<void> {
  const uid = auth.currentUser?.uid || 'guest_user';
  try {
    const defaults = createDefaultStoryProgress(uid, courseId);
    if (![DEFAULT_COURSE_ID, CHRONICLE_ID, ENGLISH_ID].includes(courseId) || !defaults.chapterStates[chapterId] || typeof sceneId !== 'string' || !sceneId) throw new Error('Invalid Story bookmark');
    // Whitelist UI fields: callers cannot place XP/status/unlock fields in outbox.
    const cleanPatch = removeUndefined({ sceneStates: patch.sceneStates, choiceMemory: patch.choiceMemory, lastCheckpointId: patch.lastCheckpointId });
    const pending = readOutbox(uid, courseId);
    const bookmark: Bookmark = { sceneId, patch: cleanPatch };
    if (JSON.stringify(pending.bookmarks[chapterId]) === JSON.stringify(bookmark)) {
      if (!syncTimers.has(keyFor(uid, courseId)) && !inFlight.has(keyFor(uid, courseId))) scheduleBookmarks(uid, courseId);
      return;
    }
    pending.bookmarks[chapterId] = bookmark;
    writeOutbox(uid, courseId, pending);
    const progress = localProgress(uid, courseId);
    progress.currentChapterId = chapterId; progress.lastPlayedAt = new Date().toISOString();
    cacheProgress(progress);
    scheduleBookmarks(uid, courseId);
  } catch (error) { storyError('bookmark', error, { courseId, chapterId, sceneId }); throw error; }
}

/** Completion and XP always come from the authenticated server transaction. */
export async function completeChapter(params: {
  courseId: string; seasonId: string; chapterId: string; nextChapterId?: string; score?: number; xpEarned?: number;
}): Promise<UserStoryProgress & { xpAwarded: number }> {
  try { await auth.authStateReady(); } catch (error) { storyError('auth', error); throw error; }
  const uid = auth.currentUser?.uid;
  if (!uid) { const error = new Error('Алдымен жүйеге кіріңіз.'); storyError('auth', error); throw error; }
  markStoryCompletionPending(params.courseId, params.chapterId);
  const bookmark = readOutbox(uid, params.courseId).bookmarks[params.chapterId];
  try {
    // Submit unsynced evidence with the completion request; the server validates
    // it and persists it atomically with completion. Do not wait for Firestore SDK.
    const response = await apiFetch('/api/story/complete-chapter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...params, bookmark }) });
    let result: any;
    try { result = await response.json(); }
    catch (cause) { throw Object.assign(new Error(`Story completion returned non-JSON (HTTP ${response.status})`), { cause, status: response.status }); }
    if (!response.ok) throw Object.assign(new Error(result.error || `Story completion failed (HTTP ${response.status})`), { code: result.code, stage: result.stage, status: response.status });
    sameAccount(uid);
    if (result.progress?.userId !== uid || result.progress?.courseId !== params.courseId || !result.progress?.completedChapterIds?.includes(params.chapterId) || !Number.isFinite(result.xpAwarded)) throw new Error('Invalid Story completion response');
    const outbox = readOutbox(uid, params.courseId);
    outbox.completions = outbox.completions.filter(id => id !== params.chapterId);
    // Retain a newer snapshot while an older SDK write is in flight, so its
    // eventual acknowledgement cannot leave the chapter at an older bookmark.
    if (!inFlight.has(keyFor(uid, params.courseId)) && bookmark && JSON.stringify(outbox.bookmarks[params.chapterId]) === JSON.stringify(bookmark)) delete outbox.bookmarks[params.chapterId];
    writeOutbox(uid, params.courseId, outbox);
    cacheProgress(result.progress);
    return { ...result.progress, xpAwarded: result.xpAwarded };
  } catch (error) { storyError('completion-api', error, { courseId: params.courseId, chapterId: params.chapterId }); throw error; }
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
  // Dispatches to unified LearningEvent Engine. Its real API takes one params
  // object; the current learningEventService stub declares positional args, so
  // call through the object shape until that service is restored.
  (recordQuestionAttempt as unknown as (params: Record<string, unknown>) => Promise<unknown>)({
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
