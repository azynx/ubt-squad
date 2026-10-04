import { removeUndefined } from '../utils/firestorePayload';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  QuestionBankItem,
  normalizeQuestionText,
  bankItemToQuizQuestion
} from '../data/questionBank/types';
import {
  ALL_COMBINED_STARTER_QUESTIONS,
  ALL_COMBINED_STARTER_MATH,
  ALL_COMBINED_STARTER_HISTORY
} from '../data/questionBank';
import {
  MATH_LITERACY_SECTIONS,
  KAZAKHSTAN_HISTORY_SECTIONS,
  ALL_MATH_TOPICS,
  ALL_HISTORY_TOPICS,
  TopicDefinition,
  SectionDefinition
} from '../data/questionBank/topicStructure';
import { Question } from '../types';
import {
  loadUnifiedQuestionBank,
  getQuestionsBySubject as getRepoQuestionsBySubject,
  getTopicQuestionCount as getRepoTopicQuestionCount,
  generateTopicPractice as generateRepoTopicPractice,
  generateMixedPractice as generateRepoMixedPractice,
  saveCanonicalQuestion,
  deleteCanonicalQuestion
} from './questionRepository';

// In-memory cache for ultra-fast lookup and zero latency
let memoryQuestionBank: QuestionBankItem[] = [...ALL_COMBINED_STARTER_QUESTIONS];
let isLoadedFromFirestore = false;

/**
 * Loads published questions from Firestore via unified questionRepository
 * Merges and deduplicates legacy questions and canonical questionBank
 */
export async function loadQuestionBank(forceReload = false, requireAuthoritativePublication = false): Promise<QuestionBankItem[]> {
  const unified = await loadUnifiedQuestionBank(forceReload, requireAuthoritativePublication);
  memoryQuestionBank = unified as QuestionBankItem[];
  isLoadedFromFirestore = true;
  return memoryQuestionBank;
}

/**
 * Gets all published questions for a subject and optional topic
 */
export async function getPublishedQuestions(
  subjectId?: 'history' | 'math_literacy',
  topicId?: string
): Promise<QuestionBankItem[]> {
  const all = await loadQuestionBank();
  return all.filter((item) => {
    if (item.status !== 'published') return false;
    if (subjectId && item.subjectId !== subjectId) return false;
    if (topicId && item.topicId !== topicId) return false;
    return true;
  });
}

/**
 * Gets real count of published questions for a specific topic
 */
export function getTopicQuestionCount(
  subjectId: 'history' | 'math_literacy',
  topicId: string
): number {
  return memoryQuestionBank.filter((item) => {
    return (
      item.subjectId === subjectId &&
      item.topicId === topicId &&
      item.status === 'published'
    );
  }).length;
}

/**
 * Result structure for test variant generation
 */
export interface TopicPracticeResult {
  questions: Question[];
  totalAvailable: number;
  requestedCount: number;
  message?: string;
  hasEnough: boolean;
}

/**
 * Generates a practice variant for a topic with SAFE zero-question handling
 * NEVER creates a 0-question attempt or crashes if fewer questions exist
 */
export async function generateTopicPractice(
  subjectId: 'history' | 'math_literacy',
  topicId: string,
  requestedCount = 10
): Promise<TopicPracticeResult> {
  const availableItems = await getPublishedQuestions(subjectId, topicId);
  const totalAvailable = availableItems.length;

  // CASE 1: Zero questions
  if (totalAvailable === 0) {
    return {
      questions: [],
      totalAvailable: 0,
      requestedCount,
      message: 'Бұл тақырып бойынша сұрақтар әлі дайын емес. Жаңа сұрақтар қосылғаннан кейін жаттығуды бастай аласыз.',
      hasEnough: false
    };
  }

  // Shuffle available questions
  const shuffled = [...availableItems].sort(() => Math.random() - 0.5);

  // CASE 2: Fewer questions than requested (e.g. 4 available, 10 requested)
  if (totalAvailable < requestedCount) {
    const questions = shuffled.map(bankItemToQuizQuestion);
    return {
      questions,
      totalAvailable,
      requestedCount,
      message: `Бұл тақырыпта әзірге ${totalAvailable} сұрақ бар. Барлық сұрақтар дайындалды!`,
      hasEnough: false
    };
  }

  // CASE 3: Enough questions available (e.g. 20 available, 10 requested)
  const selected = shuffled.slice(0, requestedCount);
  const questions = selected.map(bankItemToQuizQuestion);

  return {
    questions,
    totalAvailable,
    requestedCount,
    hasEnough: true
  };
}

/**
 * Generates a mixed subject practice variant (5, 10, 20, 30 questions)
 */
