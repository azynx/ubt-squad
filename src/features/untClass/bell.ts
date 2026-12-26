// A school bell made in code: two metal tones hammered about 22 times a second.
let audio: AudioContext | null = null;

/** Browsers start sound only after a tap, so call this from a click first. */
export function unlockBell() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audio && Ctx) audio = new Ctx();
    if (audio?.state === 'suspended') void audio.resume();
  } catch {
    audio = null;
  }
}

export function ringBell(seconds = 2.4) {
  unlockBell();
  if (!audio || audio.state !== 'running') return;
  const now = audio.currentTime;
  const out = audio.createGain();
  out.gain.setValueAtTime(0.0001, now);
  out.gain.exponentialRampToValueAtTime(0.22, now + 0.04);
  out.gain.setValueAtTime(0.22, now + seconds - 0.3);
  out.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  out.connect(audio.destination);

  const hammer = audio.createGain();
  hammer.gain.value = 0.5;
  const lfo = audio.createOscillator();
  lfo.type = 'square';
  lfo.frequency.value = 22;
  const depth = audio.createGain();
  depth.gain.value = 0.5;
  lfo.connect(depth).connect(hammer.gain);
  hammer.connect(out);

  for (const [freq, level] of [[1240, 0.6], [1860, 0.3], [2730, 0.12]] as const) {
    const tone = audio.createOscillator();
    tone.type = 'triangle';
    tone.frequency.value = freq;
    const gain = audio.createGain();
    gain.gain.value = level;
    tone.connect(gain).connect(hammer);
    tone.start(now);
    tone.stop(now + seconds);
  }
  lfo.start(now);
  lfo.stop(now + seconds);
}
