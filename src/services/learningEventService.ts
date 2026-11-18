import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth, isFirestoreQuotaExceeded, isQuotaExceededError, setFirestoreQuotaExceeded } from '../lib/firebase';
import type { LearningEventSource } from '../types/learningEvent';
import { getQuestionById } from './questionRepository';

export type LearningEventType = 'question_answer' | 'explanation' | 'recall' | 'peer_teaching' | 'mistake_review';

/** One append-only learning interaction, as written to `learningEvents`. */
export interface LearningEventInput {
  id?: string;
  userId?: string;
  questionId?: string;
  subjectId: string;
  sectionId?: string;
  topicId?: string;
  skillIds?: string[];
  eventType: LearningEventType;
  source: LearningEventSource;
  correct?: boolean;
  selectedAnswer?: string;
  correctAnswer?: string;
  responseTimeMs?: number;
  hintUsed?: boolean;
  attemptNumber?: number;
  metadata?: Record<string, any>;
}

const OFFLINE_KEY = 'squad_offline_learning_events';

function saveOfflineEvent(payload: Record<string, any>) {
  try {
    const raw = localStorage.getItem(OFFLINE_KEY) || '[]';
    const list = JSON.parse(raw);
    list.push({ ...payload, createdAt: new Date().toISOString() });
    localStorage.setItem(OFFLINE_KEY, JSON.stringify(list.slice(-100)));
  } catch {
    // Storage may be unavailable (private mode); the event is dropped.
  }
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
export async function recordLearningEvent(eventData: LearningEventInput): Promise<string | null> {
  const currentAuthUid = auth.currentUser?.uid;

  // Never trust a manually supplied userId; without a signed-in user no event is created.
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
    await setDoc(doc(db, 'learningEvents', eventId), cleanPayload);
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

export interface QuestionAttemptParams {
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
}

/**
 * High-level helper: Records an individual question attempt across any supported source
 * (e.g. history, math_literacy, quiz, flow, mock_unt).
 *
 * Also accepts the positional form
 * `(userId, questionId, subjectId, correct, selectedAnswer?, source?)`; the userId argument
 * is ignored because the event always belongs to the signed-in Firebase user.
 */
export async function recordQuestionAttempt(params: QuestionAttemptParams): Promise<string | null>;
export async function recordQuestionAttempt(
  userId: string,
  questionId: string,
  subjectId: string,
  correct: boolean,
  selectedAnswer?: string,
  source?: LearningEventSource
): Promise<string | null>;
export async function recordQuestionAttempt(
  first: QuestionAttemptParams | string,
  questionIdArg?: string,
  subjectIdArg?: string,
  correctArg?: boolean,
  selectedAnswerArg?: string,
  sourceArg: LearningEventSource = 'practice'
): Promise<string | null> {
  const params: QuestionAttemptParams =
    typeof first === 'string'
      ? {
          questionId: questionIdArg,
          subjectId: subjectIdArg || 'general',
          correct: !!correctArg,
          selectedAnswer: selectedAnswerArg,
          source: sourceArg
        }
      : first;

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
    } catch (e) {
      console.debug('[LearningEventEngine] Question metadata lookup note:', e);
    }
  }

  const enrichedMetadata = {
    ...(params.metadata || {}),
    ...(difficulty ? { difficulty } : {})
  };

  return recordLearningEvent({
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
