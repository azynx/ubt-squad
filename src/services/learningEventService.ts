import {
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit as firestoreLimit,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth, isFirestoreQuotaExceeded, isQuotaExceededError, setFirestoreQuotaExceeded } from '../lib/firebase';
import {
  LearningEvent,
  LearningEventSource,
  LearningEventType
} from '../types/learningEvent';
import { getQuestionById } from './questionRepository';

function saveOfflineEvent(payload: Record<string, any>) {
  try {
    const raw = localStorage.getItem('squad_offline_learning_events') || '[]';
    const list = JSON.parse(raw);
    list.push({ ...payload, createdAt: new Date().toISOString() });
    localStorage.setItem('squad_offline_learning_events', JSON.stringify(list.slice(-100)));
  } catch {}
}

// In-flight deduplication cache to prevent duplicate events from rapid double-clicks or React re-renders
const recentEventsSignatures = new Set<string>();

function cleanSignature(sig: string) {
  setTimeout(() => {
    recentEventsSignatures.delete(sig);
  }, 3500); // 3.5 second window to block duplicate submissions
}

/**
 * Sanitizes an object to remove undefined values before writing to Firestore
 */
function sanitizeEventPayload<T extends Record<string, any>>(obj: T): T {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date) && typeof value.toDate !== 'function') {
        result[key] = sanitizeEventPayload(value);
      } else {
        result[key] = value;
      }
    }
  }
  return result as T;
}

/**
 * Low-level primitive: Records a single append-only LearningEvent to Firestore
 * Uses serverTimestamp and strictly verifies the authenticated Firebase user.
 */
