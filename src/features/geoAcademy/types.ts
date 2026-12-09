// Unified Data Schema for UBT SQUAD × IQ LAB World-Class Geography Academy

export type GeoLang = 'kk' | 'ru';

export interface BiText {
  kk: string;
  ru: string;
}

export interface GeoSourceBook {
  id: string;
  grade: number;
  language: 'kk' | 'ru';
  publisher: string;
  year: number;
  authors: string;
  title: string;
  format: 'PDF' | 'EPUB';
  extractable: 'full_text' | 'image_scan' | 'unavailable';
  pagesOrFiles?: string;
  note?: BiText;
}

export interface GeoSourceCitation {
  bookId: string;
  label: BiText;
  pages?: string;
  status: 'verified' | 'edition_diff' | 'scientific_extra' | 'needs_check';
}

export interface GeoEditionComparison {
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

export interface GeoTheoryTable {
  caption: BiText;
  headers: BiText[];
  rows: BiText[][];
}

export interface GeoTheoryChapter {
  id: string;
  index: string;
  title: BiText;
  subtitle: BiText;
  paragraphs: BiText[];
  causeEffect?: Array<{ cause: BiText; effect: BiText }>;
  table?: GeoTheoryTable;
  terms?: Array<{ term: BiText; def: BiText }>;
  realExamples?: BiText[];
  callout?: {
    kind: 'important' | 'unt_trap' | 'formula' | 'oronym';
    title: BiText;
    body: BiText;
  };
  citations: GeoSourceCitation[];
}

export type GeoMapLayer = 'relief' | 'tectonics' | 'seismic' | 'minerals';

export interface GeoMapPoint {
  id: string;
  name: BiText;
  subtitle: BiText;
  scope: 'kz' | 'world';
  /** Normalized SVG coordinates on our 1000x560 map projection */
  x: number;
  y: number;
  lat: string;
  lon: string;
  elevationM: number;
  elevationLabel: string;
  category: 'peak' | 'depression' | 'upland' | 'plain' | 'seismic' | 'crater' | 'trench' | 'rift';
  layers: GeoMapLayer[];
  tectonicZone: BiText;
  geologicalAge: BiText;
  minerals: BiText;
  description: BiText;
  untFact: BiText;
  sourceRef: string;
  terrainPalette: [string, string, string];
}

export interface GeoPracticalExercise {
  id: string;
  kind: 'calculation' | 'map_find' | 'data_table' | 'cause_chain';
  title: BiText;
  prompt: BiText;
  formulaHint?: string;
  dataTable?: GeoTheoryTable;
  targetPointId?: string;
  options?: BiText[];
  answerIndex?: number;
  numericAnswer?: number;
  unit?: string;
  explanation: BiText;
}

export type GeoDifficulty = 'A' | 'B' | 'C';
export type GeoQuestionKind = 'single' | 'multi' | 'match' | 'order';

export interface GeoExamQuestion {
  id: string;
  level: GeoDifficulty;
  kind: GeoQuestionKind;
  subtopic: BiText;
  prompt: BiText;
  tableHint?: GeoTheoryTable;
  options: BiText[];
  /** For 'single': [index]; for 'multi': sorted correct indices; for 'order': indices in correct order [0,1,2,3] where options are defined in correct order */
  correctIndices: number[];
  /** For 'match': left-right pairs */
  matchPairs?: Array<{ left: BiText; right: BiText }>;
  explanation: BiText;
  proof: BiText;
  typicalMistake: BiText;
  sourceRef: string;
}

export interface GeoFlashcard {
  id: string;
  category: 'term' | 'object' | 'number' | 'classification' | 'cause_effect' | 'comparison';
  front: BiText;
  back: BiText;
  hint?: BiText;
  sourceRef: string;
}

export interface GeoFactRow {
  no: string;
  prompt: BiText;
  answer: BiText;
  sourceRef: string;
  verified: boolean;
}

export interface GeoLessonModule {
  id: string;
  weekNumber: number;
  orderInWeek: number;
  officialTopicId: string;
  code: string;
  title: BiText;
  subtitle: BiText;
  estimatedMinutes: number;
  difficultyLabel: BiText;
  status: 'benchmark_ready' | 'planned';
  intro: {
    whyImportant: BiText;
    learningOutcomes: BiText[];
    prerequisites: Array<{ lessonId: string; title: BiText; recap: BiText }>;
    nextConnections: Array<{ lessonId: string; title: BiText; linkReason: BiText }>;
  };
  chapters: GeoTheoryChapter[];
  editionComparisons: GeoEditionComparison[];
  mapPoints: GeoMapPoint[];
  practicalExercises: GeoPracticalExercise[];
  examQuestions: GeoExamQuestion[];
  flashcards: GeoFlashcard[];
  factBase: GeoFactRow[];
  sources: GeoSourceCitation[];
  qualityChecks: Array<{ label: BiText; passed: boolean; note: BiText }>;
}

export interface GeoWeekLessonStub {
  id: string;
  code: string;
  officialTopicId: string;
  title: BiText;
  gradesMerged: string;
  minutes: number;
  status: 'benchmark_ready' | 'planned';
  dependsOn: string[];
  summary: BiText;
}

export interface GeoWeekPlan {
  week: number;
  title: BiText;
  subtitle: BiText;
  goal: BiText;
  totalMinutes: number;
  lessons: GeoWeekLessonStub[];
}
