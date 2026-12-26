import type { BeatStyle } from './types';

export const BEAT_BPM: Record<BeatStyle, number> = {
  phonk: 142,
  lofi: 84,
  trap: 130,
};

/**
 * Procedural WebAudio mixing & step-sequencer engine for AI Radio & Phonk Mnemonics.
 * 0 KB external audio assets; implements sidechain ducking when hosts speak and
 * squared gain sliders per game audio engineering best practices.
 */
class SquadBeatEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private beatBus: GainNode | null = null;
  private duckGain: GainNode | null = null;
  private sfxBus: GainNode | null = null;

  private isPlaying = false;
  private style: BeatStyle = 'phonk';
  private userVolume = 0.72; // 0..1 slider (squared to gain)
  private isDucked = false;

  private step = 0;
  private nextNoteTime = 0;
  private timerId: number | null = null;
  private noiseBuf: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return null;

    if (!this.ctx) {
      this.ctx = new Ctx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;
      this.masterGain.connect(this.ctx.destination);

      // Beat chain: beatBus -> duckGain -> masterGain
      this.beatBus = this.ctx.createGain();
      this.duckGain = this.ctx.createGain();
      this.beatBus.gain.value = this.userVolume * this.userVolume;
      this.duckGain.gain.value = this.isDucked ? 0.28 : 1.0;
      this.beatBus.connect(this.duckGain);
      this.duckGain.connect(this.masterGain);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.7;
      this.sfxBus.connect(this.masterGain);

      // Shared white-noise buffer for hi-hats, snares, and vinyl hiss
      const len = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Maps linear 0..1 slider using squared curve for natural perceived volume. */
  public setMusicVolume(slider01: number): void {
    const clamped = Math.max(0, Math.min(1, slider01));
    this.userVolume = clamped;
    if (!this.ctx || !this.beatBus) return;
    const gain = clamped <= 0.005 ? 0 : clamped * clamped * 0.7;
    this.beatBus.gain.setTargetAtTime(gain, this.ctx.currentTime, 0.04);
  }

  /** Smoothly dips beat by ~11 dB when host or caller speaks, releasing over 350 ms. */
  public setVoiceDuck(active: boolean): void {
    this.isDucked = active;
    if (!this.ctx || !this.duckGain) return;
    const target = active ? 0.28 : 1.0;
    const tc = active ? 0.035 : 0.14;
    this.duckGain.gain.setTargetAtTime(target, this.ctx.currentTime, tc);
  }

  public startBeat(style: BeatStyle): void {
    this.style = style;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.setMusicVolume(this.userVolume);
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.step = 0;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.scheduler();
  }

  public setStyle(style: BeatStyle): void {
    this.style = style;
  }

  public stopBeat(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public dispose(): void {
    this.stopBeat();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.beatBus = null;
      this.duckGain = null;
      this.sfxBus = null;
      this.noiseBuf = null;
    }
  }

  /** Returns current fractional bar (0..8) and step (0..15) for beat-synced visuals. */
  public getBeatProgress(): { barIndex: number; stepInBar: number; pulse: number; active: boolean } {
    if (!this.isPlaying || !this.ctx) {
      return { barIndex: 0, stepInBar: 0, pulse: 0, active: false };
    }
    const stepIdx = Math.max(0, this.step - 1);
    const barIndex = Math.floor(stepIdx / 16) % 8;
    const stepInBar = stepIdx % 16;
    const isBeatDown = stepInBar % 4 === 0;
    return {
      barIndex,
      stepInBar,
      pulse: isBeatDown ? 1 : stepInBar % 2 === 0 ? 0.45 : 0.15,
      active: true,
    };
  }

  /** Stingers for "Rise Hand & Break In" live caller interruption. */
  public playCallerInterruptSfx(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    // 1. Vinyl scratch sweep down
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.16);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.18);

    // 2. Two-tone ON-AIR broadcast chime
    [660, 880].forEach((freq, idx) => {
      const bell = ctx.createOscillator();
      const bg = ctx.createGain();
      const t0 = now + 0.19 + idx * 0.09;
      bell.type = 'triangle';
      bell.frequency.setValueAtTime(freq, t0);
      bg.gain.setValueAtTime(0.001, t0);
      bg.gain.linearRampToValueAtTime(0.24, t0 + 0.015);
      bg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.35);
      bell.connect(bg);
      bg.connect(this.sfxBus!);
      bell.start(t0);
      bell.stop(t0 + 0.36);
    });
  }

  private scheduler = (): void => {
    if (!this.isPlaying || !this.ctx) return;
    const secPer16th = 60 / BEAT_BPM[this.style] / 4;
    while (this.nextNoteTime < this.ctx.currentTime + 0.12) {
      this.scheduleStep(this.step, this.nextNoteTime);
      this.nextNoteTime += secPer16th;
      this.step = (this.step + 1) % 128; // 8 bars * 16 steps
    }
    this.timerId = window.setTimeout(this.scheduler, 25);
  };

  private scheduleStep(step: number, time: number): void {
    const s = step % 16;
    const bar = Math.floor(step / 16) % 4;
    if (this.style === 'phonk') {
      // Drift Phonk: heavy 808 kick + cowbell riff + snappy clap
      if (s === 0 || s === 3 || s === 8 || s === 10) this.kick(time, 1.0);
      if (s === 4 || s === 12) this.snare(time, true);
      if (s % 2 === 0 || s === 15) this.hihat(time, s === 15 ? 0.11 : 0.06);
      const cowbellNotes = [622.25, 0, 740.0, 622.25, 0, 830.61, 740.0, 622.25, 587.33, 0, 622.25, 0, 740.0, 622.25, 554.37, 0];
      const freq = cowbellNotes[s];
      if (freq > 0) this.cowbell(time, bar === 3 ? freq * 0.9438 : freq);
      if (s === 0 || s === 10) this.bass808(time, bar % 2 === 0 ? 51.91 : 46.25, 0.32);
    } else if (this.style === 'lofi') {
      // Warm Vinyl Lo-Fi: chill boom-bap + dusty rhodes 7th chords
      if (s === 0 || s === 7 || s === 10) this.kick(time, 0.72);
      if (s === 4 || s === 12) this.snare(time, false);
      if (s % 2 === 1) this.hihat(time, 0.035);
      if (s === 0) {
        const chords = [
          [261.63, 311.13, 392.0, 466.16], // Cm7
          [233.08, 293.66, 349.23, 440.0], // Bbmaj7
          [207.65, 261.63, 311.13, 392.0], // Abmaj7
          [196.0, 246.94, 293.66, 349.23], // G7
        ];
        this.warmChord(time, chords[bar]);
      }
    } else {
      // Astana Night Trap: deep 808 + hi-hat rolls + crisp snare
      if (s === 0 || s === 6 || s === 10) this.kick(time, 0.92);
      if (s === 8) this.snare(time, true);
      if (s % 2 === 0 || s === 11 || s === 13 || s === 14 || s === 15) this.hihat(time, 0.055);
      if (s === 0 || s === 10) this.bass808(time, bar === 2 ? 43.65 : 49.0, 0.38);
      if (s === 0 || s === 6) {
        const arp = [440, 523.25, 659.25, 587.33];
        this.bellPluck(time, arp[(bar + (s === 6 ? 1 : 0)) % arp.length]);
      }
    }
  }

  private kick(time: number, punch: number): void {
    if (!this.ctx || !this.beatBus) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
    g.gain.setValueAtTime(0.65 * punch, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
    osc.connect(g);
    g.connect(this.beatBus);
    osc.start(time);
    osc.stop(time + 0.23);
  }

  private bass808(time: number, freq: number, dur: number): void {
    if (!this.ctx || !this.beatBus) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.42, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(g);
    g.connect(this.beatBus);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private snare(time: number, crisp: boolean): void {
    if (!this.ctx || !this.beatBus || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = crisp ? 1300 : 850;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(crisp ? 0.26 : 0.16, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.beatBus);
    src.start(time);
    src.stop(time + 0.15);
  }

  private hihat(time: number, vol: number): void {
    if (!this.ctx || !this.beatBus || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6500;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.beatBus);
    src.start(time);
    src.stop(time + 0.05);
  }

  private cowbell(time: number, freq: number): void {
    if (!this.ctx || !this.beatBus) return;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    o1.type = 'square';
    o2.type = 'square';
    o1.frequency.setValueAtTime(freq, time);
    o2.frequency.setValueAtTime(freq * 1.48, time);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq * 1.4, time);
    bp.Q.value = 2.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
    o1.connect(bp);
    o2.connect(bp);
    bp.connect(g);
    g.connect(this.beatBus);
    o1.start(time);
    o2.start(time);
    o1.stop(time + 0.14);
    o2.stop(time + 0.14);
  }

  private warmChord(time: number, freqs: number[]): void {
    if (!this.ctx || !this.beatBus) return;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1150, time);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(0.12, time + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, time + 1.8);
    lp.connect(g);
    g.connect(this.beatBus);
    freqs.forEach((f) => {
      const o = this.ctx!.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, time);
      o.connect(lp);
      o.start(time);
      o.stop(time + 1.85);
    });
  }

  private bellPluck(time: number, freq: number): void {
    if (!this.ctx || !this.beatBus) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.14, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
    o.connect(g);
    g.connect(this.beatBus);
    o.start(time);
    o.stop(time + 0.36);
  }
}

export const squadBeatEngine = new SquadBeatEngine();
