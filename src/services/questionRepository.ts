import { removeUndefined } from '../utils/firestorePayload';
import {
  collection,
  doc,
  getDocs,
  getDocsFromServer,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  where,
  limit as firestoreLimit
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  CanonicalQuestion,
  CanonicalSubjectId,
  normalizeLegacyQuestion,
  canonicalToQuizQuestion,
  normalizeQuestionText
} from '../types/canonicalQuestion';
import { Question } from '../types';
import { ALL_COMBINED_STARTER_QUESTIONS } from '../data/questionBank';
import { historyQuestions } from '../data/historyQuestions';
import { mathQuestions } from '../data/mathQuestions';

export interface MigrationDiagnostics {
  legacyQuestionsCount: number;
  canonicalQuestionsCount: number;
  duplicateMappingsCount: number;
  unmappedLegacyCount: number;
  totalUniqueCount: number;
  historyCount: number;
  mathCount: number;
  cachedAt: string;
}

export interface PracticeResult {
  questions: Question[];
  canonicalQuestions: CanonicalQuestion[];
  totalAvailable: number;
  requestedCount: number;
  message?: string;
  hasEnough: boolean;
}

// In-memory cache for ultra-fast, single-source-of-truth lookups
let inMemoryCanonicalBank: CanonicalQuestion[] = [];
let memoryLoaded = false;
let lastDiagnostics: MigrationDiagnostics = {
  legacyQuestionsCount: 0,
  canonicalQuestionsCount: 0,
  duplicateMappingsCount: 0,
  unmappedLegacyCount: 0,
  totalUniqueCount: 0,
  historyCount: 0,
  mathCount: 0,
  cachedAt: ''
};

/**
 * Normalizes input subject identifier to canonical standard ('history' | 'math_literacy')
 */
export function normalizeSubjectId(
  subject: 'history' | 'math' | 'math_literacy' | string
): CanonicalSubjectId {
  if (subject === 'math' || subject === 'math_literacy') {
    return 'math_literacy';
  }
  return 'history';
}

/**
 * Loads both canonical `questionBank` and legacy `questions` collections,
 * normalizes legacy items, and eliminates duplicates.
 *
 * DEDUPLICATION RULE:
 * If an equivalent question exists in both systems (by exact ID or normalized text),
 * the canonical `questionBank` version takes precedence!
 */
