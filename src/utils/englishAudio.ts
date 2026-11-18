import { getStoryVolumes, isStoryAudioMuted, setStoryAudioMuted, unlockStoryAudio } from './storyAudio';
// types/englishStory is still a stub (mood: string); keep the known moods here.
type EnglishMood = 'wake' | 'city' | 'evening' | 'sarah' | 'bridge' | 'safe' | 'clue';
const root = '/story/english/ep00/audio/';
const moods: Record<EnglishMood, string | null> ={ wake: 'mystery.mp3', city: 'mystery.mp3', evening: 'piano.mp3', sarah: 'hope.mp3', bridge: null, safe: 'hope.mp3', clue: 'mystery.mp3' };
let unlocked = false, music: HTMLAudioElement | null = null, voice: HTMLAudioElement | null = null, ambience: HTMLAudioElement | null = null;
let track = '', ambientTrack = '';
let fadeTimer: ReturnType<typeof setInterval> | undefined;
let fadingOut: HTMLAudioElement | null = null;
const effects = new Set<HTMLAudioElement>();
let audioContext: AudioContext | null = null;
export { isStoryAudioMuted, setStoryAudioMuted };
export function unlockEnglishAudio() { unlocked = true; unlockStoryAudio(); }
export function englishVoice(key: string, onBlocked?: () => void) {
  voice?.pause();
  if (!unlocked || isStoryAudioMuted() || document.hidden) return;
  voice = new Audio(root + 'voice/' + key + '.mp3'); voice.volume = .9;
  if (music) music.volume = getStoryVolumes().ambient * .14;
  voice.onended = () => { if (music) music.volume = getStoryVolumes().ambient * .4; };
  void voice.play().catch(() => onBlocked?.());
}
export function configureEnglishAudio(mood: EnglishMood | string, paused: boolean, muted: boolean) {
  if (paused || muted || document.hidden || !unlocked) {
    clearInterval(fadeTimer); fadeTimer = undefined; fadingOut?.pause(); fadingOut = null;
    music?.pause(); voice?.pause(); ambience?.pause();
    for (const effect of effects) effect.pause(); effects.clear();
    void audioContext?.suspend(); return;
  }
  const next = moods[mood as EnglishMood] || '';
  if (next !== track) {
    clearInterval(fadeTimer);
    fadingOut?.pause();
    const old = music; fadingOut = old; music = next ? new Audio(root + next) : null; track = next;
    if (music) { music.loop = true; music.volume = 0; }
    const incoming = music; let tick = 0;
    fadeTimer = setInterval(() => {
      tick++; const fraction = Math.min(1, tick / 20);
      if (old) old.volume = Math.max(0, getStoryVolumes().ambient * .4 * (1 - fraction));
      if (incoming && !incoming.paused) incoming.volume = getStoryVolumes().ambient * (voice && !voice.paused ? .14 : .4) * fraction;
      if (fraction === 1) { old?.pause(); if (old) old.src = ''; fadingOut = null; clearInterval(fadeTimer); fadeTimer = undefined; }
    }, 50);
  }
  if (music) { if (!fadeTimer) music.volume = getStoryVolumes().ambient * (voice && !voice.paused ? .14 : .4); void music.play().catch(() => {}); }
  const nextAmbient = mood === 'safe' || mood === 'clue' ? 'room.mp3' : mood === 'evening' || mood === 'bridge' ? 'evening.mp3' : 'city.mp3';
  if (nextAmbient !== ambientTrack) { ambience?.pause(); ambience = new Audio(root + nextAmbient); ambience.loop = true; ambientTrack = nextAmbient; }
  if (ambience) { ambience.volume = getStoryVolumes().ambient * .25; void ambience.play().catch(() => {}); }
}
export function englishFoley(key: 'crowd' | 'steps' | 'paper' | 'sip' | 'car-door') {
  if (!unlocked || isStoryAudioMuted() || document.hidden) return;
  const effect = new Audio(root + key + '.mp3'); effect.volume = getStoryVolumes().sfx * (key === 'paper' ? .09 : .18);
  effects.add(effect); effect.onended = () => effects.delete(effect);
  void effect.play().catch(() => effects.delete(effect));
}
/** One original, quiet understanding signature; no extracted or external audio. */
export function englishUnderstanding() {
  if (!unlocked || isStoryAudioMuted() || document.hidden) return;
  try {
    audioContext ??= new AudioContext(); void audioContext.resume();
    const now = audioContext.currentTime;
    for (const [i, frequency] of [523.25, 659.25, 783.99].entries()) {
      const tone = audioContext.createOscillator(), gain = audioContext.createGain();
      tone.type = 'sine'; tone.frequency.value = frequency;
      gain.gain.setValueAtTime(0, now + i * .09); gain.gain.linearRampToValueAtTime(getStoryVolumes().sfx * .025, now + i * .09 + .03); gain.gain.exponentialRampToValueAtTime(.0001, now + .8);
      tone.connect(gain); gain.connect(audioContext.destination); tone.start(now + i * .09); tone.stop(now + .85); tone.onended = () => { tone.disconnect(); gain.disconnect(); };
    }
  } catch { /* Story remains playable without Web Audio. */ }
}
export function stopEnglishAudio() {
  clearInterval(fadeTimer); fadeTimer = undefined;
  for (const audio of [music, voice, ambience, fadingOut, ...effects]) { audio?.pause(); if (audio) audio.src = ''; }
  fadingOut = null; effects.clear();
  music = voice = ambience = null; track = ambientTrack = ''; unlocked = false;
  void audioContext?.close().catch(() => {}); audioContext = null;
}
