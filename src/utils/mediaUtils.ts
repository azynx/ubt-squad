// Browser Media & Web Audio Synthesizer Utilities for Social Learning

/**
 * Safe speech recognition helper using Web Speech API
 */
export class SpeechRecognizer {
  private recognition: any = null;
  public isSupported: boolean = false;

  constructor(lang: string = 'kk-KZ') {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.isSupported = true;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = lang;
    }
  }

  start(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError?: (error: any) => void
  ) {
    if (!this.recognition) return;
    this.recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      onResult(finalTranscript || interimTranscript, !!finalTranscript);
    };

    if (onError) {
      this.recognition.onerror = onError;
    }

    try {
      this.recognition.start();
    } catch (e) {
      console.warn('SpeechRecognition start failed or already active:', e);
    }
  }

  stop() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
    }
  }
}

export { soundFx, safePlaySound } from './soundFx';
