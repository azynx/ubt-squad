/**
 * UBT SQUAD — Universal Education Core Types, Content Provenance, Editorial Workflow,
 * Dynamic Exam Configuration, Monetization Tiers & Universal Question Engine Validator.
 */

export type ExamId = 'ent' | 'ielts' | 'sat';
export type ContentLang = 'kk' | 'ru' | 'en';
export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'exam';

/** Strict editorial pipeline: AI-generated drafts can NEVER skip HUMAN_REVIEW & VERIFIED. */
export type EditorialStatus =
  | 'DRAFT'
  | 'AI_GENERATED'
  | 'HUMAN_REVIEW'
  | 'VERIFIED'
  | 'PUBLISHED'
  | 'ARCHIVED';

export const ALLOWED_EDITORIAL_TRANSITIONS: Record<EditorialStatus, EditorialStatus[]> = {
  DRAFT: ['HUMAN_REVIEW', 'ARCHIVED'],
  AI_GENERATED: ['HUMAN_REVIEW', 'ARCHIVED'],
  HUMAN_REVIEW: ['VERIFIED', 'DRAFT', 'ARCHIVED'],
  VERIFIED: ['PUBLISHED', 'HUMAN_REVIEW', 'ARCHIVED'],
  PUBLISHED: ['ARCHIVED', 'HUMAN_REVIEW'],
  ARCHIVED: ['DRAFT', 'HUMAN_REVIEW'],
};

export function canTransitionEditorialStatus(from: EditorialStatus, to: EditorialStatus): boolean {
  return ALLOWED_EDITORIAL_TRANSITIONS[from]?.includes(to) ?? false;
}

/** Mandatory provenance record for every course, chapter, lesson, question, and imported file. */
export interface ContentProvenance {
  sourceUrl: string;
  originalAuthor: string;
  sourceTitle: string;
  license: string;
  copyrightOwner: string;
  attribution: string;
  dateImported: string;
  contentVersion: string;
  commercialUsagePermission: boolean;
  adaptationPermission: boolean;
  verificationStatus: EditorialStatus;
  reviewer?: string;
}

export type UniversalQuestionType =
  | 'multiple_choice'
  | 'multiple_select'
  | 'true_false'
  | 'fill_blank'
  | 'matching'
  | 'numeric'
  | 'text'
  | 'diagram'
  | 'audio'
  | 'reading_comprehension';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface UniversalQuestion {
  id: string;
  exam: ExamId;
  subject: string;
  topic: string;
  subtopic?: string;
  language: ContentLang;
  difficulty: DifficultyLevel;
  questionType: UniversalQuestionType;
  questionText: string;
  passageText?: string;
  audioUrl?: string;
  diagramUrl?: string;
  options?: QuestionOption[];
  /** Canonical answer: option id, string[], numeric string, or match map. */
  correctAnswer: string | string[] | Record<string, string>;
  /** Optional mathematical check expression e.g. "2*x + 4 = 10" -> expected numeric result. */
  mathCheck?: { expression: string; expected: number; tolerance?: number };
  detailedExplanation: string;
  commonMistakes?: string[];
  skillTags: string[];
  provenance: ContentProvenance;
}

export interface QuestionValidationReport {
  valid: boolean;
  errors: string[];
  warnings: string[];
  checksPassed: string[];
}

