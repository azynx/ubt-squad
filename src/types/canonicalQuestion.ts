import { Question } from '../types';

export type CanonicalSubjectId = 'history' | 'math_literacy';
export type CanonicalDifficulty = 'easy' | 'medium' | 'hard';
export type CanonicalSourceType =
  | 'manual'
  | 'ai_generated'
  | 'official_sample'
  | 'uploaded_material'
  | 'legacy_questions';
export type CanonicalStatus = 'draft' | 'needs_review' | 'published' | 'archived';

/**
 * The canonical ҰБТ SQUAD Question schema
 * Richer, future-proof schema unified across Question Bank, Mock UNT, FLOW, and practice modules.
 */
export interface CanonicalQuestion {
  id: string;
  subjectId: CanonicalSubjectId;
  sectionId: string;
  topicId: string;
  topicName: string;
  questionText: string;
  options: Array<{ id: 'A' | 'B' | 'C' | 'D' | string; text: string }>;
  correctAnswer: 'A' | 'B' | 'C' | 'D' | string;
  explanation: string;
  difficulty: CanonicalDifficulty;
  sourceType: CanonicalSourceType;
  status: CanonicalStatus;
  visibility?: 'public' | 'group' | 'private';
  tags?: string[];
  createdAt: string;
  updatedAt?: string;
  usageCount: number;
  normalizedQuestionText?: string;
  verifiedBy?: string;
  authorId?: string;
  creatorName?: string;
  diagram?: string;
  xpReward?: number;
  isLegacy?: boolean;
  legacyId?: string;
}

/**
 * Normalizes question text for duplicate detection (removes whitespace, lowercases, removes punctuation)
 */
