/**
 * Quiz sounds made in the browser (no audio files, so nothing to sync or download):
 * a bright bell "ding-ding" for a right answer (one note higher on a streak), a soft game-show "bwomp"
 * for a mistake, a fanfare for a good test result and a sad "wah-wah" for a weak one.
 */

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  try {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx ||= new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

/** A bell-like note: a sine with a quiet overtone and a fast, smooth decay. */
function bell(ac: AudioContext, out: AudioNode, freq: number, at: number, len = 0.5, vol = 0.5) {
  [[1, 1], [2, 0.25], [3.01, 0.08]].forEach(([mul, v]) => {
    const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = freq * mul;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol * v, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len / mul);
    o.connect(g); g.connect(out); o.start(at); o.stop(at + len + 0.05);
  });
}

/** A brassy tone: two detuned saws through a low-pass filter, optional pitch slide and wobble. */
function brass(ac: AudioContext, out: AudioNode, from: number, to: number, at: number, len: number, vol = 0.35, wobble = 0) {
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100; f.Q.value = 2;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.03);
  g.gain.setValueAtTime(vol, at + len * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  f.connect(g); g.connect(out);
  [-6, 6].forEach((cents) => {
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.detune.value = cents;
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + len);
    if (wobble) {
      const lfo = ac.createOscillator(); lfo.frequency.value = 6;
      const depth = ac.createGain(); depth.gain.value = wobble;
      lfo.connect(depth); depth.connect(o.frequency); lfo.start(at); lfo.stop(at + len);
    }
    o.connect(f); o.start(at); o.stop(at + len + 0.05);
  });
}

export function playMemeSound(kind: 'right' | 'wrong', style: 'full' | 'toast' | 'finale', streak = 0) {
  const ac = audio();
  if (!ac) return;
  try {
    const t = ac.currentTime + 0.02;
    const out = ac.createGain(); out.gain.value = 0.55; out.connect(ac.destination);
    if (style === 'finale' && kind === 'right') {
      // Fanfare: C5 E5 G5, then a held C6 chord.
      [523.25, 659.25, 783.99].forEach((f, i) => brass(ac, out, f, f, t + i * 0.13, 0.16, 0.22));
      [1046.5, 783.99, 659.25].forEach((f) => brass(ac, out, f, f, t + 0.42, 0.9, 0.16));
      [1567.98, 2093].forEach((f, i) => bell(ac, out, f, t + 0.45 + i * 0.1, 0.8, 0.25));
    } else if (style === 'finale') {
      // Sad trombone: four falling notes, the last one long and wobbling.
      [[311.13, 0.32], [293.66, 0.32], [277.18, 0.32], [261.63, 1.0]].forEach(([f, len], i) =>
        brass(ac, out, f, i === 3 ? f * 0.94 : f, t + i * 0.36, len, 0.3, i === 3 ? 7 : 0));
    } else if (kind === 'right') {
      // Ding-ding; a streak adds a third, higher note.
      bell(ac, out, 1318.5, t, 0.45);
      bell(ac, out, 1760, t + 0.1, 0.6);
      if (streak >= 3) bell(ac, out, 2637, t + 0.2, 0.7, 0.35);
    } else {
      // Bwomp: two short falling brass notes, soft enough not to scare anyone.
      brass(ac, out, 233.08, 220, t, 0.18, 0.3);
      brass(ac, out, 196, 155.56, t + 0.2, 0.42, 0.3);
    }
  } catch { /* no sound on this device */ }
}
