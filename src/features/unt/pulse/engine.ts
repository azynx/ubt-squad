// Camera (or demo) → brightness samples → live heart rate. Shared by the stress-test tab and the exam pulse check.
import type { PulseStrings } from './i18n';
import { analyze, isTrusted, makeSynth, type Sample } from './signal';

export const FS = 30;
const KEEP_MS = 14000;
const LIVE_MS = 8000;

export type PulseSource = 'camera' | 'demo';
export type PulseQuality = 'idle' | 'no-finger' | 'collecting' | 'checking' | 'weak' | 'medium' | 'good';
export type CameraError = 'insecure' | 'no-api' | 'denied' | 'not-found' | 'failed';

export interface LiveState {
  source: PulseSource | null;
  torch: boolean;
  quality: PulseQuality;
  /** Seconds of steady signal gathered so far (resets when the finger moves away). */
  collected: number;
  bpm: number | null;
  error: CameraError | null;
}

const IDLE: LiveState = { source: null, torch: false, quality: 'idle', collected: 0, bpm: null, error: null };

export class PulseEngine {
  buffer: Sample[] = [];
  state: LiveState = IDLE;
  /** Every accepted sample, for recorders (stress-test phases). */
  onSample: ((s: Sample) => void) | null = null;
  /** The finger left the camera for longer than a moment. */
  onFingerLost: (() => void) | null = null;
  /** Demo heart: rate and beat-to-beat jitter at a given moment. */
  demoHeart: (now: number) => { bpm: number; jitter: number } = () => ({ bpm: 72, jitter: 35 });

  private listeners = new Set<(s: LiveState) => void>();
  private stream: MediaStream | null = null;
  private video: HTMLVideoElement | null = null;
  private grab: CanvasRenderingContext2D | null = null;
  private timers: number[] = [];
  private lostSince: number | null = null;
  private channel: 'r' | 'g' | null = null;
  private lastT = -Infinity;
  private prevBpm: number | null = null;
  private run = 0;

  subscribe(fn: (s: LiveState) => void) {
    this.listeners.add(fn);
    fn(this.state);
    return () => { this.listeners.delete(fn); };
  }

