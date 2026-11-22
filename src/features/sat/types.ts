// SAT prep: shared types. Imported by the server too, so no React and no browser APIs here.

export type Section = 'rw' | 'math';
export type Difficulty = 1 | 2 | 3;
export type Choice = 'A' | 'B' | 'C' | 'D';

export type DomainId = 'craft' | 'ideas' | 'conventions' | 'expression' | 'algebra' | 'advanced' | 'data' | 'geometry';

export type RwSkill =
  | 'words' | 'structure' | 'crosstext'
  | 'central' | 'evidence' | 'quant' | 'inference'
  | 'boundaries' | 'form'
  | 'transitions' | 'synthesis';

export type MathSkill =
  | 'linear1' | 'linear2' | 'linfn' | 'systems' | 'inequalities'
  | 'equivalent' | 'nonlinear' | 'nlsystems' | 'nlfn'
  | 'ratios' | 'percent' | 'onevar' | 'twovar' | 'probability' | 'inferstats' | 'claims'
  | 'area' | 'angles' | 'trig' | 'circles';

export type SkillId = RwSkill | MathSkill;

export type Figure =
  | { kind: 'table'; title?: string; head: string[]; rows: string[][] }
  | { kind: 'bars'; title: string; unit: string; labels: string[]; values: number[] }
  | { kind: 'scatter'; xLabel: string; yLabel: string; points: Array<[number, number]>; line: { m: number; b: number } }
  | { kind: 'triangle'; base: string; height: string; hyp: string }
  | { kind: 'sector'; radius: string; angle: number };

export interface Option {
  id: Choice;
  text: string;
  /** Why this option is tempting and wrong. */
  why?: string;
}

export interface Question {
  /** `r.<key>` for a written question, `m.<template>.<seed>[.x]` for a generated one. */
  id: string;
  section: Section;
  skill: SkillId;
  difficulty: Difficulty;
  passage?: string;
  passage2?: string;
  notes?: string[];
  figure?: Figure;
  stem: string;
  /** Absent for a student-produced response. */
  options?: Option[];
  /** A choice id, or the exact value ("7", "-3", "5/3") for a student-produced response. */
  answer: string;
  explain: string;
}

/** What a question looks like before options are shuffled and lettered. */
export interface Draft {
  stem: string;
  answer: string;
  /** Exactly three [text, why it is wrong] pairs. */
  wrong: Array<[string, string]>;
  explain: string;
  figure?: Figure;
  /** An independent check of the answer (substitution, recount). Tests require it to be true. */
  proof: boolean;
}

export type Mode = 'practice' | 'endless' | 'review' | 'placement' | 'mock' | 'daily' | 'warmup';

export interface Attempt {
  q: string;
  /** Milliseconds since epoch; together with `q` it identifies the attempt. */
  at: number;
  ok: boolean;
  a: string;
  ms: number;
  mode: Mode;
  /** The student said "I'm sure" before checking. */
  sure?: boolean;
}

export type MissReason = 'concept' | 'careless' | 'trap' | 'time';

export interface Card {
  box: number;
  due: number;
  at: number;
}

export interface MockResult {
  id: string;
  at: number;
  size: 'full' | 'mini';
  rw: number;
  math: number;
  route: Record<Section, 'higher' | 'lower'>;
  correct: number;
  total: number;
}

export interface SatProfile {
  target: number;
  testDate: string;
  dailyGoal: number;
  at: number;
}

export interface SatProgress {
  v: 1;
  attempts: Attempt[];
  cards: Record<string, Card>;
  reasons: Record<string, { reason: MissReason; at: number }>;
  mocks: MockResult[];
  profile: SatProfile;
}
