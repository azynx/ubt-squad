import { QuestionBankItem } from './types';
import { SECTION_1_NUMERIC_QUESTIONS } from './mathQuestions/section1Numeric';
import { SECTION_2_UNCERTAINTY_QUESTIONS } from './mathQuestions/section2Uncertainty';
import { SECTION_3_DEPENDENCIES_QUESTIONS } from './mathQuestions/section3Dependencies';
import { SECTION_4_SPACE_QUESTIONS } from './mathQuestions/section4Space';

import { SECTION_1_ANCIENT_QUESTIONS } from './historyQuestions/section1Ancient';
import { SECTION_2_MEDIEVAL_QUESTIONS } from './historyQuestions/section2Medieval';
import { SECTION_3_KHANATE_QUESTIONS } from './historyQuestions/section3Khanate';
import { SECTION_4_MODERN_QUESTIONS } from './historyQuestions/section4Modern';

import { historyQuestions } from '../historyQuestions';
import { mathQuestions } from '../mathQuestions';
import { normalizeQuestionText } from './types';
import { EXPANDED_MATH_QUESTIONS, EXPANDED_HISTORY_QUESTIONS } from './expansion';

// =========================================================================
// 1. ALL MATHEMATICAL LITERACY STARTER QUESTIONS
// =========================================================================
export const ALL_STARTER_MATH_QUESTIONS: QuestionBankItem[] = [
  ...SECTION_1_NUMERIC_QUESTIONS,
  ...SECTION_2_UNCERTAINTY_QUESTIONS,
  ...SECTION_3_DEPENDENCIES_QUESTIONS,
  ...SECTION_4_SPACE_QUESTIONS,
  ...EXPANDED_MATH_QUESTIONS
];

// =========================================================================
// 2. ALL KAZAKHSTAN HISTORY STARTER QUESTIONS
// =========================================================================
export const ALL_STARTER_HISTORY_QUESTIONS: QuestionBankItem[] = [
  ...SECTION_1_ANCIENT_QUESTIONS,
  ...SECTION_2_MEDIEVAL_QUESTIONS,
  ...SECTION_3_KHANATE_QUESTIONS,
  ...SECTION_4_MODERN_QUESTIONS,
  ...EXPANDED_HISTORY_QUESTIONS
];

// Helper to migrate an existing frontend Question to QuestionBankItem
function migrateExistingQuestion(q: any, defaultTopicId: string, subjectId: 'history' | 'math_literacy', sectionId: string): QuestionBankItem {
  return {
    id: q.id,
    subjectId,
    sectionId,
    topicId: defaultTopicId,
    topicName: q.topic || 'Жалпы тақырып',
    questionText: q.question,
    options: q.options.map((opt: any, idx: number) => ({
      id: (['A', 'B', 'C', 'D'][idx] || opt.id) as 'A' | 'B' | 'C' | 'D',
      text: opt.text
    })),
    correctAnswer: (['A', 'B', 'C', 'D'].includes(q.correctAnswerId)
      ? q.correctAnswerId
      : 'A') as 'A' | 'B' | 'C' | 'D',
    explanation: q.explanation || 'Түсіндірме берілген.',
    difficulty: q.difficulty === 'hard' || q.difficulty === 'boss' ? 'hard' : q.difficulty === 'easy' ? 'easy' : 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: q.createdAt || '2025-01-01T00:00:00Z',
    usageCount: 5,
    normalizedQuestionText: normalizeQuestionText(q.question)
  };
}

// Map existing legacy history questions into their corresponding new topic IDs
export const MIGRATED_LEGACY_HISTORY_QUESTIONS: QuestionBankItem[] = historyQuestions.map((q) => {
  const t = (q.topic || '').toLowerCase();
  let topicId = 'stone_age';
  let sectionId = 'hist_ancient';

  if (t.includes('сақ')) {
    topicId = 'saka_tribes';
    sectionId = 'hist_ancient';
  } else if (t.includes('ғұн')) {
    topicId = 'xiongnu_huns';
    sectionId = 'hist_ancient';
  } else if (t.includes('түрік')) {
    topicId = 'turkic_khaganate';
    sectionId = 'hist_medieval';
  } else if (t.includes('хандығы') || t.includes('қасым') || t.includes('хақназар') || t.includes('есім') || t.includes('жәңгір') || t.includes('тәуке')) {
    topicId = 'khanate_foundation';
    sectionId = 'hist_khanate';
  } else if (t.includes('абылай') || t.includes('кенесары')) {
    topicId = 'abylai_kenesary';
    sectionId = 'hist_modern';
  } else if (t.includes('алаш')) {
    topicId = 'alash_movement';
    sectionId = 'hist_modern';
  } else if (t.includes('кеңес') || t.includes('соғыс')) {
    topicId = 'soviet_period_ww2';
    sectionId = 'hist_modern';
  } else if (t.includes('тәуелсіз')) {
    topicId = 'zheltoksan_independence';
    sectionId = 'hist_modern';
  }

  return migrateExistingQuestion(q, topicId, 'history', sectionId);
});

// Map existing legacy math questions
export const MIGRATED_LEGACY_MATH_QUESTIONS: QuestionBankItem[] = mathQuestions.map((q) => {
  const t = (q.topic || '').toLowerCase();
  let topicId = 'numeric_expressions';
  let sectionId = 'numeric_reasoning';

  if (t.includes('пайыз')) {
    topicId = 'percentages_diagrams';
    sectionId = 'numeric_reasoning';
  } else if (t.includes('пропорция') || t.includes('жұмыс') || t.includes('жылдамдық') || t.includes('қашықтық') || t.includes('уақыт')) {
    topicId = 'word_problems_equations';
    sectionId = 'numeric_reasoning';
  } else if (t.includes('орташа') || t.includes('медиана')) {
    topicId = 'mean_range_median_mode';
    sectionId = 'uncertainty';
  } else if (t.includes('ықтималдық') || t.includes('кестелер') || t.includes('диаграммалар')) {
    topicId = 'statistics_probability';
    sectionId = 'uncertainty';
  } else if (t.includes('геометрия')) {
    topicId = 'geometry_logic';
    sectionId = 'space_and_shape';
  }

  return migrateExistingQuestion(q, topicId, 'math_literacy', sectionId);
});

// Deduplicate helper
function mergeAndDeduplicate(existing: QuestionBankItem[], incoming: QuestionBankItem[]): QuestionBankItem[] {
  const map = new Map<string, QuestionBankItem>();
  
  existing.forEach((item) => {
    const key = item.normalizedQuestionText || normalizeQuestionText(item.questionText);
    map.set(key, item);
  });

  incoming.forEach((item) => {
    const key = item.normalizedQuestionText || normalizeQuestionText(item.questionText);
    if (!map.has(key)) {
      map.set(key, item);
    }
  });

  return Array.from(map.values());
}

// Combined Starter Datasets with preserved legacy questions
export const ALL_COMBINED_STARTER_MATH: QuestionBankItem[] = mergeAndDeduplicate(
  ALL_STARTER_MATH_QUESTIONS,
  MIGRATED_LEGACY_MATH_QUESTIONS
);

export const ALL_COMBINED_STARTER_HISTORY: QuestionBankItem[] = mergeAndDeduplicate(
  ALL_STARTER_HISTORY_QUESTIONS,
  MIGRATED_LEGACY_HISTORY_QUESTIONS
);

export const ALL_COMBINED_STARTER_QUESTIONS: QuestionBankItem[] = [
  ...ALL_COMBINED_STARTER_MATH,
  ...ALL_COMBINED_STARTER_HISTORY
];
