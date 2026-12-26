export type UntSubjectId = 'math_literacy' | 'math' | 'history';

export interface UntSubject {
  id: UntSubjectId;
  title: string;
  short: string;
  /** Mandatory for every student, or a profile subject only some classmates take. */
  kind: 'Міндетті' | 'Бейіндік';
  glyph: string;
  colors: [string, string];
}

/** Something the teacher writes on the board. Every piece is drawn by code, never by a model. */
export type BoardItem =
  | { kind: 'title'; text: string }
  | { kind: 'text'; text: string; tone?: 'yellow' | 'pink' | 'blue' }
  | { kind: 'math'; text: string; tone?: 'yellow' | 'pink' | 'blue' }
  | { kind: 'table'; head: string[]; rows: string[][]; mark?: [number, number] }
  | { kind: 'bars'; labels: string[]; values: number[]; unit: string };

/** The three questions a student may ask about any step, each with a prepared answer. */
export interface StepAnswers {
  why: string;
  again: string;
  example: string;
}

export interface StepCheck {
  question: string;
  options: { text: string; correct?: boolean; reply: string }[];
}

export interface BoardStep {
  /** What the teacher says while writing. */
  say: string;
  /** Wipe the board before this step. */
  erase?: boolean;
  board?: BoardItem[];
  /** Index inside this step's `board` to circle in red chalk once written. */
  circle?: number;
  ask?: StepAnswers;
  check?: StepCheck;
}

export interface BoardLesson {
  id: string;
  subject: UntSubjectId;
  title: string;
  goal: string;
  minutes: number;
  steps: BoardStep[];
}

export interface DuelQuestion {
  id: string;
  text: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface Classmate {
  id: string;
  name: string;
  grade: 5 | 4 | 3;
  profile: string;
  trait: string;
  color: string;
  /** Chance of a right answer per subject; a subject missing here means this classmate does not take it. */
  accuracy: Partial<Record<UntSubjectId, number>>;
  /** Seconds this classmate thinks before answering. */
  think: [number, number];
  lines: {
    hello: string[];
    right: string[];
    wrong: string[];
    win: string[];
    lose: string[];
    studentRight: string[];
  };
}
