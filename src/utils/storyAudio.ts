/**
 * SQUAD STORY — Web Audio API Synthesizer
 * Fully autonomous cinematic audio without external assets or dependencies.
 * Respects user mute state saved in localStorage.
 */

let audioCtx: AudioContext | null = null;
let unlocked = false;
let ambient: OscillatorNode | AudioBufferSourceNode | null = null;
let ambientGain: GainNode | null = null;
let ambientWorld = '';
let sfxGain: GainNode | null = null;
const readVolume = (key: string, fallback: number) => {
  try { const raw = localStorage.getItem(`squad_story_${key}_volume`); const value = raw === null ? fallback : Number(raw); return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback; } catch { return fallback; }
};
export function getStoryVolumes() { return { ambient: readVolume('ambient', .25), sfx: readVolume('sfx', .5) }; }
export function setStoryVolume(kind: 'ambient' | 'sfx', value: number) {
  const volume = Math.max(0, Math.min(1, value));
  try { localStorage.setItem(`squad_story_${kind}_volume`, String(volume)); } catch {}
  if (kind === 'ambient' && ambientGain && audioCtx) ambientGain.gain.setTargetAtTime(isStoryAudioMuted() ? 0 : volume * .018, audioCtx.currentTime, .1);
  if (kind === 'sfx' && sfxGain && audioCtx) sfxGain.gain.setTargetAtTime(volume, audioCtx.currentTime, .05);
}
// Only call inside a user gesture. Mount/typewriter effects cannot unlock audio.
export function unlockStoryAudio() { unlocked = true; getAudioContext(); }
export function startStoryAmbient(world: string) {
  if (isStoryAudioMuted() || !unlocked) return;
  if (ambient && ambientWorld === world) return;
  const ctx = getAudioContext(); if (!ctx) return;
  stopStoryAmbient();
  ambientWorld = world;
  ambientGain = ctx.createGain();
  if (world === 'steppe') {
    // Soft, locally synthesized wind; no external or copyrighted recordings.
    const wind = ctx.createBufferSource();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < samples.length; i++) {
      previous = (previous + Math.random() * .04 - .02) / 1.02;
      samples[i] = previous * 3;
    }
    wind.buffer = buffer; wind.loop = true; ambient = wind;
  } else {
    const tone = ctx.createOscillator();
    tone.type = 'sine'; tone.frequency.value = world === 'core' ? 82.4 : world === 'train' ? 55 : world === 'ghost' ? 46.2 : 65.4;
    ambient = tone;
  }
  ambientGain.gain.setValueAtTime(0, ctx.currentTime);
  ambientGain.gain.linearRampToValueAtTime(getStoryVolumes().ambient * .018, ctx.currentTime + .5);
  ambient.connect(ambientGain); ambientGain.connect(ctx.destination); ambient.start();
}
export function stopStoryAmbient() {
  try { ambient?.stop(); ambient?.disconnect(); ambientGain?.disconnect(); } catch {}
  ambient = null; ambientGain = null;
  ambientWorld = '';
}
export function playStoryEvent(event: 'chapter' | 'train' | 'pulse' | 'collision' | 'warning' | 'success') {
  if (event === 'warning' || event === 'collision') playAlertWarning();
  else if (event === 'success') playSuccessChime();
  else playDialogueBlip(event === 'train' ? 100 : event === 'pulse' ? 164 : 330);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !unlocked) return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
      sfxGain = audioCtx.createGain();
      sfxGain.gain.value = getStoryVolumes().sfx;
      sfxGain.connect(audioCtx.destination);
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isStoryAudioMuted(): boolean {
  if (typeof window === 'undefined') return true;
  try { return localStorage.getItem('squad_story_audio_muted') !== 'false'; } catch { return true; }
}

export function setStoryAudioMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem('squad_story_audio_muted', muted ? 'true' : 'false'); } catch {}
  if (muted) stopStoryAmbient();
}

/**
 * Gentle dialogue blip when a character speaks
 */
export function playDialogueBlip(pitch = 440) {
  if (isStoryAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.2, ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(sfxGain || ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch {}
}

/**
 * Click / choice selection sound
 */
export function playChoiceClick() {
  if (isStoryAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(580, ctx.currentTime + 0.07);

    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);

    osc.connect(gain);
    gain.connect(sfxGain || ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch {}
}

/**
 * Success chord when physical law or question is solved correctly
 */
export function playSuccessChime() {
  if (isStoryAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);

      gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.45);

      osc.connect(gain);
      gain.connect(sfxGain || ctx.destination);

      osc.start(ctx.currentTime + idx * 0.08);
      osc.stop(ctx.currentTime + idx * 0.08 + 0.5);
    });
  } catch {}
}

/**
 * Alert chime when an anomaly or warning occurs
 */
export function playAlertWarning() {
  if (isStoryAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, ctx.currentTime);
    osc.frequency.setValueAtTime(196, ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);

    osc.connect(gain);
    gain.connect(sfxGain || ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
}