export async function loadUnifiedQuestionBank(forceReload = false, requireAuthoritativePublication = false): Promise<CanonicalQuestion[]> {
  if (memoryLoaded && !forceReload && inMemoryCanonicalBank.length > 0) {
    return inMemoryCanonicalBank;
  }

  const canonicalMap = new Map<string, CanonicalQuestion>();
  const textToCanonicalKey = new Map<string, string>(); // normalizedText -> canonical ID

  let canonicalFromDbCount = 0;
  let legacyFromDbCount = 0;
  let duplicatesFound = 0;

  // 1. Seed with starter bank as base
  ALL_COMBINED_STARTER_QUESTIONS.forEach((item) => {
    const canonical: CanonicalQuestion = {
      ...item,
      usageCount: item.usageCount || 1,
      status: item.status || 'published',
      visibility: item.visibility || 'public',
      normalizedQuestionText: item.normalizedQuestionText || normalizeQuestionText(item.questionText)
    };
    canonicalMap.set(canonical.id, canonical);
    if (canonical.normalizedQuestionText && canonical.normalizedQuestionText.length > 10) {
      textToCanonicalKey.set(canonical.normalizedQuestionText, canonical.id);
    }
  });

  // 2. Fetch from canonical `questionBank` collection in Firestore
  try {
    const qbRef = collection(db, 'questionBank');
    const qbSnap = requireAuthoritativePublication ? await getDocsFromServer(qbRef) : await getDocs(qbRef);

    qbSnap.forEach((docSnap) => {
      const data = docSnap.data() as any;
      const id = docSnap.id;
      const canonical: CanonicalQuestion = {
        id,
        subjectId: data.subjectId === 'math' ? 'math_literacy' : data.subjectId || 'history',
        sectionId: data.sectionId || 'general',
        topicId: data.topicId || 'general',
        topicName: data.topicName || 'Жалпы тақырып',
        questionText: data.questionText || data.question || '',
        options: (data.options || []).map((o: any, idx: number) => ({
          id: (['A', 'B', 'C', 'D'][idx] || o.id) as 'A' | 'B' | 'C' | 'D',
          text: o.text || ''
        })),
        correctAnswer: data.correctAnswer || data.correctAnswerId || 'A',
        explanation: data.explanation || 'Түсіндірме берілген.',
        difficulty: data.difficulty || 'medium',
        sourceType: data.sourceType || 'manual',
        status: data.status || 'draft',
        visibility: data.visibility || 'private',
        tags: data.tags || [],
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: data.updatedAt,
        usageCount: data.usageCount || 1,
        authorId: data.authorId || data.createdBy,
        creatorName: data.creatorName,
        verifiedBy: data.verifiedBy,
        diagram: data.diagram,
        xpReward: data.xpReward || 20,
        normalizedQuestionText: data.normalizedQuestionText || normalizeQuestionText(data.questionText || data.question || '')
      };

      // Publication state from Firestore also overrides a duplicate starter by text.
      const duplicateStarterId = textToCanonicalKey.get(canonical.normalizedQuestionText || '');
      if (duplicateStarterId && duplicateStarterId !== canonical.id) canonicalMap.delete(duplicateStarterId);
      // Canonical database record overrides starter
      canonicalMap.set(canonical.id, canonical);
      if (canonical.normalizedQuestionText && canonical.normalizedQuestionText.length > 10) {
        textToCanonicalKey.set(canonical.normalizedQuestionText, canonical.id);
      }
      canonicalFromDbCount++;
    });
  } catch (err) {
    console.warn('[QuestionRepository] Canonical questionBank fetch failed:', err);
    if (requireAuthoritativePublication) throw err;
  }

  // 3. Fetch from legacy `questions` collection in Firestore & starter legacy files
  const legacyItemsToProcess: Question[] = [];

  try {
    const legacyRef = collection(db, 'questions');
    const legacySnap = requireAuthoritativePublication ? await getDocsFromServer(legacyRef) : await getDocs(legacyRef);

    if (!legacySnap.empty) {
      legacySnap.forEach((docSnap) => {
        legacyItemsToProcess.push({
          ...(docSnap.data() as Question),
          id: docSnap.id,
          // No implicit public publication for persisted legacy records.
          ...({ status: docSnap.data().status || 'draft', visibility: docSnap.data().visibility || 'private' } as any)
        });
        legacyFromDbCount++;
      });
    } else {
      // Fallback: use legacy starter files if Firestore questions collection is empty
      [...historyQuestions, ...mathQuestions].forEach((q) => {
        legacyItemsToProcess.push(q);
      });
    }
  } catch (err) {
    console.warn('[QuestionRepository] Legacy questions fetch note:', err);
    if (requireAuthoritativePublication) throw err;
    [...historyQuestions, ...mathQuestions].forEach((q) => {
      legacyItemsToProcess.push(q);
    });
  }

  // 4. Normalize legacy items & deduplicate
  legacyItemsToProcess.forEach((legacyQ) => {
    const norm = normalizeLegacyQuestion(legacyQ);
    if ('status' in legacyQ || 'visibility' in legacyQ) {
      norm.status = (legacyQ as any).status || 'draft';
      norm.visibility = (legacyQ as any).visibility || 'private';
    }
    const normText = norm.normalizedQuestionText;

    // Check if this question is already present in canonical map:
    // a) by ID
    const existsById = canonicalMap.has(norm.id);
    // b) by normalized question text (if longer than 10 characters)
    const existingKeyByText = normText && normText.length > 10 ? textToCanonicalKey.get(normText) : null;

    if (existsById || existingKeyByText) {
      duplicatesFound++;
      // Canonical questionBank version is PREFERRED. Do not overwrite!
    } else {
      // Unique legacy question: add to unified bank
      canonicalMap.set(norm.id, norm);
      if (normText && normText.length > 10) {
        textToCanonicalKey.set(normText, norm.id);
      }
    }
  });

  inMemoryCanonicalBank = Array.from(canonicalMap.values());
  memoryLoaded = true;

  const historyTotal = inMemoryCanonicalBank.filter((q) => q.subjectId === 'history').length;
  const mathTotal = inMemoryCanonicalBank.filter((q) => q.subjectId === 'math_literacy').length;

  lastDiagnostics = {
    legacyQuestionsCount: legacyFromDbCount || (historyQuestions.length + mathQuestions.length),
    canonicalQuestionsCount: canonicalFromDbCount || ALL_COMBINED_STARTER_QUESTIONS.length,
    duplicateMappingsCount: duplicatesFound,
    unmappedLegacyCount: 0,
    totalUniqueCount: inMemoryCanonicalBank.length,
    historyCount: historyTotal,
    mathCount: mathTotal,
    cachedAt: new Date().toLocaleTimeString()
  };

  return inMemoryCanonicalBank;
}

