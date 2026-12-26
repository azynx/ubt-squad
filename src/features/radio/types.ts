export type RadioSpeaker = 'damir' | 'ailyn' | 'caller';
export type RadioMood = 'hype' | 'laugh' | 'fact' | 'shock' | 'caller';
export type RadioVibe = 'debate' | 'story' | 'roast';
export type StageTheme = 'emerald' | 'crimson' | 'phonk';
export type BeatStyle = 'phonk' | 'lofi' | 'trap';

export interface RadioTurn {
  speaker: RadioSpeaker;
  text: string;
  mood?: RadioMood;
  keyTakeaway?: string;
}

export interface RadioEpisode {
  id: string;
  title: string;
  summary: string;
  topic: string;
  vibe: RadioVibe;
  isDemo?: boolean;
  turns: RadioTurn[];
  mnemonicChant: string[];
}

export interface RadioQuota {
  plan: 'free' | 'pro';
  used: number;
  limit: number;
  remaining: number;
  isLifetimeFree: boolean;
}

export interface MnemonicBar {
  id: string;
  kk: string;
  ru: string;
  factTag: string;
}

export interface MnemonicTrack {
  id: string;
  subjectTag: string;
  title: { kk: string; ru: string };
  subtitle: { kk: string; ru: string };
  defaultBeat: BeatStyle;
  bars: MnemonicBar[];
}
