// Unified Data Schema for UBT SQUAD × IQ LAB World-Class Physics Academy

export type PhysLang = 'kk' | 'ru';

export interface BiText {
  kk: string;
  ru: string;
}

export interface PhysSourceBook {
  id: string;
  grade: number;
  language: 'kk' | 'ru';
  track?: string;
  publisher: string;
  year: number;
  authors: string;
  title: string;
  format: 'PDF' | 'EPUB';
  extractable: 'full_text' | 'image_scan' | 'unavailable';
  pagesOrFiles?: string;
  note?: BiText;
}

export interface PhysSourceCitation {
  bookId: string;
  label: BiText;
  pages?: string;
  status: 'verified' | 'edition_diff' | 'scientific_extra' | 'needs_check';
}

export interface PhysEditionComparison {
  id: string;
  title: BiText;
  editions: Array<{
    source: BiText;
    claim: BiText;
  }>;
  whyDifferent: BiText;
  untTakeaway: BiText;
  editorialCheckNote?: BiText;
}

export interface PhysFormulaCard {
  name: BiText;
  formula: string;
  siUnit: string;
  variables: BiText;
  untTip?: BiText;
}

export interface PhysTheoryTable {
  caption: BiText;
  headers: BiText[];
  rows: BiText[][];
}

export interface PhysTheoryChapter {
  id: string;
  index: string;
  title: BiText;
  subtitle: BiText;
  paragraphs: BiText[];
  formulas?: PhysFormulaCard[];
  causeEffect?: Array<{ cause: BiText; effect: BiText }>;
  table?: PhysTheoryTable;
  terms?: Array<{ term: BiText; def: BiText }>;
  realExamples?: BiText[];
  callout?: {
    kind: 'important' | 'unt_trap' | 'formula' | 'erratum';
    title: BiText;
    body: BiText;
  };
  citations: PhysSourceCitation[];
}

export interface PhysPracticalExercise {
  id: string;
  kind: 'calculation' | 'graph_analysis' | 'data_table' | 'vector_logic';
  title: BiText;
  prompt: BiText;
  formulaHint?: string;
  dataTable?: PhysTheoryTable;
  options?: BiText[];
  answerIndex?: number;
  numericAnswer?: number;
  tolerance?: number;
  unit?: string;
  explanation: BiText;
}

export type PhysDifficulty = 'A' | 'B' | 'C';
export type PhysQuestionKind = 'single' | 'multi' | 'order';

export interface PhysExamQuestion {
  id: string;
  level: PhysDifficulty;
  kind: PhysQuestionKind;
  subtopic: BiText;
  prompt: BiText;
  tableHint?: PhysTheoryTable;
  options: BiText[];
  correctIndices: number[];
  explanation: BiText;
  proof: BiText;
  typicalMistake: BiText;
  sourceRef: string;
}

export interface PhysFlashcard {
  id: string;
  category: 'formula' | 'unit' | 'law' | 'graph' | 'trap' | 'comparison';
  front: BiText;
  back: BiText;
  hint?: BiText;
  sourceRef: string;
}

export interface PhysFactRow {
  no: string;
  prompt: BiText;
  answer: BiText;
  formula?: string;
  tag: BiText;
  sourceRef: string;
}

export interface PhysWeeklyLessonMeta {
  id: string;
  code: string;
  week: number;
  title: BiText;
  gradesMerged: string;
  officialTopicId: string;
  minutes: number;
  status: 'benchmark_ready' | 'planned';
  dependsOn: string[];
  summary: BiText;
}

export interface PhysWeekModule {
  week: number;
  title: BiText;
  subtitle: BiText;
  totalMinutes: number;
  lessons: PhysWeeklyLessonMeta[];
}

export interface PhysLessonData {
  id: string;
  officialTopicId: string;
  code: string;
  week: number;
  estimatedMinutes: number;
  title: BiText;
  subtitle: BiText;
  gradesMerged: BiText;
  intro: {
    whyImportant: BiText;
    youWillLearn: BiText[];
    prerequisites: BiText[];
    nextLinks: BiText[];
  };
  chapters: PhysTheoryChapter[];
  editionComparisons: PhysEditionComparison[];
  practicals: PhysPracticalExercise[];
  examQuestions: PhysExamQuestion[];
  flashcards: PhysFlashcard[];
  factBase: PhysFactRow[];
  memorySchema: {
    title: BiText;
    steps: Array<{ badge: string; title: BiText; detail: BiText }>;
  };
  summaryBullets: BiText[];
}