/**
 * Returns development/admin diagnostics for unified question architecture
 */
export async function getMigrationDiagnostics(forceReload = false): Promise<MigrationDiagnostics> {
  if (!memoryLoaded || forceReload) {
    await loadUnifiedQuestionBank(forceReload);
  }
  return lastDiagnostics;
}

/**
 * Retrieves a single canonical question by its ID (checking unified store)
 */
export async function getQuestionById(id: string): Promise<CanonicalQuestion | null> {
  if (!memoryLoaded) {
    await loadUnifiedQuestionBank();
  }
  const found = inMemoryCanonicalBank.find((q) => q.id === id);
  if (found) return found;

  // Direct Firestore lookup in canonical collection
  try {
    const snap = await getDoc(doc(db, 'questionBank', id));
    if (snap.exists()) {
      return { id: snap.id, ...(snap.data() as any) };
    }
    // Direct Firestore lookup in legacy collection
    const legacySnap = await getDoc(doc(db, 'questions', id));
    if (legacySnap.exists()) {
      return normalizeLegacyQuestion({ id: legacySnap.id, ...(legacySnap.data() as any) });
    }
  } catch (err) {
    console.warn('[QuestionRepository] getQuestionById error:', err);
  }
  return null;
}

/**
 * Retrieves all published questions for a subject, with optional topic, difficulty and status filters.
 */
export async function getQuestionsBySubject(
  subject: 'history' | 'math' | 'math_literacy',
  options?: {
    topicId?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    status?: 'published' | 'needs_review' | 'all';
    limit?: number;
  }
): Promise<CanonicalQuestion[]> {
  if (!memoryLoaded) {
    await loadUnifiedQuestionBank();
  }

  const canonicalSub = normalizeSubjectId(subject);
  const statusFilter = options?.status || 'published';

  let list = inMemoryCanonicalBank.filter((item) => {
    if (item.subjectId !== canonicalSub) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (options?.topicId && options.topicId !== 'all' && item.topicId !== options.topicId) {
      return false;
    }
    if (options?.difficulty && item.difficulty !== options.difficulty) {
      return false;
    }
    return true;
  });

  if (options?.limit && options.limit > 0) {
    list = list.slice(0, options.limit);
  }

  return list;
}

/**
 * Real count of questions for a subject and topic
 */
export function getTopicQuestionCount(
  subject: 'history' | 'math' | 'math_literacy',
  topicId: string
): number {
  const canonicalSub = normalizeSubjectId(subject);
  return inMemoryCanonicalBank.filter((item) => {
    return (
      item.subjectId === canonicalSub &&
      (topicId === 'all' || item.topicId === topicId) &&
      item.status === 'published'
    );
  }).length;
}

/**
 * Generates a practice set for a specific topic (with safe zero-question handling)
 */
export async function generateTopicPractice(
  subject: 'history' | 'math' | 'math_literacy',
  topicId: string,
  requestedCount = 10
): Promise<PracticeResult> {
  const availableItems = await getQuestionsBySubject(subject, { topicId, status: 'published' });
  const totalAvailable = availableItems.length;

  if (totalAvailable === 0) {
    return {
      questions: [],
      canonicalQuestions: [],
      totalAvailable: 0,
      requestedCount,
      message: 'Бұл тақырып бойынша сұрақтар әлі дайын емес. Жаңа сұрақтар қосылғаннан кейін жаттығуды бастай аласыз.',
      hasEnough: false
    };
  }

  // Shuffle available questions
  const shuffled = [...availableItems].sort(() => Math.random() - 0.5);

  if (totalAvailable < requestedCount) {
    return {
      questions: shuffled.map(canonicalToQuizQuestion),
      canonicalQuestions: shuffled,
      totalAvailable,
      requestedCount,
      message: `Бұл тақырыпта әзірге ${totalAvailable} сұрақ бар. Барлық қолжетімді сұрақтар дайындалды!`,
      hasEnough: false
    };
  }

  const selected = shuffled.slice(0, requestedCount);

  return {
    questions: selected.map(canonicalToQuizQuestion),
    canonicalQuestions: selected,
    totalAvailable,
    requestedCount,
    hasEnough: true
  };
}