export async function generateMixedPractice(
  subjectId: 'history' | 'math_literacy',
  count = 15
): Promise<TopicPracticeResult> {
  const availableItems = await getPublishedQuestions(subjectId);
  const totalAvailable = availableItems.length;

  if (totalAvailable === 0) {
    return {
      questions: [],
      totalAvailable: 0,
      requestedCount: count,
      message: 'Бұл пән бойынша сұрақтар қоры бос.',
      hasEnough: false
    };
  }

  const shuffled = [...availableItems].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, Math.min(count, totalAvailable));

  return {
    questions: picked.map(bankItemToQuizQuestion),
    totalAvailable,
    requestedCount: count,
    message:
      totalAvailable < count
        ? `Пән бойынша әзірге ${totalAvailable} сұрақ бар.`
        : undefined,
    hasEnough: totalAvailable >= count
  };
}

/**
 * Validates a QuestionBankItem before saving
 */
export function validateQuestionBankItem(item: Partial<QuestionBankItem>): {
  isValid: boolean;
  error?: string;
} {
  if (!item.questionText || !item.questionText.trim()) {
    return { isValid: false, error: 'Сұрақ мәтіні бос болмауы керек.' };
  }

  if (!item.options || item.options.length !== 4) {
    return { isValid: false, error: 'Сұрақта нақты 4 жауап нұсқасы (A, B, C, D) болуы қажет.' };
  }

  const optionIds = item.options.map((o) => o.id);
  const uniqueIds = new Set(optionIds);
  if (uniqueIds.size !== 4) {
    return { isValid: false, error: 'Нұсқалар ID-лері қайталанбауы тиіс (A, B, C, D).' };
  }

  const emptyOption = item.options.find((o) => !o.text || !o.text.trim());
  if (emptyOption) {
    return { isValid: false, error: 'Барлық 4 жауап нұсқасы толтырылуы қажет.' };
  }

  if (!item.correctAnswer || !['A', 'B', 'C', 'D'].includes(item.correctAnswer)) {
    return { isValid: false, error: 'Дұрыс жауап A, B, C немесе D болуы керек.' };
  }

  if (!item.explanation || !item.explanation.trim()) {
    return { isValid: false, error: 'Сұрақтың қазақша түсіндірмесі толтырылуы қажет.' };
  }

  if (!item.subjectId || !['history', 'math_literacy'].includes(item.subjectId)) {
    return { isValid: false, error: 'Пән дұрыс таңдалмаған (history немесе math_literacy).' };
  }

  if (!item.topicId) {
    return { isValid: false, error: 'Тақырып таңдалмаған.' };
  }

  return { isValid: true };
}

/**
 * Checks for duplicates in the question bank using normalizedQuestionText
 */
export function checkForDuplicate(
  questionText: string,
  excludeId?: string
): QuestionBankItem | undefined {
  const norm = normalizeQuestionText(questionText);
  return memoryQuestionBank.find((item) => {
    if (excludeId && item.id === excludeId) return false;
    const itemNorm = item.normalizedQuestionText || normalizeQuestionText(item.questionText);
    return itemNorm === norm;
  });
}

/**
 * Saves or updates a question in the question bank (Firestore & Memory)
 */