export function normalizeQuestionText(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[«»"'.,!?:;()\-–—_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Converts a legacy frontend Question to the canonical Question format.
 * Intelligently maps legacy topics, difficulties, and option formats.
 */
export function normalizeLegacyQuestion(legacy: Question): CanonicalQuestion {
  const isMath = legacy.subjectId === 'math' || legacy.subjectId === 'math_literacy';
  const subjectId: CanonicalSubjectId = isMath ? 'math_literacy' : 'history';
  const topicLower = (legacy.topic || legacy.topicName || '').toLowerCase().trim();

  let sectionId = isMath ? 'numeric_reasoning' : 'hist_ancient';
  let topicId = isMath ? 'numeric_expressions' : 'stone_age';
  let topicName = legacy.topic || legacy.topicName || (isMath ? 'Математикалық сауаттылық' : 'Қазақстан тарихы');

  // Topic classification for History
  if (!isMath) {
    if (topicLower.includes('сақ')) {
      sectionId = 'hist_ancient';
      topicId = 'saka_tribes';
      topicName = 'Сақ тайпалары (Сақтар)';
    } else if (topicLower.includes('ғұн')) {
      sectionId = 'hist_ancient';
      topicId = 'xiongnu_huns';
      topicName = 'Ғұндар және Ұлы халықтар қоныс аударуы';
    } else if (topicLower.includes('үйсін') || topicLower.includes('қаңлы')) {
      sectionId = 'hist_ancient';
      topicId = 'wusun_kangly';
      topicName = 'Үйсіндер мен Қаңлылар';
    } else if (topicLower.includes('тас') || topicLower.includes('палеолит') || topicLower.includes('неолит') || topicLower.includes('ботай')) {
      sectionId = 'hist_ancient';
      topicId = 'stone_age';
      topicName = 'Тас дәуірі (Палеолит, Мезолит, Неолит)';
    } else if (topicLower.includes('қола') || topicLower.includes('андрон')) {
      sectionId = 'hist_ancient';
      topicId = 'bronze_age';
      topicName = 'Қола дәуірі (Андрон және Беғазы-Дәндібай)';
    } else if (topicLower.includes('түрік') || topicLower.includes('қаған')) {
      sectionId = 'hist_medieval';
      topicId = 'turkic_khaganate';
      topicName = 'Түрік қағанаты және Батыс Түрік қағанаты';
    } else if (topicLower.includes('түргеш') || topicLower.includes('қарлұқ') || topicLower.includes('атлах')) {
      sectionId = 'hist_medieval';
      topicId = 'turgesh_karluk';
      topicName = 'Түргеш және Қарлұқ қағанаттары';
    } else if (topicLower.includes('оғыз') || topicLower.includes('қимақ') || topicLower.includes('қарахан')) {
      sectionId = 'hist_medieval';
      topicId = 'oguz_kimak_karakhan';
      topicName = 'Оғыз, Қимақ және Қарахан мемлекеттері';
    } else if (topicLower.includes('қыпшақ') || topicLower.includes('дешті')) {
      sectionId = 'hist_medieval';
      topicId = 'kipchak_khanate';
      topicName = 'Қыпшақ хандығы және Дешті Қыпшақ';
    } else if (topicLower.includes('хандығы') || topicLower.includes('қасым') || topicLower.includes('хақназар') || topicLower.includes('есім') || topicLower.includes('тәуке') || topicLower.includes('жәнібек') || topicLower.includes('керей')) {
      sectionId = 'hist_khanate';
      topicId = 'khanate_foundation';
      topicName = 'Қазақ хандығының құрылуы мен нығаюы';
    } else if (topicLower.includes('абылай') || topicLower.includes('кенесары')) {
      sectionId = 'hist_modern';
      topicId = 'abylai_kenesary';
      topicName = 'Абылай хан дәуірі және Кенесары Қасымұлы';
    } else if (topicLower.includes('алаш') || topicLower.includes('бөкейхан') || topicLower.includes('байтұрсын')) {
      sectionId = 'hist_modern';
      topicId = 'alash_movement';
      topicName = 'Алаш қозғалысы және Алашорда';
    } else if (topicLower.includes('кеңес') || topicLower.includes('соғыс') || topicLower.includes('ұлы отан')) {
      sectionId = 'hist_modern';
      topicId = 'soviet_period_ww2';
      topicName = 'Кеңестік кезең және Ұлы Отан соғысы';
    } else if (topicLower.includes('тәуелсіз') || topicLower.includes('желтоқсан')) {
      sectionId = 'hist_modern';
      topicId = 'zheltoksan_independence';
      topicName = 'Желтоқсан оқиғасы және Тәуелсіз Қазақстан';
    }
  } else {
    // Topic classification for Math
    if (topicLower.includes('пайыз') || topicLower.includes('процент')) {
      sectionId = 'numeric_reasoning';
      topicId = 'percentages_diagrams';
      topicName = 'Пайыздық есептер және диаграммалар';
    } else if (topicLower.includes('пропорция') || topicLower.includes('жұмыс') || topicLower.includes('жылдамдық') || topicLower.includes('қашықтық') || topicLower.includes('уақыт')) {
      sectionId = 'numeric_reasoning';
      topicId = 'word_problems_equations';
      topicName = 'Теңдеулер және мәтіндік есептер';
    } else if (topicLower.includes('орташа') || topicLower.includes('медиана') || topicLower.includes('мода')) {
      sectionId = 'uncertainty';
      topicId = 'mean_range_median_mode';
      topicName = 'Арифметикалық орта, құлаш, медиана, мода';
    } else if (topicLower.includes('ықтималдық') || topicLower.includes('комбинаторика') || topicLower.includes('кесте') || topicLower.includes('жиын')) {
      sectionId = 'uncertainty';
      topicId = 'statistics_probability';
      topicName = 'Статистика, кестелер, жиындар және ықтималдық';
    } else if (topicLower.includes('геометрия') || topicLower.includes('фигура') || topicLower.includes('бұрыш')) {
      sectionId = 'space_and_shape';
      topicId = 'geometry_logic';
      topicName = 'Геометриялық логикалық есептер';
    } else if (topicLower.includes('аудан') || topicLower.includes('периметр')) {
      sectionId = 'space_and_shape';
      topicId = 'perimeter_area';
      topicName = 'Периметр және аудан';
    } else if (topicLower.includes('көлем') || topicLower.includes('бет') || topicLower.includes('куб') || topicLower.includes('цилиндр')) {
      sectionId = 'space_and_shape';
      topicId = 'surface_area';
      topicName = 'Геометриялық денелердің бет ауданы мен көлемі';
    }
  }

  // Normalize options to ensure A, B, C, D standard IDs
  const rawOptions = legacy.options || [];
  const legacyCorrect = legacy.correctAnswerId || legacy.correctAnswer || '';
  const legacyText = legacy.question || legacy.questionText || '';
  let mappedCorrectAnswer = legacyCorrect;

  const normalizedOptions: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }> = rawOptions.map(
    (opt, idx) => {
      const standardId = (['A', 'B', 'C', 'D'][idx] || 'A') as 'A' | 'B' | 'C' | 'D';
      if (opt.id === legacyCorrect) {
        mappedCorrectAnswer = standardId;
      }
      return {
        id: standardId,
        text: opt.text || ''
      };
    }
  );

  // If correctAnswer is already A, B, C, D, keep it
  const cleanCorrectAnswer = (['A', 'B', 'C', 'D'].includes(mappedCorrectAnswer)
    ? mappedCorrectAnswer
    : ['A', 'B', 'C', 'D'].includes(legacyCorrect)
    ? legacyCorrect
    : 'A') as 'A' | 'B' | 'C' | 'D';

  const diffMap: Record<string, CanonicalDifficulty> = {
    easy: 'easy',
    medium: 'medium',
    hard: 'hard',
    boss: 'hard'
  };

  return {
    id: legacy.id,
    subjectId,
    sectionId,
    topicId,
    topicName,
    questionText: legacyText,
    options: normalizedOptions,
    correctAnswer: cleanCorrectAnswer,
    explanation: legacy.explanation || 'Түсіндірме дайындалуда.',
    difficulty: diffMap[legacy.difficulty || 'medium'] || 'medium',
    sourceType: (legacy.source as any) || 'legacy_questions',
    status: legacy.needsReview ? 'needs_review' : 'published',
    visibility: legacy.isPublicToGroup ? 'group' : 'public',
    createdAt: legacy.createdAt || '2025-01-01T00:00:00Z',
    usageCount: 1,
    tags: [isMath ? '#матсауат' : '#тарих', `#${topicId}`],
    normalizedQuestionText: normalizeQuestionText(legacyText),
    authorId: legacy.createdBy,
    creatorName: legacy.creatorName,
    diagram: legacy.diagram,
    xpReward: legacy.xpReward || 20,
    isLegacy: true,
    legacyId: legacy.id
  };
}

/**
 * Converts a CanonicalQuestion back to the frontend Question interface
 * for 100% backward-compatibility with QuizModal, MistakeBank, and existing components.
 */
export function canonicalToQuizQuestion(canonical: CanonicalQuestion): Question {
  const isMath = canonical.subjectId === 'math_literacy';

  return {
    id: canonical.id,
    subjectId: isMath ? 'math' : 'history',
    topic: canonical.topicName,
    difficulty: canonical.difficulty,
    question: canonical.questionText,
    diagram: canonical.diagram,
    options: canonical.options.map((opt) => ({
      id: opt.id,
      text: opt.text
    })),
    correctAnswerId: canonical.correctAnswer,
    correctAnswer: canonical.correctAnswer,
    explanation: canonical.explanation || 'Түсіндірме берілген.',
    xpReward: canonical.xpReward || (canonical.difficulty === 'hard' ? 25 : canonical.difficulty === 'medium' ? 20 : 15),
    source: canonical.sourceType,
    createdAt: canonical.createdAt,
    createdBy: canonical.authorId,
    creatorName: canonical.creatorName
  };
}
