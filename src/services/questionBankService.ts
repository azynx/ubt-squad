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

  // Look up existing question if editing/updating
  const existingInMemory = memoryQuestionBank.find((q) => q.id === id) || ALL_COMBINED_STARTER_QUESTIONS.find((q) => q.id === id);

  const fullItem: QuestionBankItem = {
    id,
    subjectId: (item.subjectId || existingInMemory?.subjectId) as 'history' | 'math_literacy',
    sectionId: item.sectionId || existingInMemory?.sectionId || 'general',
    topicId: item.topicId || existingInMemory?.topicId || 'general',
    topicName: item.topicName || item.topicId || existingInMemory?.topicName || 'Жалпы тақырып',
    questionText: item.questionText!.trim(),
    options: item.options || existingInMemory?.options!,
    correctAnswer: (item.correctAnswer || existingInMemory?.correctAnswer) as 'A' | 'B' | 'C' | 'D',
    explanation: (item.explanation || existingInMemory?.explanation || '').trim(),
    difficulty: item.difficulty || existingInMemory?.difficulty || 'medium',
    sourceType: item.sourceType || existingInMemory?.sourceType || 'manual',
    status: item.status || existingInMemory?.status || 'published',
    visibility: item.visibility || existingInMemory?.visibility || 'public',
    createdAt: item.createdAt || existingInMemory?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    usageCount: item.usageCount ?? existingInMemory?.usageCount ?? 0,
    normalizedQuestionText: normalized,
    verifiedBy: userEmail || item.verifiedBy || existingInMemory?.verifiedBy,
    ...(existingInMemory?.tags || item.tags ? { tags: item.tags || existingInMemory?.tags } : {}),
    ...(existingInMemory?.diagram || item.diagram ? { diagram: item.diagram || existingInMemory?.diagram } : {}),
    ...(existingInMemory?.authorId || item.authorId ? { authorId: item.authorId || existingInMemory?.authorId } : {}),
    ...(existingInMemory?.creatorName || item.creatorName ? { creatorName: item.creatorName || existingInMemory?.creatorName } : {}),
    ...(existingInMemory?.xpReward || item.xpReward ? { xpReward: item.xpReward || existingInMemory?.xpReward } : {})
  };

  try {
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
 * Deletes a question from the question bank (Firestore & Memory)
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
 * Approves a question from needs_review to published.
 * Safely supports both existing Firestore questions and local starter/canonical questions not yet persisted.
 * Preserves all complete question fields and writes with setDoc(..., { merge: true }).
 */
export async function approveQuestionInBank(id: string, userEmail?: string): Promise<boolean> {
  const existing = memoryQuestionBank.find((q) => q.id === id) || ALL_COMBINED_STARTER_QUESTIONS.find((q) => q.id === id);
  if (!existing) {
    console.error('approveQuestionInBank: Question not found in memory bank:', id);
    return false;
  }

  const now = new Date().toISOString();
  const updatedItem: QuestionBankItem = {
    id: existing.id,
    subjectId: existing.subjectId,
    sectionId: existing.sectionId || 'general',
    topicId: existing.topicId || 'general',
    topicName: existing.topicName || 'Жалпы тақырып',
    questionText: existing.questionText.trim(),
    options: existing.options,
    correctAnswer: existing.correctAnswer,
    explanation: existing.explanation.trim(),
    difficulty: existing.difficulty || 'medium',
    sourceType: existing.sourceType || 'manual',
    status: 'published',
    visibility: 'public',
    createdAt: existing.createdAt || now,
    updatedAt: now,
    usageCount: existing.usageCount || 0,
    normalizedQuestionText: existing.normalizedQuestionText || normalizeQuestionText(existing.questionText),
    verifiedBy: userEmail || 'admin',
    ...(existing.tags ? { tags: existing.tags } : {}),
    ...(existing.diagram ? { diagram: existing.diagram } : {}),
    ...(existing.authorId ? { authorId: existing.authorId } : {}),
    ...(existing.creatorName ? { creatorName: existing.creatorName } : {}),
    ...(existing.xpReward ? { xpReward: existing.xpReward } : {})
  };

  try {
    // Persist with setDoc and merge: true so it creates missing docs and updates existing ones
    await setDoc(doc(db, 'questionBank', id), removeUndefined(updatedItem), { merge: true });
  } catch (err) {
    console.error('Firestore approveQuestionInBank failed:', err);
    return false;
  }

  const idx = memoryQuestionBank.findIndex((q) => q.id === id);
  if (idx >= 0) {
    memoryQuestionBank[idx] = updatedItem;
  } else {
    memoryQuestionBank.push(updatedItem);
  }

  return true;
}

/**
 * Safely approves multiple questions in bulk.
 * Respects Firestore batch limits (chunks up to 100).
 * Writes complete question documents for both synced and unsynced local questions.
 */
export async function bulkApproveQuestions(
  ids: string[],
  userEmail?: string
): Promise<{ success: boolean; count: number; error?: string }> {
  if (!ids || ids.length === 0) return { success: true, count: 0 };
  const uniqueIds = Array.from(new Set(ids));
  const now = new Date().toISOString();
  const admin = userEmail || 'admin';
  const toApprove: QuestionBankItem[] = [];

  for (const id of uniqueIds) {
    const existing = memoryQuestionBank.find((q) => q.id === id) || ALL_COMBINED_STARTER_QUESTIONS.find((q) => q.id === id);
    if (!existing) continue;

    const fullItem: QuestionBankItem = {
      id: existing.id,
      subjectId: existing.subjectId,
      sectionId: existing.sectionId || 'general',
      topicId: existing.topicId || 'general',
      topicName: existing.topicName || 'Жалпы тақырып',
      questionText: existing.questionText.trim(),
      options: existing.options,
      correctAnswer: existing.correctAnswer,
      explanation: existing.explanation.trim(),
      difficulty: existing.difficulty || 'medium',
      sourceType: existing.sourceType || 'manual',
      status: 'published',
      visibility: 'public',
      createdAt: existing.createdAt || now,
      updatedAt: now,
      usageCount: existing.usageCount || 0,
      normalizedQuestionText: existing.normalizedQuestionText || normalizeQuestionText(existing.questionText),
      verifiedBy: admin,
      ...(existing.tags ? { tags: existing.tags } : {}),
      ...(existing.diagram ? { diagram: existing.diagram } : {}),
      ...(existing.authorId ? { authorId: existing.authorId } : {}),
      ...(existing.creatorName ? { creatorName: existing.creatorName } : {}),
      ...(existing.xpReward ? { xpReward: existing.xpReward } : {})
    };
    toApprove.push(fullItem);
  }

  if (toApprove.length === 0) {
    return { success: true, count: 0 };
  }

  // Chunk into safe batches of 100 to stay well within the 500 Firestore limit
  const chunkSize = 100;
  try {
    for (let i = 0; i < toApprove.length; i += chunkSize) {
      const chunk = toApprove.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const ref = doc(db, 'questionBank', item.id);
        batch.set(ref, removeUndefined(item), { merge: true });
      }
      await batch.commit();
    }
  } catch (err) {
    console.error('Firestore bulkApproveQuestions failed:', err);
    return { success: false, count: 0, error: err instanceof Error ? err.message : String(err) };
  }

  // Update in-memory cache
  for (const item of toApprove) {
    const idx = memoryQuestionBank.findIndex((q) => q.id === item.id);
    if (idx >= 0) {
      memoryQuestionBank[idx] = item;
    } else {
      memoryQuestionBank.push(item);
    }
  }

  return { success: true, count: toApprove.length };
}

/**
 * Checks if a question has verified math validity (options parsed, answer valid, explanation present)
 */
export function isMathQuestionValidated(q: QuestionBankItem): boolean {
  if (q.subjectId !== 'math_literacy') return false;
  if (!q.options || q.options.length !== 4) return false;
  if (!['A', 'B', 'C', 'D'].includes(q.correctAnswer)) return false;
  const correctOpt = q.options.find((o) => o.id === q.correctAnswer);
  if (!correctOpt || !correctOpt.text.trim()) return false;
  return !!q.explanation && q.explanation.length > 5;
}

/**
 * Detects if a question appears to have a potential duplicate in a list of questions
 */
export function findDuplicateInList(
  q: QuestionBankItem,
  list: QuestionBankItem[]
): QuestionBankItem | undefined {
  const norm = q.normalizedQuestionText || normalizeQuestionText(q.questionText);
  if (!norm || norm.length < 10) return undefined;
  return list.find(
    (other) =>
      other.id !== q.id &&
      (other.normalizedQuestionText || normalizeQuestionText(other.questionText)) === norm
  );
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
