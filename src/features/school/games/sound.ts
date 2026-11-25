/**
 * Sounds for the school mini-games, made in the browser (no audio files to sync or download).
 * One AudioContext for every game; it starts on the first tap, as browsers require.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

export function audio(): AudioContext | null {
  try {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.8;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

export const out = (): AudioNode | null => (audio() ? master : null);

export function setMuted(on: boolean) {
  muted = on;
  if (master && ctx) master.gain.setTargetAtTime(on ? 0 : 0.8, ctx.currentTime, 0.02);
}
export const isMuted = () => muted;

interface ToneOpts { type?: OscillatorType; at?: number; dur?: number; vol?: number; to?: number; attack?: number; dest?: AudioNode | null }

/** One shaped note. `at` is seconds from now (or an absolute time when > ctx.currentTime). */
export function tone(freq: number, o: ToneOpts = {}) {
  const ac = audio(); const dest = o.dest ?? master;
  if (!ac || !dest) return;
  const t = Math.max(ac.currentTime, o.at && o.at > ac.currentTime ? o.at : ac.currentTime + (o.at || 0));
  const dur = o.dur ?? 0.15, vol = o.vol ?? 0.25, attack = o.attack ?? 0.005;
  const osc = ac.createOscillator(); osc.type = o.type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(dest); osc.start(t); osc.stop(t + dur + 0.05);
}

let noiseBuf: AudioBuffer | null = null;
/** A burst of filtered noise: hats, snares, pops, splashes. */
export function noise(o: { at?: number; dur?: number; vol?: number; freq?: number; type?: BiquadFilterType; dest?: AudioNode | null } = {}) {
  const ac = audio(); const dest = o.dest ?? master;
  if (!ac || !dest) return;
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = Math.max(ac.currentTime, o.at && o.at > ac.currentTime ? o.at : ac.currentTime + (o.at || 0));
  const dur = o.dur ?? 0.08;
  const src = ac.createBufferSource(); src.buffer = noiseBuf;
  const f = ac.createBiquadFilter(); f.type = o.type || 'highpass'; f.frequency.value = o.freq ?? 6000;
  const g = ac.createGain();
  g.gain.setValueAtTime(o.vol ?? 0.2, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(dest);
  src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
}

/** Small ready-made effects shared by the games. */
export const sfx = {
  coin: () => { tone(988, { dur: 0.08, vol: 0.18, type: 'square' }); tone(1319, { at: 0.07, dur: 0.18, vol: 0.18, type: 'square' }); },
  jump: () => tone(300, { to: 700, dur: 0.18, vol: 0.2, type: 'triangle' }),
  slide: () => noise({ dur: 0.22, vol: 0.12, freq: 1200, type: 'bandpass' }),
  hit: () => { tone(160, { to: 50, dur: 0.35, vol: 0.4, type: 'sawtooth' }); noise({ dur: 0.15, vol: 0.3, freq: 800, type: 'lowpass' }); },
  good: () => [523.25, 659.25, 783.99].forEach((f, i) => tone(f, { at: i * 0.06, dur: 0.2, vol: 0.16, type: 'triangle' })),
  bad: () => { tone(220, { to: 180, dur: 0.2, vol: 0.2, type: 'square' }); tone(165, { at: 0.18, to: 120, dur: 0.3, vol: 0.2, type: 'square' }); },
  click: () => tone(1800, { dur: 0.03, vol: 0.12, type: 'square' }),
  snap: () => { tone(900, { to: 1400, dur: 0.06, vol: 0.14, type: 'triangle' }); noise({ dur: 0.04, vol: 0.12, freq: 3000 }); },
  /** A soft silicone pop; `pitch` 0..1 changes the note so a row sounds like a scale. */
  pop: (pitch = 0.5) => { tone(420 + pitch * 420, { to: 140, dur: 0.09, vol: 0.32 }); noise({ dur: 0.03, vol: 0.18, freq: 2500, type: 'bandpass' }); },
  cheer: () => { for (let i = 0; i < 6; i++) noise({ at: i * 0.05, dur: 0.35, vol: 0.05, freq: 1500 + i * 300, type: 'bandpass' }); },
  win: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, { at: i * 0.11, dur: i === 3 ? 0.6 : 0.18, vol: 0.18, type: 'square' })),
};
