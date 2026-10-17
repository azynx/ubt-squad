import { ALL_COMBINED_STARTER_QUESTIONS } from '../data/questionBank';
import type { QuestionBankItem } from '../data/questionBank/types';
import { normalizeQuestionText } from '../data/questionBank/types';

export interface TopicStatItem {
  topicId: string;
  topicName: string;
  sectionId: string;
  count: number;
  publishedCount: number;
}

export async function loadQuestionBank(subject?: string): Promise<QuestionBankItem[]> {
  const all = [...ALL_COMBINED_STARTER_QUESTIONS];
  if (subject) {
    return all.filter(q => q.subjectId === subject);
  }
  return all;
}

export async function getTopicStatsSummary(subject: string): Promise<TopicStatItem[]> {
  const questions = await loadQuestionBank(subject);
  const map = new Map<string, TopicStatItem>();
  for (const q of questions) {
    const existing = map.get(q.topicId) || {
      topicId: q.topicId,
      topicName: q.topicName,
      sectionId: q.sectionId,
      count: 0,
      publishedCount: 0
    };
    existing.count++;
    if (q.status === 'published') {
      existing.publishedCount++;
    }
    map.set(q.topicId, existing);
  }
  return Array.from(map.values());
}

export async function saveQuestionToBank(item: QuestionBankItem): Promise<void> {
  const idx = ALL_COMBINED_STARTER_QUESTIONS.findIndex(q => q.id === item.id);
  if (idx >= 0) {
    ALL_COMBINED_STARTER_QUESTIONS[idx] = item;
  } else {
    ALL_COMBINED_STARTER_QUESTIONS.push(item);
  }
}

export async function deleteQuestionFromBank(id: string): Promise<void> {
  const idx = ALL_COMBINED_STARTER_QUESTIONS.findIndex(q => q.id === id);
  if (idx >= 0) {
    ALL_COMBINED_STARTER_QUESTIONS.splice(idx, 1);
  }
}

export async function approveQuestionInBank(id: string, userEmail: string): Promise<void> {
  const item = ALL_COMBINED_STARTER_QUESTIONS.find(q => q.id === id);
  if (item) {
    item.status = 'published';
    item.verifiedBy = userEmail;
    item.updatedAt = new Date().toISOString();
  }
}

export async function bulkApproveQuestions(ids: string[], userEmail: string): Promise<{ successCount: number; errors: string[] }> {
  let count = 0;
  for (const id of ids) {
    const item = ALL_COMBINED_STARTER_QUESTIONS.find(q => q.id === id);
    if (item) {
      item.status = 'published';
      item.verifiedBy = userEmail;
      item.updatedAt = new Date().toISOString();
      count++;
    }
  }
  return { successCount: count, errors: [] };
}

export function isMathQuestionValidated(q: QuestionBankItem): boolean {
  return Boolean(q.options && q.options.length >= 4 && q.correctAnswer);
}

export function findDuplicateInList(q: QuestionBankItem, list: QuestionBankItem[]): QuestionBankItem | undefined {
  const norm = normalizeQuestionText(q.questionText);
  if (!norm) return undefined;
  return list.find(item => item.id !== q.id && normalizeQuestionText(item.questionText) === norm);
}

export async function syncStarterQuestionsToFirestore(subject: string): Promise<{ synced: number }> {
  return { synced: 0 };
}
