export type PythonLang = 'kk' | 'ru';

export interface BiText {
  kk: string;
  ru: string;
}

export type CanvasCommand =
  | { type: 'clear'; color: string }
  | { type: 'rect'; x: number; y: number; w: number; h: number; color: string; fill?: boolean }
  | { type: 'circle'; x: number; y: number; r: number; color: string; fill?: boolean }
  | { type: 'line'; x1: number; y1: number; x2: number; y2: number; color: string; width?: number }
  | { type: 'text'; x: number; y: number; text: string; color: string; size?: number }
  | { type: 'star'; x: number; y: number; r: number; color: string }
  | { type: 'grid'; step: number; color: string };

export interface GameConfig {
  mode: 'snake' | 'catcher' | 'pong';
  title: string;
  speed: number;
  playerColor: string;
  targetColor: string;
  bgColor: string;
  bonus: number;
  obstacles: number;
  winScore: number;
}

export type AiVisual =
  | {
      kind: 'linear';
      xs: number[];
      ys: number[];
      weight: number;
      bias: number;
      r2: number;
      predictions: Array<{ x: number; y: number }>;
    }
  | {
      kind: 'sentiment';
      text: string;
      label: 'positive' | 'negative' | 'neutral';
      score: number;
      confidence: number;
      matched: string[];
    }
  | {
      kind: 'intent';
      text: string;
      bestIntent: string;
      scores: Array<{ intent: string; score: number }>;
    };

export interface TraceVar {
  type: string;
  preview: string;
}

export interface TraceStep {
  step: number;
  line: number;
  locals: Record<string, TraceVar>;
}

export interface PyErrorInfo {
  type: string;
  line: number | null;
  raw: string;
  kk: string;
  ru: string;
  tipKk: string;
  tipRu: string;
}

export interface PyRunResult {
  ok: boolean;
  stdout: string[];
  durationMs: number;
  steps: number;
  trace: TraceStep[];
  globals: Record<string, unknown>;
  canvasOps: CanvasCommand[];
  gameConfig: GameConfig | null;
  aiVisuals: AiVisual[];
  error: PyErrorInfo | null;
}

export interface LessonTestCase {
  id: string;
  title: BiText;
  inputs?: string[];
  appendCode?: string;
  expectedStdout?: string[];
  check?: (res: PyRunResult) => { pass: boolean; actual: string; expected: string };
}

export interface LessonTestResult {
  id: string;
  title: BiText;
  passed: boolean;
  expected: string;
  actual: string;
  error?: PyErrorInfo | null;
}

export type PythonSphere = 'core' | 'algos' | 'gamedev' | 'ai';

export interface PythonWorld {
  id: string;
  number: number;
  sphere: PythonSphere;
  title: BiText;
  subtitle: BiText;
  accent: string;
}

export interface PythonTheoryBlock {
  heading: BiText;
  body: BiText;
  codeExample?: string;
}

export interface PythonLesson {
  id: string;
  number: number;
  worldId: string;
  free: boolean;
  xp: number;
  durationMin: number;
  sphere: PythonSphere;
  isBoss?: boolean;
  title: BiText;
  subtitle: BiText;
  theory: PythonTheoryBlock[];
  quickQuiz: {
    question: BiText;
    options: BiText[];
    answerIndex: number;
    explanation: BiText;
  };
  challenge: {
    title: BiText;
    prompt: BiText;
    starterCode: string;
    solutionCode: string;
    defaultInputs?: string[];
    hints: BiText[];
    tests: LessonTestCase[];
  };
}

export interface PlaygroundTemplate {
  id: string;
  free: boolean;
  sphere: PythonSphere;
  title: BiText;
  desc: BiText;
  code: string;
  defaultInputs?: string[];
}