/**
 * Generates a mixed subject practice test (e.g. 15 or 20 questions)
 */
export async function generateMixedPractice(
  subject: 'history' | 'math' | 'math_literacy',
  count = 15
): Promise<PracticeResult> {
  const availableItems = await getQuestionsBySubject(subject, { status: 'published' });
  const totalAvailable = availableItems.length;

  if (totalAvailable === 0) {
    return {
      questions: [],
      canonicalQuestions: [],
      totalAvailable: 0,
      requestedCount: count,
      message: 'Бұл пән бойынша сұрақтар қоры бос.',
      hasEnough: false
    };
  }

  const shuffled = [...availableItems].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, Math.min(count, totalAvailable));

  return {
    questions: picked.map(canonicalToQuizQuestion),
    canonicalQuestions: picked,
    totalAvailable,
    requestedCount: count,
    message: totalAvailable < count ? `Пән бойынша әзірге ${totalAvailable} сұрақ бар.` : undefined,
    hasEnough: totalAvailable >= count
  };
}

/**
 * Saves a question ONLY to the canonical `questionBank` collection.
 * Does NOT create duplicate records in the legacy `questions` collection.
 */
export async function saveCanonicalQuestion(
  questionData: Partial<CanonicalQuestion>
): Promise<CanonicalQuestion> {
  const id = questionData.id || `qb-${Date.now()}`;
  const subjectId = normalizeSubjectId(questionData.subjectId || 'history');

  const fullQuestion: CanonicalQuestion = {
    id,
    subjectId,
    sectionId: questionData.sectionId || 'general',
    topicId: questionData.topicId || 'general',
    topicName: questionData.topicName || 'Жалпы тақырып',
    questionText: questionData.questionText || '',
    options: questionData.options || [
      { id: 'A', text: '' },
      { id: 'B', text: '' },
      { id: 'C', text: '' },
      { id: 'D', text: '' }
    ],
    correctAnswer: questionData.correctAnswer || 'A',
    explanation: questionData.explanation || '',
    difficulty: questionData.difficulty || 'medium',
    sourceType: questionData.sourceType || 'manual',
    status: questionData.status || 'published',
    visibility: questionData.visibility || 'public',
    tags: questionData.tags || [],
    createdAt: questionData.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    usageCount: questionData.usageCount || 1,
    authorId: questionData.authorId,
    creatorName: questionData.creatorName,
    diagram: questionData.diagram,
    xpReward: questionData.xpReward || (questionData.difficulty === 'hard' ? 25 : 20),
    normalizedQuestionText: normalizeQuestionText(questionData.questionText || '')
  };

  // 1. Write exclusively to canonical `questionBank` collection in Firestore
  await setDoc(doc(db, 'questionBank', id), removeUndefined(fullQuestion), { merge: true });

  // 2. Update local in-memory store
  const existingIdx = inMemoryCanonicalBank.findIndex((q) => q.id === id);
  if (existingIdx >= 0) {
    inMemoryCanonicalBank[existingIdx] = fullQuestion;
  } else {
    inMemoryCanonicalBank.unshift(fullQuestion);
  }

  return fullQuestion;
}

/**
 * Deletes a question from canonical questionBank (and if existing in legacy questions, cleans it up)
 */
export async function deleteCanonicalQuestion(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'questionBank', id));
  } catch (e) {}

  try {
    await deleteDoc(doc(db, 'questions', id));
  } catch (e) {}

  inMemoryCanonicalBank = inMemoryCanonicalBank.filter((q) => q.id !== id);
}

/**
 * Converts the entire canonical bank into legacy Question format for AppContext.questions
 * ensuring all legacy consumers (MistakeBank, FriendChallenges, QuizModal) have access to all questions.
 */
export async function getAllQuestionsAsQuizFormat(): Promise<Question[]> {
  const all = await loadUnifiedQuestionBank();
  return all.map(canonicalToQuizQuestion);
}