/** Safe deterministic math expression evaluator (numbers & basic arithmetic only, no eval). */
export function evaluateSafeArithmetic(expr: string): number | null {
  const cleaned = expr.replace(/\s+/g, '');
  if (!/^[0-9+\-*/().^]+$/.test(cleaned) || cleaned.length > 80) return null;
  try {
    // Parse strictly via recursive descent: + - * / ^ and parentheses
    let pos = 0;
    const peek = () => cleaned[pos];
    const consume = () => cleaned[pos++];

    const parseExpr = (): number => {
      let left = parseTerm();
      while (peek() === '+' || peek() === '-') {
        const op = consume();
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };
    const parseTerm = (): number => {
      let left = parsePower();
      while (peek() === '*' || peek() === '/') {
        const op = consume();
        const right = parsePower();
        if (op === '/' && right === 0) return NaN;
        left = op === '*' ? left * right : left / right;
      }
      return left;
    };
    const parsePower = (): number => {
      let base = parseUnary();
      if (peek() === '^') {
        consume();
        const exp = parsePower();
        base = Math.pow(base, exp);
      }
      return base;
    };
    const parseUnary = (): number => {
      if (peek() === '-') {
        consume();
        return -parseUnary();
      }
      if (peek() === '+') {
        consume();
        return parseUnary();
      }
      return parsePrimary();
    };
    const parsePrimary = (): number => {
      if (peek() === '(') {
        consume();
        const v = parseExpr();
        if (consume() !== ')') return NaN;
        return v;
      }
      const start = pos;
      while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos])) pos++;
      if (start === pos) return NaN;
      return Number(cleaned.slice(start, pos));
    };

    const result = parseExpr();
    if (pos !== cleaned.length || !Number.isFinite(result)) return null;
    return result;
  } catch {
    return null;
  }
}

/**
 * Programmatic Question Engine Validator:
 * Checks key existence, duplicate/ambiguous options, explanation consistency,
 * topic/skill metadata, provenance compliance, and optional deterministic math sanity.
 */