  private set(patch: Partial<LiveState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn(this.state));
  }

  private reset() {
    this.buffer = []; this.lostSince = null; this.channel = null; this.lastT = -Infinity; this.prevBpm = null;
  }

  stop() {
    this.run++;
    this.timers.forEach((t) => window.clearInterval(t));
    this.timers = [];
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    if (this.video) { this.video.srcObject = null; this.video.remove(); this.video = null; }
    this.reset();
    this.set({ ...IDLE });
  }

  async startCamera() {
    this.stop();
    const run = this.run;
    if (!window.isSecureContext) return this.set({ error: 'insecure' });
    if (!navigator.mediaDevices?.getUserMedia) return this.set({ error: 'no-api' });
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 30 } },
      });
    } catch (e) {
      const name = (e as DOMException)?.name;
      return this.set({ error: name === 'NotAllowedError' ? 'denied' : name === 'NotFoundError' ? 'not-found' : 'failed' });
    }
    if (run !== this.run) { stream.getTracks().forEach((t) => t.stop()); return; }
    this.stream = stream;
    const video = document.createElement('video');
    video.muted = true; video.playsInline = true; video.setAttribute('playsinline', '');
    video.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:0;top:0';
    document.body.appendChild(video);
    video.srcObject = stream;
    this.video = video;
    try { await video.play(); } catch { /* a muted inline video still delivers frames */ }

    let torch = false;
    const track = stream.getVideoTracks()[0];
    try {
      const caps = (track.getCapabilities?.() ?? {}) as MediaTrackCapabilities & { torch?: boolean };
      if (caps.torch) { await track.applyConstraints({ advanced: [{ torch: true } as MediaTrackConstraintSet] }); torch = true; }
    } catch { torch = false; }

    const canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 48;
    this.grab = canvas.getContext('2d', { willReadFrequently: true });
    this.set({ source: 'camera', torch, quality: 'no-finger', error: null });
    this.startAnalysis();
    this.nextFrame(run);
  }

  startDemo() {
    this.stop();
    const run = this.run;
    const synth = makeSynth();
    let prev = performance.now();
    this.set({ source: 'demo', quality: 'collecting', error: null });
    this.timers.push(window.setInterval(() => {
      if (run !== this.run) return;
      const now = performance.now(), dt = now - prev;
      prev = now;
      const { bpm, jitter } = this.demoHeart(now);
      this.push(now, synth.next(dt, bpm, jitter), true);
    }, 1000 / FS));
    this.startAnalysis();
  }

  private nextFrame(run: number) {
    const v = this.video;
    if (!v || run !== this.run) return;
    const cb = (now: number, meta?: { mediaTime?: number }) => this.onFrame(run, now, meta);
    const rvfc = (v as HTMLVideoElement & { requestVideoFrameCallback?: (f: (n: number, m: { mediaTime: number }) => void) => number }).requestVideoFrameCallback;
    if (rvfc) rvfc.call(v, cb); else requestAnimationFrame((n) => cb(n));
  }

  private onFrame(run: number, now: number, meta?: { mediaTime?: number }) {
    if (run !== this.run || !this.video || !this.grab) return;
    if (this.video.readyState >= 2) {
      this.grab.drawImage(this.video, 0, 0, 64, 48);
      const d = this.grab.getImageData(16, 12, 32, 24).data;
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      const n = d.length / 4;
      r /= n; g /= n; b /= n;
      // A fingertip over a lit camera is strongly red.
      const finger = r > 40 && r > g * 1.5 && r > b * 1.5;
      if (finger && this.channel === null) this.channel = r > 245 ? 'g' : 'r'; // red clips under a strong flash
      if (!finger) this.channel = null;
      const t = meta?.mediaTime ? meta.mediaTime * 1000 : now;
      this.push(t, this.channel === 'g' ? g : r, finger);
    }
    this.nextFrame(run);
  }

  private push(t: number, v: number, finger: boolean) {
    if (t <= this.lastT) return;
    this.lastT = t;
    if (!finger) {
      if (this.lostSince === null) this.lostSince = t;
      if (t - this.lostSince > 800) {
        if (this.buffer.length) { this.buffer = []; this.prevBpm = null; this.onFingerLost?.(); }
        if (this.state.quality !== 'no-finger' || this.state.bpm !== null) this.set({ quality: 'no-finger', bpm: null, collected: 0 });
      }
      return;
    }
    this.lostSince = null;
    const s = { t, v };
    this.buffer.push(s);
    while (this.buffer.length && t - this.buffer[0].t > KEEP_MS) this.buffer.shift();
    this.onSample?.(s);
  }

  private startAnalysis() {
    const run = this.run;
    this.timers.push(window.setInterval(() => {
      if (run !== this.run || !this.buffer.length) return;
      const end = this.buffer[this.buffer.length - 1].t;
      const collected = (end - this.buffer[0].t) / 1000;
      if (collected < 5) return this.set({ quality: 'collecting', collected, bpm: null });
      const reading = analyze(this.buffer.filter((s) => end - s.t <= LIVE_MS), FS);
      const trusted = isTrusted(reading);
      // A number appears only when two readings in a row agree; noise rarely does that twice.
      const confirmed = trusted && this.prevBpm !== null && Math.abs(reading.bpm - this.prevBpm) < 8;
      this.prevBpm = trusted ? reading.bpm : null;
      if (confirmed) this.set({ collected, bpm: reading.bpm, quality: this.state.source === 'demo' || reading.confidence > 0.6 ? 'good' : 'medium' });
      else if (trusted) this.set({ collected, quality: 'checking' });
      else this.set({ collected, bpm: null, quality: 'weak' });
    }, 500));
  }

  /** One reading over the last `ms` of signal, or null when it cannot be trusted. */
  readLast(ms: number) {
    if (!this.buffer.length) return null;
    const end = this.buffer[this.buffer.length - 1].t;
    const r = analyze(this.buffer.filter((s) => end - s.t <= ms), FS);
    return isTrusted(r, 0.3) ? r : null;
  }
}

/** Status line for the current state in the given language's strings. */
export function statusText(s: LiveState, t: PulseStrings): string {
  if (s.error) return t.errors[s.error];
  if (!s.source) return t.status.idle;
  if (s.source === 'demo') return s.bpm ? t.status.demoOk : t.status.demoCollecting;
  switch (s.quality) {
    case 'no-finger': return s.torch ? t.status.noFingerTorch : t.status.noFingerNoTorch;
    case 'collecting': return t.status.collecting(Math.floor(s.collected));
    case 'checking': return t.status.checking;
    case 'weak': return t.status.weak;
    default: return t.status.good;
  }
}