export async function saveQuestionToBank(
  item: Partial<QuestionBankItem>,
  userEmail?: string
): Promise<{ success: boolean; id?: string; error?: string }> {
  const validation = validateQuestionBankItem(item);
  if (!validation.isValid) {
    return { success: false, error: validation.error };
  }

  const id = item.id || `qb_${item.subjectId === 'math_literacy' ? 'math' : 'hist'}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const normalized = normalizeQuestionText(item.questionText || '');

  // Check duplicate
  const duplicate = checkForDuplicate(item.questionText || '', item.id);
  if (duplicate && duplicate.id !== id) {
    return {
      success: false,
      error: `Мұндай сұрақ базада бұрыннан бар: «${duplicate.questionText.slice(0, 50)}...»`
    };
  }

  const fullItem: QuestionBankItem = {
    id,
    subjectId: item.subjectId as 'history' | 'math_literacy',
    sectionId: item.sectionId || 'general',
    topicId: item.topicId || 'general',
    topicName: item.topicName || item.topicId || 'Жалпы тақырып',
    questionText: item.questionText!.trim(),
    options: item.options!,
    correctAnswer: item.correctAnswer as 'A' | 'B' | 'C' | 'D',
    explanation: item.explanation!.trim(),
    difficulty: item.difficulty || 'medium',
    sourceType: item.sourceType || 'manual',
    status: item.status || 'published',
    ...(item.visibility ? { visibility: item.visibility } : !item.id ? { visibility: 'public' as const } : {}),
    createdAt: item.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    usageCount: item.usageCount || 0,
    normalizedQuestionText: normalized,
    verifiedBy: userEmail || item.verifiedBy
  };

  try {
    if (!item.visibility) {
      const existing = await getDoc(doc(db, 'questionBank', id));
      if (!existing.exists()) fullItem.visibility = 'public';
    }
    await setDoc(doc(db, 'questionBank', id), removeUndefined(fullItem), { merge: true });
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }

  // Update in-memory cache
  const idx = memoryQuestionBank.findIndex((q) => q.id === id);
  if (idx >= 0) {
    memoryQuestionBank[idx] = fullItem;
  } else {
    memoryQuestionBank.push(fullItem);
  }

  return { success: true, id };
}

/**
 * Deletes a question from the question bank
 */
export async function deleteQuestionFromBank(id: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, 'questionBank', id));
  } catch (err) {
    console.error('Firestore deleteQuestionFromBank failed:', err);
    return false;
  }

  memoryQuestionBank = memoryQuestionBank.filter((q) => q.id !== id);
  return true;
}

/**
 * Approves a question from needs_review to published
 */
export async function approveQuestionInBank(id: string, userEmail?: string): Promise<boolean> {
  try {
    await updateDoc(doc(db, 'questionBank', id), removeUndefined({
      status: 'published',
      verifiedBy: userEmail || 'admin',
      updatedAt: new Date().toISOString()
    }));
  } catch (err) {
    console.error('Firestore approveQuestionInBank failed:', err);
    return false;
  }

  const item = memoryQuestionBank.find((q) => q.id === id);
  if (item) {
    item.status = 'published';
    item.verifiedBy = userEmail || 'admin';
    item.updatedAt = new Date().toISOString();
  }

  return true;
}

/**
 * Statistics structure for topic breakdown
 */
export interface TopicStatItem {
  topicId: string;
  topicName: string;
  sectionId: string;
  sectionName: string;
  subjectId: 'history' | 'math_literacy';
  publishedCount: number;
  needsReviewCount: number;
  totalCount: number;
  targetCount: number;
  missingCount: number;
}

/**
 * Gets real question statistics per topic for admin dashboard
 */
export async function getTopicStatsSummary(
  subjectId: 'history' | 'math_literacy'
): Promise<{
  sections: SectionDefinition[];
  topicStats: TopicStatItem[];
  totalPublished: number;
  totalNeedsReview: number;
  totalMissing: number;
}> {
  await loadQuestionBank();

  const sections =
    subjectId === 'math_literacy'
      ? MATH_LITERACY_SECTIONS
      : KAZAKHSTAN_HISTORY_SECTIONS;

  const allTopics: TopicDefinition[] = sections.flatMap((s) => s.topics);

  let totalPublished = 0;
  let totalNeedsReview = 0;
  let totalMissing = 0;

  const topicStats: TopicStatItem[] = allTopics.map((top) => {
    const topicQuestions = memoryQuestionBank.filter(
      (q) => q.subjectId === subjectId && q.topicId === top.id
    );

    const publishedCount = topicQuestions.filter((q) => q.status === 'published').length;
    const needsReviewCount = topicQuestions.filter((q) => q.status === 'needs_review').length;
    const totalCount = topicQuestions.length;
    const targetCount = top.targetCount || 20;
    const missingCount = Math.max(targetCount - publishedCount, 0);

    totalPublished += publishedCount;
    totalNeedsReview += needsReviewCount;
    totalMissing += missingCount;

    return {
      topicId: top.id,
      topicName: top.name,
      sectionId: top.sectionId,
      sectionName: top.sectionName,
      subjectId,
      publishedCount,
      needsReviewCount,
      totalCount,
      targetCount,
      missingCount
    };
  });

  return {
    sections,
    topicStats,
    totalPublished,
    totalNeedsReview,
    totalMissing
  };
}

/**
 * Seeds starter questions into Firestore in clean batches of 25 (Admin utility)
 */
export async function syncStarterQuestionsToFirestore(
  onProgress?: (synced: number, total: number) => void
): Promise<{ totalSynced: number }> {
  const items = ALL_COMBINED_STARTER_QUESTIONS;
  const total = items.length;
  let synced = 0;

  const batchSize = 25;
  for (let i = 0; i < total; i += batchSize) {
    const chunk = items.slice(i, i + batchSize);
    const batch = writeBatch(db);

    chunk.forEach((item) => {
      const ref = doc(db, 'questionBank', item.id);
      batch.set(ref, removeUndefined(item), { merge: true });
    });

    try {
      await batch.commit();
      synced += chunk.length;
      if (onProgress) onProgress(synced, total);
    } catch (e) {
      throw e;
    }
  }

  isLoadedFromFirestore = false;
  await loadQuestionBank(true);
  return { totalSynced: synced };
}
