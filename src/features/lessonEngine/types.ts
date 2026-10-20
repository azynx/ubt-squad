/**
 * Universal Lesson Engine Types & Schemas
 * Schema-driven learning engine supporting hundreds or thousands of lessons
 * without writing separate React components for each lesson.
 * 
 * Learning Cycle: LEARN → TRY → PROVE → REMEMBER
 */

export type BlockType =
  | 'theory'
  | 'explanation'
  | 'worked_example'
  | 'multiple_choice'
  | 'multiple_select'
  | 'numeric_input'
  | 'step_by_step_problem'
  | 'flashcard'
  | 'interactive_exercise'
  | 'reflection'
  | 'summary'
  | 'mastery_challenge';

export type LearningPhase = 'learn' | 'try' | 'prove' | 'remember';

export type LessonDifficulty = 'foundation' | 'standard' | 'advanced' | 'olympiad';

export type MasteryState =
  | 'not_started'
  | 'in_progress'
  | 'practiced'
  | 'mastered'
  | 'needs_revision';

// 1. Theory Block
export interface TheoryBlockData {
  type: 'theory';
  id: string;
  title: string;
  content: string; // Markdown / clear text with formulas
  keyTakeaways: string[];
  readTimeMinutes?: number;
  highlightTerm?: string;
  historicalContext?: string;
}

// 2. Explanation Block
export interface ExplanationBlockData {
  type: 'explanation';
  id: string;
  title: string;
  formalDefinition: string;
  analogy: string;
  coreIdea: string;
  svgDiagramType?: 'flow' | 'coordinate' | 'cycle' | 'comparison' | 'tree';
  diagramLabels?: { [key: string]: string };
}

// 3. Worked Example Block
export interface WorkedExampleStep {
  stepNumber: number;
  title: string;
  explanation: string;
  mathExpression?: string;
  keyInsight?: string;
}

export interface WorkedExampleBlockData {
  type: 'worked_example';
  id: string;
  title: string;
  problemStatement: string;
  steps: WorkedExampleStep[];
  finalAnswer: string;
  commonPitfall?: string;
}

// 4. Multiple Choice Quiz Block
export interface ChoiceOption {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string;
}

export interface MultipleChoiceBlockData {
  type: 'multiple_choice';
  id: string;
  question: string;
  options: ChoiceOption[];
  hint?: string;
  examSource?: string;
  points?: number;
}

// 5. Multiple Select Quiz Block
export interface MultipleSelectBlockData {
  type: 'multiple_select';
  id: string;
  question: string;
  instruction?: string;
  options: ChoiceOption[];
  minSelections?: number;
  maxSelections?: number;
  hint?: string;
}

// 6. Numeric Input Block
export interface NumericInputBlockData {
  type: 'numeric_input';
  id: string;
  question: string;
  correctValue: number;
  tolerance?: number; // e.g. 0.01
  unit?: string; // e.g. "м/с", "Дж", "кг"
  stepByStepSolution: string[];
  hint?: string;
}

// 7. Step-by-Step Problem Block
export interface ProblemStep {
  id: string;
  prompt: string;
  options?: Array<{ id: string; text: string; isCorrect: boolean; feedback: string }>;
  expectedAnswer?: string | number;
  hint?: string;
  explanation: string;
}

export interface StepByStepBlockData {
  type: 'step_by_step_problem';
  id: string;
  title: string;
  context: string;
  steps: ProblemStep[];
  finalTakeaway: string;
}

// 8. Flashcard Block
export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  tip?: string;
  formula?: string;
}

export interface FlashcardBlockData {
  type: 'flashcard';
  id: string;
  title: string;
  cards: FlashcardItem[];
}

// 9. Interactive Exercise Block
export type InteractiveExerciseType =
  | 'match_pairs'
  | 'reorder_steps'
  | 'variable_explorer'
  | 'categorize';

export interface MatchPair {
  id: string;
  term: string;
  definition: string;
}

