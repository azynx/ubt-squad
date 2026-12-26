export type SoundEffectMethod =
  | 'playChime'
  | 'playSuccess'
  | 'playCorrectChime'
  | 'playBip'
  | 'playPop'
  | 'playWrong'
  | 'playWrongBuzzer'
  | 'playCountdownTick'
  | 'playBuzzerPress'
  | 'playWheelTick'
  | 'playLevelUpFanfare'
  | 'correct'
  | 'wrong'
  | 'win'
  | 'click'
  | 'countdown'
  | 'fanfare';

class SoundEffects {
  private ctx: AudioContext | null = null;
  private isMuted = false;

  constructor() {
    // Explicitly bind all public methods so `this` is never unbound when passed as callbacks
    this.setMuted = this.setMuted.bind(this);
    this.getMuted = this.getMuted.bind(this);
    this.playChime = this.playChime.bind(this);
    this.playSuccess = this.playSuccess.bind(this);
    this.playCorrectChime = this.playCorrectChime.bind(this);
    this.playBip = this.playBip.bind(this);
    this.playPop = this.playPop.bind(this);
    this.playWrong = this.playWrong.bind(this);
    this.playWrongBuzzer = this.playWrongBuzzer.bind(this);
    this.playCountdownTick = this.playCountdownTick.bind(this);
    this.playBuzzerPress = this.playBuzzerPress.bind(this);
    this.playWheelTick = this.playWheelTick.bind(this);
    this.playLevelUpFanfare = this.playLevelUpFanfare.bind(this);
    this.correct = this.correct.bind(this);
    this.wrong = this.wrong.bind(this);
    this.win = this.win.bind(this);
    this.click = this.click.bind(this);
    this.countdown = this.countdown.bind(this);
    this.fanfare = this.fanfare.bind(this);
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          return null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  private playTone(
    freq: number,
    type: OscillatorType,
    duration: number,
    delay = 0,
    gainLevel = 0.15
  ): void {
    if (this.isMuted) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

      gain.gain.setValueAtTime(gainLevel, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + duration);
    } catch {
      // Audio errors must never bubble up
    }
  }

  public playChime(): void {
    // Dual-tone ascending chime (C5 -> G5)
    this.playTone(523.25, 'sine', 0.22, 0, 0.12);
    this.playTone(783.99, 'sine', 0.38, 0.1, 0.12);
  }

  public playSuccess(): void {
    // Triad fanfare (C5 -> E5 -> G5)
    this.playTone(523.25, 'sine', 0.18, 0, 0.14);
    this.playTone(659.25, 'sine', 0.18, 0.08, 0.14);
    this.playTone(783.99, 'sine', 0.35, 0.16, 0.16);
  }

  public playCorrectChime(): void {
    this.playSuccess();
  }

  public playBip(): void {
    // Crisp click pip (880Hz)
    this.playTone(880, 'sine', 0.06, 0, 0.08);
  }

  public playPop(): void {
    // Gentle bubble pop
    this.playTone(440, 'triangle', 0.09, 0, 0.12);
  }

  public playWrong(): void {
    // Descending buzz
    this.playTone(220, 'sawtooth', 0.22, 0, 0.1);
    this.playTone(196, 'sawtooth', 0.3, 0.12, 0.1);
  }

  public playWrongBuzzer(): void {
    // Arcade error buzzer
    this.playTone(146.83, 'sawtooth', 0.35, 0, 0.14);
  }

  public playCountdownTick(): void {
    // Woodblock tick
    this.playTone(987.77, 'sine', 0.04, 0, 0.06);
  }

  public playBuzzerPress(): void {
    // Arcade buzzer punch
    this.playTone(440, 'square', 0.1, 0, 0.1);
    this.playTone(880, 'sine', 0.22, 0.06, 0.14);
  }

  public playWheelTick(): void {
    this.playTone(1200, 'sine', 0.03, 0, 0.05);
  }

  public playLevelUpFanfare(): void {
    this.playTone(523.25, 'triangle', 0.14, 0, 0.12);
    this.playTone(659.25, 'triangle', 0.14, 0.1, 0.12);
    this.playTone(783.99, 'triangle', 0.14, 0.2, 0.14);
    this.playTone(1046.5, 'triangle', 0.45, 0.3, 0.18);
  }

  // Backward-compatibility aliases
  public correct(): void { this.playCorrectChime(); }
  public wrong(): void { this.playWrong(); }
  public win(): void { this.playLevelUpFanfare(); }
  public click(): void { this.playBip(); }
  public countdown(): void { this.playCountdownTick(); }
  public fanfare(): void { this.playLevelUpFanfare(); }
}

const rawSoundFx = new SoundEffects();

// Safety Proxy: guarantees that any method access (even unknown or legacy methods)
// returns a callable function, preventing any "soundFx[method] is not a function" runtime TypeError.
export const soundFx: SoundEffects = new Proxy(rawSoundFx, {
  get(target, prop, receiver) {
    if (prop in target) {
      const val = (target as any)[prop];
      if (typeof val === 'function') {
        return val.bind(target);
      }
      return val;
    }
    if (typeof prop === 'string') {
      return (...args: any[]) => {
        console.warn(`[soundFx] Unimplemented method invoked safely: soundFx.${prop}`, args);
      };
    }
    return Reflect.get(target, prop, receiver);
  }
});

// Runtime inspection as requested by diagnosis instructions
if (typeof window !== 'undefined') {
  console.log(
    '[soundFx runtime]',
    soundFx,
    Object.getOwnPropertyNames(Object.getPrototypeOf(rawSoundFx || {}))
  );
}

/**
 * Safe sound helper that guarantees sound effects NEVER crash product or WebRTC flows.
 */
export function safePlaySound(method: SoundEffectMethod): void {
  try {
    const fn = (soundFx as any)?.[method];
    if (typeof fn === 'function') {
      fn.call(soundFx);
    } else {
      console.warn(`[soundFx] Missing method: ${method}`);
    }
  } catch (error) {
    console.warn(`[soundFx] Failed: ${method}`, error);
  }
}

export class SpeechRecognizer {
  public lang: string;
  public onResult: ((text: string) => void) | null = null;
  public onError: ((error: any) => void) | null = null;
  private recognition: any = null;
  private isListening = false;

  constructor(lang = 'kk-KZ') {
    this.lang = lang;
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          this.recognition = new SpeechRecognition();
          this.recognition.lang = lang;
          this.recognition.continuous = true;
          this.recognition.interimResults = true;
          this.recognition.onresult = (event: any) => {
            const results = event.results;
            let transcript = '';
            for (let i = 0; i < results.length; i++) {
              transcript += results[i][0].transcript;
            }
            this.onResult?.(transcript);
          };
          this.recognition.onerror = (err: any) => {
            this.onError?.(err);
          };
        } catch {
          // Graceful fallback if SpeechRecognition not allowed
        }
      }
    }
  }

  start(): void {
    if (this.recognition && !this.isListening) {
      try {
        this.recognition.start();
        this.isListening = true;
      } catch {
        // Ignored
      }
    }
  }

  stop(): void {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
        this.isListening = false;
      } catch {
        // Ignored
      }
    }
  }
}
