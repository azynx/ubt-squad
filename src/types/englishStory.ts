export interface EnglishOption {
  id: string;
  label: string;
  response: string;
}

export interface EnglishStep {
  id: string;
  kind: string;
  narration: string;
  line?: string;
  voice?: string;
  speaker?: string;
  prop?: string;
  words?: string[];
  options: EnglishOption[];
}

export interface EnglishScene {
  id: string;
  title: string;
  caption: string;
  background: string;
  mood: string;
  characters: string[];
  steps: EnglishStep[];
}