export function validateUniversalQuestion(q: UniversalQuestion): QuestionValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const checksPassed: string[] = [];

  if (!q.id?.trim()) errors.push('Missing question ID.');
  if (!q.questionText?.trim() || q.questionText.trim().length < 6) {
    errors.push('Question text is empty or too short.');
  } else {
    checksPassed.push('question_text_present');
  }

  if (!q.subject?.trim() || !q.topic?.trim()) {
    errors.push('Subject and topic are required.');
  } else {
    checksPassed.push('topic_metadata_present');
  }

  if (!q.detailedExplanation?.trim() || q.detailedExplanation.trim().length < 12) {
    errors.push('Detailed explanation is missing or too brief (< 12 chars).');
  } else {
    checksPassed.push('explanation_present');
  }

  // Provenance & legal checks
  if (!q.provenance?.sourceTitle?.trim() || !q.provenance?.license?.trim()) {
    errors.push('Content provenance (sourceTitle and license) is required.');
  } else {
    checksPassed.push('provenance_present');
    if (/NC|NonCommercial/i.test(q.provenance.license) && q.provenance.commercialUsagePermission) {
      errors.push('License conflict: NonCommercial license cannot have commercialUsagePermission=true.');
    }
    if (q.provenance.verificationStatus === 'AI_GENERATED') {
      warnings.push('AI_GENERATED items require HUMAN_REVIEW and VERIFIED before PUBLISHED.');
    }
  }

  // Answer key & options checks by question type
  const choiceTypes: UniversalQuestionType[] = ['multiple_choice', 'multiple_select', 'true_false'];
  if (choiceTypes.includes(q.questionType)) {
    const opts = q.options ?? [];
    if (opts.length < 2) {
      errors.push(`Question type "${q.questionType}" requires at least 2 options.`);
    } else {
      const ids = opts.map((o) => o.id.trim());
      if (new Set(ids).size !== ids.length) errors.push('Duplicate option IDs found.');
      const normalizedTexts = opts.map((o) => o.text.trim().toLowerCase());
      if (new Set(normalizedTexts).size !== normalizedTexts.length) {
        errors.push('Ambiguous duplicate option texts detected.');
      } else {
        checksPassed.push('options_unique');
      }

      const idSet = new Set(ids);
      if (q.questionType === 'multiple_select') {
        const ansArr = Array.isArray(q.correctAnswer) ? q.correctAnswer : [];
        if (ansArr.length === 0) {
          errors.push('multiple_select requires a non-empty array of correct answer option IDs.');
        } else if (!ansArr.every((a) => idSet.has(a))) {
          errors.push('One or more correctAnswer IDs do not exist in options.');
        } else {
          checksPassed.push('correct_answer_exists');
        }
      } else {
        const ans = typeof q.correctAnswer === 'string' ? q.correctAnswer.trim() : '';
        if (!ans || !idSet.has(ans)) {
          errors.push(`Correct answer "${ans}" does not match any option ID.`);
        } else {
          checksPassed.push('correct_answer_exists');
          // Check for blatant contradiction between explanation and key (e.g. explanation states a different option letter)
          const expl = q.detailedExplanation;
          const explicitLetterMatch = expl.match(/(?:правильный ответ|дұрыс жауап|correct answer)\s*[:\-–—]?\s*\b([A-F])\b/i);
          if (explicitLetterMatch && explicitLetterMatch[1].toUpperCase() !== ans.toUpperCase()) {
            errors.push(
              `Explanation contradicts answer key: explanation states "${explicitLetterMatch[1]}" while key is "${ans}".`,
            );
          } else {
            checksPassed.push('explanation_key_consistent');
          }
        }
      }
    }
  } else if (q.questionType === 'numeric') {
    const num = Number(typeof q.correctAnswer === 'string' ? q.correctAnswer.replace(',', '.') : NaN);
    if (!Number.isFinite(num)) {
      errors.push('Numeric question requires a valid finite numeric correctAnswer.');
    } else {
      checksPassed.push('numeric_answer_valid');
    }
  } else if (q.questionType === 'matching') {
    if (!q.correctAnswer || typeof q.correctAnswer !== 'object' || Array.isArray(q.correctAnswer) || !Object.keys(q.correctAnswer).length) {
      errors.push('Matching question requires a non-empty key-value map for correctAnswer.');
    } else {
      checksPassed.push('matching_map_valid');
    }
  } else {
    const ans = Array.isArray(q.correctAnswer)
      ? q.correctAnswer.join('').trim()
      : typeof q.correctAnswer === 'string'
        ? q.correctAnswer.trim()
        : '';
    if (!ans) errors.push('Correct answer cannot be empty.');
    else checksPassed.push('correct_answer_exists');
  }

  // Optional deterministic math verification
  if (q.mathCheck) {
    const computed = evaluateSafeArithmetic(q.mathCheck.expression);
    const tol = q.mathCheck.tolerance ?? 1e-6;
    if (computed === null) {
      errors.push(`Invalid mathCheck expression: "${q.mathCheck.expression}".`);
    } else if (Math.abs(computed - q.mathCheck.expected) > tol) {
      errors.push(
        `Math verification failed: "${q.mathCheck.expression}" = ${computed}, expected ${q.mathCheck.expected}.`,
      );
    } else {
      checksPassed.push('math_verified');
    }
  }

  if (!q.skillTags?.length) warnings.push('No skillTags assigned (reduces Weakness Hunter precision).');

  return { valid: errors.length === 0, errors, warnings, checksPassed };
}

/** Strips answer keys and explanations before sending a question to an active student exam attempt. */
export function redactAnswerKeyForAttempt(q: UniversalQuestion): Omit<UniversalQuestion, 'correctAnswer' | 'detailedExplanation' | 'commonMistakes' | 'mathCheck'> {
  const { correctAnswer: _c, detailedExplanation: _e, commonMistakes: _m, mathCheck: _mc, ...safe } = q;
  return safe;
}

/* ── Dynamic Exam Configuration (Admin-editable, never hardcoded forever) ── */

export interface ExamSubjectConfig {
  id: string;
  titleKk: string;
  titleRu: string;
  titleEn: string;
  mandatory: boolean;
  questionCount: number;
  maxScore: number;
  enabled: boolean;
  nctSpecCode?: string;
}