export async function recordLearningEvent(
  eventData: Omit<LearningEvent, 'id' | 'createdAt'> & { id?: string; createdAt?: any }
): Promise<string | null> {
  const currentAuthUid = auth.currentUser?.uid;

  // Requirement 5: Never trust a userId manually supplied if authenticated user exists.
  // If user is not authenticated: do NOT create fake events or fake UIDs.
  if (!currentAuthUid) {
    console.debug('[LearningEventEngine] User not authenticated. Event skipped.');
    return null;
  }

  const effectiveUserId = currentAuthUid;
  const eventId = eventData.id || `le_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  // Deduplication check: verify questionId + selectedAnswer within debounce window
  const signature = `${effectiveUserId}_${eventData.questionId || 'general'}_${eventData.source}_${eventData.selectedAnswer || ''}`;
  if (recentEventsSignatures.has(signature)) {
    console.debug('[LearningEventEngine] Blocked duplicate event for signature:', signature);
    return null;
  }
  recentEventsSignatures.add(signature);
  cleanSignature(signature);

  const payload: Record<string, any> = {
    id: eventId,
    userId: effectiveUserId,
    questionId: eventData.questionId || null,
    subjectId: eventData.subjectId || 'general',
    sectionId: eventData.sectionId || null,
    topicId: eventData.topicId || null,
    skillIds: eventData.skillIds || [],
    eventType: eventData.eventType || 'question_answer',
    source: eventData.source,
    correct: eventData.correct !== undefined ? eventData.correct : null,
    selectedAnswer: eventData.selectedAnswer !== undefined ? eventData.selectedAnswer : null,
    correctAnswer: eventData.correctAnswer !== undefined ? eventData.correctAnswer : null,
    responseTimeMs: eventData.responseTimeMs !== undefined ? Math.round(eventData.responseTimeMs) : null,
    hintUsed: !!eventData.hintUsed,
    attemptNumber: eventData.attemptNumber || 1,
    createdAt: serverTimestamp(),
    metadata: eventData.metadata || {}
  };

  const cleanPayload = sanitizeEventPayload(payload);

  if (isFirestoreQuotaExceeded()) {
    saveOfflineEvent(cleanPayload);
    return eventId;
  }

  try {
    const eventRef = doc(db, 'learningEvents', eventId);
    await setDoc(eventRef, cleanPayload);
    return eventId;
  } catch (err: any) {
    if (isQuotaExceededError(err)) {
      setFirestoreQuotaExceeded(true);
      saveOfflineEvent(cleanPayload);
      return eventId;
    }
    console.warn('[LearningEventEngine] Error writing learningEvent:', err);
    saveOfflineEvent(cleanPayload);
    return null;
  }
}

/**
 * High-level helper: Records an individual question attempt across any supported source
 * (e.g. history, math_literacy, quiz, flow, mock_unt)
 */
export async function recordQuestionAttempt(params: {
  questionId?: string;
  subjectId: string;
  sectionId?: string;
  topicId?: string;
  skillIds?: string[];
  difficulty?: string;
  source: LearningEventSource;
  correct: boolean;
  selectedAnswer?: string;
  correctAnswer?: string;
  responseTimeMs?: number;
  hintUsed?: boolean;
  attemptNumber?: number;
  metadata?: Record<string, any>;
}): Promise<string | null> {
  let { sectionId, topicId, subjectId, difficulty } = params;

  // Enrich with canonical metadata if questionId is provided and topic/section is missing
  if (params.questionId && (!topicId || !sectionId || !difficulty)) {
    try {
      const canonical = await getQuestionById(params.questionId);
      if (canonical) {
        topicId = topicId || canonical.topicId;
        sectionId = sectionId || canonical.sectionId;
        subjectId = subjectId || canonical.subjectId;
        difficulty = difficulty || canonical.difficulty;
      }
    } catch (e) {}
  }

  const enrichedMetadata = {
    ...(params.metadata || {}),
    ...(difficulty ? { difficulty } : {})
  };

  return recordLearningEvent({
    userId: auth.currentUser?.uid || '',
    questionId: params.questionId,
    subjectId,
    sectionId,
    topicId,
    skillIds: params.skillIds || [],
    eventType: 'question_answer',
    source: params.source,
    correct: params.correct,
    selectedAnswer: params.selectedAnswer,
    correctAnswer: params.correctAnswer,
    responseTimeMs: params.responseTimeMs,
    hintUsed: params.hintUsed,
    attemptNumber: params.attemptNumber,
    metadata: enrichedMetadata
  });
}

/**
 * Records a mistake review attempt in Mistake Bank
 */
export async function recordMistakeReview(params: {
  questionId: string;
  subjectId: string;
  topicId?: string;
  correct: boolean;
  selectedAnswer?: string;
  correctAnswer?: string;
  responseTimeMs?: number;
}): Promise<string | null> {
  return recordLearningEvent({
    userId: auth.currentUser?.uid || '',
    questionId: params.questionId,
    subjectId: params.subjectId,
    topicId: params.topicId,
    eventType: 'mistake_review',
    source: 'mistake_bank',
    correct: params.correct,
    selectedAnswer: params.selectedAnswer,
    correctAnswer: params.correctAnswer,
    responseTimeMs: params.responseTimeMs
  });
}

/**
 * Records a recall attempt (e.g. flashcard or delayed retrieval)
 */
export async function recordRecallAttempt(params: {
  cardOrQuestionId: string;
  subjectId: string;
  topicId?: string;
  correct: boolean;
  responseTimeMs?: number;
}): Promise<string | null> {
  return recordLearningEvent({
    userId: auth.currentUser?.uid || '',
    questionId: params.cardOrQuestionId,
    subjectId: params.subjectId,
    topicId: params.topicId,
    eventType: 'recall',
    source: 'course',
    correct: params.correct,
    responseTimeMs: params.responseTimeMs
  });
}

/**
 * Records an explanation attempt (e.g. Feynman lab or peer teaching)
 */
export async function recordExplanationAttempt(params: {
  topicId?: string;
  topicName?: string;
  subjectId: string;
  score?: number;
  mode?: 'voice' | 'text';
  responseTimeMs?: number;
}): Promise<string | null> {
  return recordLearningEvent({
    userId: auth.currentUser?.uid || '',
    subjectId: params.subjectId,
    topicId: params.topicId,
    eventType: 'explanation',
    source: 'feynman',
    correct: params.score !== undefined ? params.score >= 60 : undefined,
    responseTimeMs: params.responseTimeMs,
    metadata: {
      score: params.score,
      topicName: params.topicName,
      mode: params.mode
    }
  });
}

/**
 * Query helper: Fetch recent learning events for the CURRENT authenticated user.
 * Strictly user-scoped for privacy (Requirement 14 & 16).
 */
export async function getRecentLearningEvents(limitCount = 20): Promise<LearningEvent[]> {
  const currentAuthUid = auth.currentUser?.uid;
  if (!currentAuthUid) return [];

  try {
    const q = query(
      collection(db, 'learningEvents'),
      where('userId', '==', currentAuthUid),
      orderBy('createdAt', 'desc'),
      firestoreLimit(limitCount)
    );
    const snap = await getDocs(q);
    const events: LearningEvent[] = [];
    snap.forEach((d) => {
      const data = d.data();
      events.push({
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt
      } as LearningEvent);
    });
    return events;
  } catch (err: any) {
    // If index is still building or missing, fallback to where-only query without composite order
    try {
      const fallbackQ = query(
        collection(db, 'learningEvents'),
        where('userId', '==', currentAuthUid),
        firestoreLimit(limitCount)
      );
      const snap = await getDocs(fallbackQ);
      const events: LearningEvent[] = [];
      snap.forEach((d) => {
        const data = d.data();
        events.push({
          id: d.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt
        } as LearningEvent);
      });
      return events;
    } catch (e) {
      console.warn('[LearningEventEngine] getRecentLearningEvents fallback note:', e);
      return [];
    }
  }
}

/**
 * Admin Diagnostic: Fetch the last 20 learning events across all users for admin verification
 */
export async function getAdminRecentLearningEvents(limitCount = 20): Promise<LearningEvent[]> {
  const userEmail = auth.currentUser?.email;
  if (userEmail !== 'dalelhanali517@gmail.com') {
    return [];
  }

  try {
    const q = query(
      collection(db, 'learningEvents'),
      orderBy('createdAt', 'desc'),
      firestoreLimit(limitCount)
    );
    const snap = await getDocs(q);
    const events: LearningEvent[] = [];
    snap.forEach((d) => {
      const data = d.data();
      events.push({
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt
      } as LearningEvent);
    });
    return events;
  } catch (err) {
    // Fallback if global order-by index is pending
    try {
      const snap = await getDocs(query(collection(db, 'learningEvents'), firestoreLimit(limitCount)));
      const events: LearningEvent[] = [];
      snap.forEach((d) => {
        const data = d.data();
        events.push({
          id: d.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt
        } as LearningEvent);
      });
      return events;
    } catch (e) {
      return [];
    }
  }
}

/**
 * Counts events created today for the authenticated user
 */
export async function getLearningEventsCountToday(): Promise<number> {
  const currentAuthUid = auth.currentUser?.uid;
  if (!currentAuthUid) return 0;

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const q = query(
      collection(db, 'learningEvents'),
      where('userId', '==', currentAuthUid),
      firestoreLimit(100)
    );
    const snap = await getDocs(q);
    let count = 0;
    snap.forEach((d) => {
      const data = d.data();
      const dt = data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt);
      if (dt >= today) count++;
    });
    return count;
  } catch (e) {
    return 0;
  }
}
