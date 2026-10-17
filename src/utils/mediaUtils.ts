export const soundFx = {
  correct: () => {},
  wrong: () => {},
  win: () => {},
  click: () => {},
  countdown: () => {},
  fanfare: () => {}
};

export class SpeechRecognizer {
  start() {}
  stop() {}
  onResult: ((text: string) => void) | null = null;
  onError: ((error: any) => void) | null = null;
}
