export type OmniLang = 'kk' | 'ru';

export type OmniPersona = 'astra' | 'rex' | 'deep';

export type OmniWaveState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'navigating';

export interface OmniActionTarget {
  tab: string;
  labelKk: string;
  labelRu: string;
  hintKk: string;
  hintRu: string;
}

export type OmniVisual =
  | {
      kind: 'graph';
      title: string;
      fnType: 'quadratic' | 'linear' | 'sin';
      a: number;
      b: number;
      c: number;
      note?: string;
    }
  | {
      kind: 'timeline';
      title: string;
      events: Array<{ year: string; title: string; detail: string }>;
    }
  | {
      kind: 'steps';
      title: string;
      formula?: string;
      steps: Array<{ label: string; detail: string }>;
      answer: string;
    };

export interface OmniDrillQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface OmniReplyPayload {
  reply: string;
  spokenShort?: string;
  navigateTo?: string | null;
  visual?: OmniVisual | null;
  drill?: OmniDrillQuestion[];
}

export interface OmniMessage {
  id: string;
  role: 'user' | 'omni';
  text: string;
  thought?: string;
  streaming?: boolean;
  elapsedMs?: number;
  imagePreview?: string;
  persona?: OmniPersona;
  payload?: OmniReplyPayload;
  ts: number;
  isDemo?: boolean;
}

export interface OmniCopilotTrail {
  tab: string;
  labelKk: string;
  labelRu: string;
  ts: number;
}
// source of truth: main (squad-omni-1.0)
