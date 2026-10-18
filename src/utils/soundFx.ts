/** SQUAD interface audio. Original synthesis; never part of the media-call graph. */
export type SoundSettings = { enabled: boolean; volume: number };
const key = 'squad.sound.v1';
let settings: SoundSettings = { enabled: true, volume: 35 };
try { const saved = JSON.parse(localStorage.getItem(key) || 'null'); if (saved) settings = { enabled: saved.enabled !== false, volume: Number.isFinite(saved.volume) ? Math.max(0, Math.min(100, saved.volume)) : 35 }; } catch {}
const listeners = new Set<() => void>();
let context: AudioContext | null = null;
let unlocked = false;
let lastPlayed = -Infinity;
const voices = new Set<OscillatorNode>();
export const getSoundSettings = () => settings;
export const subscribeSoundSettings = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export function setSoundSettings(patch: Partial<SoundSettings>) {
  settings = { enabled: patch.enabled ?? settings.enabled, volume: Number.isFinite(patch.volume) ? Math.max(0, Math.min(100, patch.volume!)) : settings.volume };
  if (!settings.enabled || !settings.volume) for (const voice of voices) { try { voice.stop(); } catch {} }
  try { localStorage.setItem(key, JSON.stringify(settings)); } catch {}
  listeners.forEach(fn => fn());
}
export function unlockSound() {
  try {
    if (!settings.enabled || typeof window === 'undefined') return;
    const Constructor = window.AudioContext || (window as any).webkitAudioContext;
    if (!Constructor) return;
    context ??= new Constructor();
    unlocked = true;
    if (context?.state === 'suspended') void context.resume().catch(() => {});
  } catch { unlocked = false; }
}
function notes(frequencies: number[], duration = .3, spacing = .1, type: OscillatorType = 'sine') {
  try {
    if (!unlocked || !settings.enabled || !settings.volume || !context || context.state !== 'running') return;
    if (context.currentTime - lastPlayed < .06) return;
    lastPlayed = context.currentTime;
    frequencies.forEach((frequency, i) => {
      const ctx = context!; const at = ctx.currentTime + spacing * i;
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(frequency, at);
      gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(.12 * settings.volume / 100, at + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
      osc.connect(gain); gain.connect(ctx.destination); voices.add(osc);
      osc.onended = () => { voices.delete(osc); osc.disconnect(); gain.disconnect(); };
      osc.start(at); osc.stop(at + duration);
    });
  } catch { /* Optional sound must never interrupt a product action. */ }
}
export const soundFx = {
  playCallJoin: () => notes([440, 660], .28, .12),
  playParticipantJoin: () => notes([880], .18),
  playCountdownTick: (last = false) => notes([last ? 960 : 800], .07),
  playCountdownGo: () => notes([220, 660, 880], .22, .07),
  playQuizCorrect: () => notes([523.25, 783.99], .25, .12),
  playQuizWrong: () => notes([220, 196], .18, .07),
  playBuzzerWin: () => notes([330, 660], .14, .04, 'triangle'),
  playBattleStart: () => notes([110, 220, 440, 880], .28, .1, 'triangle'),
  playFocusStart: () => notes([523.25], .4),
  playFocusComplete: () => notes([440, 554.37, 659.25], .35, .12),
  playNotification: () => notes([740], .12),
  // Main's short names and live-stage pop call share this implementation.
  correct: () => safePlaySound('playQuizCorrect'),
  wrong: () => safePlaySound('playQuizWrong'),
  win: () => safePlaySound('playFocusComplete'),
  click: () => safePlaySound('playNotification'),
  countdown: () => safePlaySound('playCountdownTick'),
  fanfare: () => safePlaySound('playFocusComplete'),
  playPop: () => safePlaySound('playNotification'),
  // Compatibility aliases keep existing consumers safe during incremental adoption.
  playChime: () => safePlaySound('playNotification'),
  playSuccess: () => safePlaySound('playQuizCorrect'),
  playCorrectChime: () => safePlaySound('playQuizCorrect'),
  playWrong: () => safePlaySound('playQuizWrong'),
  playWrongBuzzer: () => safePlaySound('playQuizWrong'),
  playBip: () => safePlaySound('playCountdownTick'),
  playBuzzerPress: () => safePlaySound('playBuzzerWin'),
  playWheelTick: () => safePlaySound('playCountdownTick'),
  playLevelUpFanfare: () => safePlaySound('playFocusComplete'),
};
export function safePlaySound(method: string, ...args: any[]) {
  try { const fn = (soundFx as Record<string, unknown>)[method]; if (typeof fn === 'function') { const result = fn(...args); if (result && typeof result.catch === 'function') result.catch(() => {}); } } catch {}
}

// Trusted user gestures unlock audio for legacy consumers elsewhere in SQUAD too.
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlockSound, { passive: true });
  window.addEventListener('keydown', unlockSound);
}
