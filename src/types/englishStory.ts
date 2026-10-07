export const ENGLISH_WORDS = ['mom', 'dad', 'name', 'water', 'hungry', 'yes', 'no', 'help', 'come', 'okay', 'home'] as const;
export type EnglishWord = typeof ENGLISH_WORDS[number];
export type EnglishMood = 'wake' | 'city' | 'evening' | 'sarah' | 'bridge' | 'safe' | 'clue';
export type EnglishCharacter = 'ali-confused' | 'ali-scared' | 'ali-crying' | 'ali-surprised' | 'ali-relieved' | 'sarah-concerned' | 'sarah-gentle' | 'sarah-protective' | 'sarah-reassuring' | 'helper-neutral' | 'helper-supportive';
export interface EnglishOption { id: string; label: string; response: string; }
export interface EnglishStep {
  id: string; kind: 'inspect' | 'gesture' | 'response' | 'build';
  narration: string; line?: string; voice?: string; speaker?: 'Sarah' | 'Helper';
  options: EnglishOption[]; words?: EnglishWord[]; prop?: 'water' | 'food' | 'home';
}
export interface EnglishScene {
  id: string; title: string; caption: string;
  background: 'city-day' | 'bench' | 'city-evening' | 'car' | 'room';
  mood: EnglishMood; characters: EnglishCharacter[]; steps: EnglishStep[];
}