export interface InteractiveExerciseBlockData {
  type: 'interactive_exercise';
  id: string;
  title: string;
  exerciseType: InteractiveExerciseType;
  prompt: string;
  // Payload depending on exerciseType
  pairs?: MatchPair[];
  orderedSteps?: Array<{ id: string; text: string }>;
  categories?: Array<{ id: string; name: string; items: string[] }>;
  successMessage?: string;
}

// 10. Reflection Block
export interface ReflectionBlockData {
  type: 'reflection';
  id: string;
  title: string;
  prompt: string;
  selfCheckQuestions: string[];
  encouragement: string;
}

// 11. Summary Block
export interface SummaryBlockData {
  type: 'summary';
  id: string;
  title: string;
  recapPoints: string[];
  formulas?: string[];
  untExamTip: string;
}

// 12. Mastery Challenge Block
export interface MasteryChallengeBlockData {
  type: 'mastery_challenge';
  id: string;
  title: string;
  timeLimitSeconds?: number;
  targetAccuracy: number; // e.g. 0.8 (80%)
  questions: Array<MultipleChoiceBlockData | NumericInputBlockData>;
  rewardXp: number;
}

// Discriminated Union of all supported learning blocks
export type LessonBlock =
  | TheoryBlockData
  | ExplanationBlockData
  | WorkedExampleBlockData
  | MultipleChoiceBlockData
  | MultipleSelectBlockData
  | NumericInputBlockData
  | StepByStepBlockData
  | FlashcardBlockData
  | InteractiveExerciseBlockData
  | ReflectionBlockData
  | SummaryBlockData
  | MasteryChallengeBlockData;

// Universal Lesson Document Structure
export interface LessonDocument {
  id: string;
  subjectId: string;
  unitId: string;
  topicId: string;
  topicName?: string;
  title: {
    kk: string;
    ru: string;
  };
  subtitle?: {
    kk: string;
    ru: string;
  };
  difficulty: LessonDifficulty;
  estimatedMinutes: number;
  order: number;
  // Strict 4-stage cycle: LEARN → TRY → PROVE → REMEMBER
  learningCycle: {
    learnBlocks: LessonBlock[];
    tryBlocks: LessonBlock[];
    proveBlocks: LessonBlock[];
    rememberBlocks: LessonBlock[];
  };
  revisionScheduleDays: number[]; // e.g. [1, 3, 7, 21]
  tags?: string[];
  metadata?: {
    author?: string;
    verifiedAt?: string;
    examYear?: string;
    sources?: string[];
  };
}

// Runtime Validation
export function validateLessonDocument(data: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: ['Lesson document must be a non-null object.'] };
  }

  if (!data.id || typeof data.id !== 'string') errors.push('Missing or invalid "id".');
  if (!data.subjectId || typeof data.subjectId !== 'string') errors.push('Missing or invalid "subjectId".');
  if (!data.unitId || typeof data.unitId !== 'string') errors.push('Missing or invalid "unitId".');
  if (!data.topicId || typeof data.topicId !== 'string') errors.push('Missing or invalid "topicId".');

  if (!data.title || typeof data.title !== 'object') {
    errors.push('Missing "title" object with "kk" and "ru" strings.');
  } else {
    if (typeof data.title.kk !== 'string') errors.push('Missing "title.kk".');
    if (typeof data.title.ru !== 'string') errors.push('Missing "title.ru".');
  }

  if (!data.learningCycle || typeof data.learningCycle !== 'object') {
    errors.push('Missing "learningCycle" object containing learnBlocks, tryBlocks, proveBlocks, rememberBlocks.');
  } else {
    const phases = ['learnBlocks', 'tryBlocks', 'proveBlocks', 'rememberBlocks'] as const;
    for (const phase of phases) {
      if (!Array.isArray(data.learningCycle[phase])) {
        errors.push(`learningCycle.${phase} must be an array.`);
      } else {
        data.learningCycle[phase].forEach((block: any, idx: number) => {
          if (!block || typeof block !== 'object') {
            errors.push(`Invalid block at ${phase}[${idx}].`);
          } else if (!block.type || typeof block.type !== 'string') {
            errors.push(`Missing block type at ${phase}[${idx}].`);
          }
        });
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}
