// IELTS course — shared types. Text is bilingual: [ru, kk]. English study
// material itself stays in English and is passed as a plain string.

export type Bi = readonly [ru: string, kk: string];
export type Text = string | Bi;

export type Skill = 'listening' | 'reading' | 'writing' | 'speaking';
export type ModuleId = 'start' | 'foundation' | 'grammar' | 'listening' | 'reading' | 'writing1' | 'writing2' | 'speaking';
/** The course is a ladder from zero to mastery; every lesson sits on one rung. */
export type Cefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type Tone = 'yellow' | 'pink' | 'green' | 'blue' | 'orange';

export interface TheoryCard {
  title: Bi;
  /** Lines split by \n; a line starting with "• " is a bullet; {curly} marks an English phrase. */
  body: Bi;
  /** English sample shown on a paper strip. */
  example?: string;
  tone?: Tone;
}

export interface ChoiceExercise {
  kind: 'choice';
  prompt: Bi;
  /** Optional English stimulus (sentence, question, extract). */
  en?: string;
  options: Text[];
  answer: number;
  why: Bi;
}

export interface GapExercise {
  kind: 'gap';
  prompt: Bi;
  /** English sentence with ___ where the answer goes. */
  en: string;
  accept: string[];
  why: Bi;
}

export interface OrderExercise {
  kind: 'order';
  prompt: Bi;
  /** Parts in the correct order; shuffled for the learner. */
  parts: string[];
  why: Bi;
}

export type Exercise = ChoiceExercise | GapExercise | OrderExercise;

export interface Lesson {
  id: string;
  module: ModuleId;
  title: Bi;
  goal: Bi;
  minutes: number;
  cefr: Cefr;
  free?: boolean;
  cards: TheoryCard[];
  practice: Exercise[];
  takeaway: Bi;
}

export interface CourseModule {
  id: ModuleId;
  title: Bi;
  blurb: Bi;
  tone: Tone;
  skill?: Skill;
}

// ---------------- Diagnostic ----------------

export type DiagArea = 'grammar' | 'vocab' | 'reading' | 'listening' | 'writing';

export interface DiagQuestion {
  id: string;
  area: DiagArea;
  /** Rung the question belongs to: 1 = A1 … 6 = C2. Harder questions weigh more. */
  level: 1 | 2 | 3 | 4 | 5 | 6;
  prompt: Bi;
  en?: string;
  /** Short text the question is about. */
  passage?: string;
  /** Spoken with the browser voice instead of being shown. */
  audio?: string;
  options: Text[];
  answer: number;
}

export type ExamWindow = 'month' | 'quarter' | 'half' | 'later';

export interface DiagnosticResult {
  at: string;
  estimate: number;
  target: number;
  exam: ExamWindow;
  minutes: number;
  hardest: Skill;
  areaPct: Record<DiagArea, number>;
}

export interface PlanItem {
  lessonId: string;
  reason: 'weak' | 'base' | 'target' | 'start';
  cefr: Cefr;
}

// ---------------- Trainers ----------------

export type ReadingQuestion =
  | { id: string; kind: 'tfng'; statement: string; answer: 'TRUE' | 'FALSE' | 'NOT GIVEN'; evidence?: string; why: Bi }
  | { id: string; kind: 'mcq'; question: string; options: string[]; answer: number; evidence?: string; why: Bi }
  | { id: string; kind: 'gap'; sentence: string; accept: string[]; evidence?: string; why: Bi };

export interface ReadingSet {
  id: string;
  title: string;
  topic: Bi;
  minutes: number;
  free?: boolean;
  paragraphs: string[];
  questions: ReadingQuestion[];
}

export interface ListeningLine {
  /** A / B pick two different voices; N is the narrator. */
  who: 'A' | 'B' | 'N';
  text: string;
}

export type ListeningQuestion =
  | { id: string; kind: 'gap'; label: string; accept: string[]; why: Bi }
  | { id: string; kind: 'mcq'; question: string; options: string[]; answer: number; why: Bi };

export interface ListeningSet {
  id: string;
  title: string;
  section: 1 | 2 | 3 | 4;
  context: Bi;
  free?: boolean;
  /** Instruction shown above the answer sheet, e.g. word limit. */
  instruction: string;
  lines: ListeningLine[];
  questions: ListeningQuestion[];
}

export interface WritingTask {
  id: string;
  task: 1 | 2;
  kind: Bi;
  prompt: string;
  /** Task 1 data shown as a chart. */
  chart?: { title: string; unit: string; series: string[]; rows: Array<{ label: string; values: number[] }> };
  minWords: number;
  minutes: number;
  free?: boolean;
  plan: Bi[];
  starters: string[];
  model: string;
  modelNote: Bi;
}

export interface SpeakingTopic {
  id: string;
  part: 1 | 2 | 3;
  title: Bi;
  free?: boolean;
  questions: string[];
  /** Part 2 cue card bullets. */
  cue?: string[];
  sample: string;
  phrases: string[];
}

export interface VocabCard {
  id: string;
  en: string;
  ru: string;
  kk: string;
  example: string;
}

export interface VocabDeck {
  id: string;
  cefr: Cefr;
  title: Bi;
  tone: Tone;
  free?: boolean;
  cards: VocabCard[];
}

// ---------------- Progress ----------------

export interface SetResult {
  best: number;
  total: number;
  at: string;
}

export interface AttemptLog {
  id: string;
  taskId: string;
  at: string;
  words: number;
  band?: number;
}

export interface ShadowingProgress {
  best: number;
  attempts: number;
  at: string;
}

export interface MockSectionScore {
  raw?: number;
  total?: number;
  words?: number;
  band: number;
  at: string;
}

export interface MockTestProgress {
  listening?: MockSectionScore;
  reading?: MockSectionScore;
  writing?: MockSectionScore;
  speaking?: MockSectionScore;
  overall?: number;
  at: string;
}

export interface IeltsProgress {
  v: 1;
  updatedAt: string;
  diagnostic?: DiagnosticResult;
  lessons: Record<string, { done: boolean; score: number; at: string }>;
  reading: Record<string, SetResult>;
  listening: Record<string, SetResult>;
  writing: AttemptLog[];
  speaking: AttemptLog[];
  /** Leitner box 1–5 and next due date (YYYY-MM-DD). */
  vocab: Record<string, { box: number; due: string }>;
  shadowing: Record<string, ShadowingProgress>;
  mocks: Record<string, MockTestProgress>;
  vaultSaved: string[];
  streak: { last: string; days: number };
  xp: number;
}