export interface DynamicExamConfig {
  exam: ExamId;
  version: string;
  updatedAt: string;
  totalMinutes: number;
  maxScore: number;
  disclaimer: { kk: string; ru: string; en: string };
  subjects: ExamSubjectConfig[];
}

export const DEFAULT_EXAM_CONFIGS: Record<ExamId, DynamicExamConfig> = {
  ent: {
    exam: 'ent',
    version: 'NCT-2026.1',
    updatedAt: '2026-12-13T00:00:00.000Z',
    totalMinutes: 240,
    maxScore: 140,
    disclaimer: {
      kk: 'ҰТО спецификациясына бейімделген оқу бағдарламасы (басқару панелінен өзгертіледі).',
      ru: 'Учебная структура адаптирована под спецификацию НЦТ (редактируется из админ-панели).',
      en: 'Structured to align with Kazakhstan NCT specifications (admin-configurable).',
    },
    subjects: [
      { id: 'history', titleKk: 'Қазақстан тарихы', titleRu: 'История Казахстана', titleEn: 'History of Kazakhstan', mandatory: true, questionCount: 20, maxScore: 20, enabled: true, nctSpecCode: 'NCT-HIST' },
      { id: 'math_literacy', titleKk: 'Математикалық сауаттылық', titleRu: 'Математическая грамотность', titleEn: 'Math Literacy', mandatory: true, questionCount: 10, maxScore: 10, enabled: true, nctSpecCode: 'NCT-MLIT' },
      { id: 'reading_literacy', titleKk: 'Оқу сауаттылығы', titleRu: 'Грамотность чтения', titleEn: 'Reading Literacy', mandatory: true, questionCount: 10, maxScore: 10, enabled: true, nctSpecCode: 'NCT-RLIT' },
      { id: 'math', titleKk: 'Математика', titleRu: 'Математика', titleEn: 'Mathematics', mandatory: false, questionCount: 40, maxScore: 50, enabled: true, nctSpecCode: 'NCT-MATH' },
      { id: 'physics', titleKk: 'Физика', titleRu: 'Физика', titleEn: 'Physics', mandatory: false, questionCount: 40, maxScore: 50, enabled: true, nctSpecCode: 'NCT-PHYS' },
      { id: 'chemistry', titleKk: 'Химия', titleRu: 'Химия', titleEn: 'Chemistry', mandatory: false, questionCount: 40, maxScore: 50, enabled: true, nctSpecCode: 'NCT-CHEM' },
      { id: 'biology', titleKk: 'Биология', titleRu: 'Биология', titleEn: 'Biology', mandatory: false, questionCount: 40, maxScore: 50, enabled: true, nctSpecCode: 'NCT-BIO' },
      { id: 'geography', titleKk: 'География', titleRu: 'География', titleEn: 'Geography', mandatory: false, questionCount: 40, maxScore: 50, enabled: true, nctSpecCode: 'NCT-GEO' },
      { id: 'informatics', titleKk: 'Информатика', titleRu: 'Информатика', titleEn: 'Informatics', mandatory: false, questionCount: 40, maxScore: 50, enabled: true, nctSpecCode: 'NCT-INF' },
      { id: 'world_history', titleKk: 'Дүниежүзі тарихы', titleRu: 'Всемирная история', titleEn: 'World History', mandatory: false, questionCount: 40, maxScore: 50, enabled: true, nctSpecCode: 'NCT-WHIST' },
      { id: 'kazakh_lang', titleKk: 'Қазақ тілі және әдебиеті', titleRu: 'Казахский язык и литература', titleEn: 'Kazakh Language & Lit', mandatory: false, questionCount: 40, maxScore: 50, enabled: true, nctSpecCode: 'NCT-KAZ' },
      { id: 'english', titleKk: 'Ағылшын тілі', titleRu: 'Английский язык', titleEn: 'English', mandatory: false, questionCount: 40, maxScore: 50, enabled: true, nctSpecCode: 'NCT-ENG' },
      { id: 'law', titleKk: 'Құқық негіздері', titleRu: 'Основы права', titleEn: 'Foundations of Law', mandatory: false, questionCount: 40, maxScore: 50, enabled: true, nctSpecCode: 'NCT-LAW' },
    ],
  },
  ielts: {
    exam: 'ielts',
    version: 'IELTS-2026.1',
    updatedAt: '2026-12-13T00:00:00.000Z',
    totalMinutes: 165,
    maxScore: 9,
    disclaimer: {
      kk: 'AI бағалауы — шамамен алынған бағдар (ресми IELTS Band Score емес).',
      ru: 'AI-оценка является ориентировочной и не является официальным IELTS Band Score.',
      en: 'AI scores are estimated practice indicators and are NOT official IELTS Band Scores.',
    },
    subjects: [
      { id: 'ielts_listening', titleKk: 'Listening (1–4 бөлім)', titleRu: 'Listening (Секции 1–4)', titleEn: 'Listening (Sections 1–4)', mandatory: true, questionCount: 40, maxScore: 9, enabled: true },
      { id: 'ielts_reading', titleKk: 'Reading (Academic & General)', titleRu: 'Reading (Academic & General)', titleEn: 'Reading (Academic & General)', mandatory: true, questionCount: 40, maxScore: 9, enabled: true },
      { id: 'ielts_writing', titleKk: 'Writing (Task 1 & Task 2)', titleRu: 'Writing (Task 1 и Task 2)', titleEn: 'Writing (Task 1 & Task 2)', mandatory: true, questionCount: 2, maxScore: 9, enabled: true },
      { id: 'ielts_speaking', titleKk: 'Speaking (Part 1, 2, 3)', titleRu: 'Speaking (Части 1, 2, 3)', titleEn: 'Speaking (Part 1, 2, 3)', mandatory: true, questionCount: 3, maxScore: 9, enabled: true },
    ],
  },
  sat: {
    exam: 'sat',
    version: 'DSAT-2026.1',
    updatedAt: '2026-12-13T00:00:00.000Z',
    totalMinutes: 134,
    maxScore: 1600,
    disclaimer: {
      kk: 'Ұпай болжамы — ориентирлік бағалау (ресми College Board нәтижесі емес).',
      ru: 'Прогноз баллов является ориентировочным (не официальная оценка College Board).',
      en: 'Estimated Digital SAT score is indicative only and not an official College Board score.',
    },
    subjects: [
      { id: 'sat_rw', titleKk: 'Reading & Writing (Модуль 1 + Адаптивті 2)', titleRu: 'Reading & Writing (Модуль 1 + Адаптивный 2)', titleEn: 'Reading & Writing (Module 1 + Adaptive 2)', mandatory: true, questionCount: 54, maxScore: 800, enabled: true },
      { id: 'sat_math', titleKk: 'Math (Модуль 1 + Адаптивті 2)', titleRu: 'Math (Модуль 1 + Адаптивный 2)', titleEn: 'Math (Module 1 + Adaptive 2)', mandatory: true, questionCount: 44, maxScore: 800, enabled: true },
    ],
  },
};

/* ── Provider-Agnostic Monetization Catalog (Zero hardcoded payment gateway lock-in) ── */

export interface SubscriptionPlanSpec {
  id: string;
  tier: 'free' | 'ent' | 'ielts' | 'sat' | 'all_in_one';
  billing: 'free' | 'monthly' | 'yearly';
  titleKk: string;
  titleRu: string;
  titleEn: string;
  priceKzt: number;
  examsIncluded: ExamId[];
  dailyAiRequests: number;
  monthlyMocks: number;
  premiumAnalytics: boolean;
}

export const SUBSCRIPTION_CATALOG: SubscriptionPlanSpec[] = [
  {
    id: 'free',
    tier: 'free',
    billing: 'free',
    titleKk: 'Тегін (Free)',
    titleRu: 'Бесплатный (Free)',
    titleEn: 'Free Plan',
    priceKzt: 0,
    examsIncluded: ['ent', 'ielts', 'sat'],
    dailyAiRequests: 15,
    monthlyMocks: 2,
    premiumAnalytics: false,
  },
  {
    id: 'ent-monthly',
    tier: 'ent',
    billing: 'monthly',
    titleKk: 'ҰБТ / ЕНТ (Айлық)',
    titleRu: 'ЕНТ / ҰБТ (Месяц)',
    titleEn: 'ENT Monthly',
    priceKzt: 2490,
    examsIncluded: ['ent'],
    dailyAiRequests: 150,
    monthlyMocks: 30,
    premiumAnalytics: true,
  },
  {
    id: 'ielts-monthly',
    tier: 'ielts',
    billing: 'monthly',
    titleKk: 'IELTS Pro (Айлық)',
    titleRu: 'IELTS Pro (Месяц)',
    titleEn: 'IELTS Monthly',
    priceKzt: 3490,
    examsIncluded: ['ielts'],
    dailyAiRequests: 150,
    monthlyMocks: 20,
    premiumAnalytics: true,
  },
  {
    id: 'sat-monthly',
    tier: 'sat',
    billing: 'monthly',
    titleKk: 'Digital SAT (Айлық)',
    titleRu: 'Digital SAT (Месяц)',
    titleEn: 'SAT Monthly',
    priceKzt: 3490,
    examsIncluded: ['sat'],
    dailyAiRequests: 150,
    monthlyMocks: 20,
    premiumAnalytics: true,
  },
  {
    id: 'all-in-one-monthly',
    tier: 'all_in_one',
    billing: 'monthly',
    titleKk: 'All-in-One: ҰБТ + IELTS + SAT (Айлық)',
    titleRu: 'All-in-One: ЕНТ + IELTS + SAT (Месяц)',
    titleEn: 'All-in-One Monthly',
    priceKzt: 4990,
    examsIncluded: ['ent', 'ielts', 'sat'],
    dailyAiRequests: 400,
    monthlyMocks: 999,
    premiumAnalytics: true,
  },
  {
    id: 'all-in-one-yearly',
    tier: 'all_in_one',
    billing: 'yearly',
    titleKk: 'All-in-One: ҰБТ + IELTS + SAT (Жылдық)',
    titleRu: 'All-in-One: ЕНТ + IELTS + SAT (Год)',
    titleEn: 'All-in-One Yearly',
    priceKzt: 39900,
    examsIncluded: ['ent', 'ielts', 'sat'],
    dailyAiRequests: 400,
    monthlyMocks: 999,
    premiumAnalytics: true,
  },
];

/* ── Structured AI Course Builder & Textbook Import Draft Types ── */

export interface CourseLessonDraft {
  id: string;
  title: string;
  learningObjective: string;
  theory: string;
  simpleExplanation: string;
  keyConcepts: string[];
  formulas: string[];
  workedExamples: Array<{ problem: string; steps: string[]; answer: string }>;
  exercises: Array<{ prompt: string; answer: string; detailedSolution: string }>;
  miniTest: UniversalQuestion[];
  homework: string[];
}

export interface EdtechCourseRecord {
  id: string;
  exam: ExamId;
  subject: string;
  grade?: number;
  language: ContentLang;
  level: 'beginner' | 'intermediate' | 'advanced';
  title: string;
  goal: string;
  status: EditorialStatus;
  provenance: ContentProvenance;
  modules: Array<{
    id: string;
    title: string;
    chapters: Array<{
      id: string;
      title: string;
      lessons: CourseLessonDraft[];
    }>;
  }>;
  createdAt: string;
  updatedAt: string;
}
