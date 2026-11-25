import React, { useEffect, useRef, useState } from 'react';
import type { Look } from '../sprites';
import { audio, noise, out, sfx } from './sound';
import './games.css';

/**
 * SQUAD Disco: a rhythm dance. Our own music is generated in the browser; arrows fall to the line
 * in time with it. Every arrow is a dance move (← step left, → step right, ↑ jump with hands up,
 * ↓ drop low), so a run of hits becomes a real dance. A long combo starts Fever: the lights go wild
 * and the dancer spins. Freestyle has no arrows: any move on the beat scores.
 */

type Lane = 0 | 1 | 2 | 3; // ← ↓ ↑ →
type Diff = 'easy' | 'normal' | 'hard' | 'free';
interface Track { id: string; kk: string; ru: string; bpm: number; root: number; scale: number[]; lead: OscillatorType; pluck: boolean; kick: number[]; hat: number[] }
interface Note { t: number; lane: Lane; hit: boolean; missed: boolean }

const TRACKS: Track[] = [
  { id: 'almaty', kk: 'Алматы түні', ru: 'Ночь в Алматы', bpm: 112, root: 57, scale: [0, 2, 3, 5, 7, 8, 10], lead: 'square', pluck: false, kick: [0, 8], hat: [4, 12, 2, 6, 10, 14] },
  { id: 'dombra', kk: 'Neon Dombra', ru: 'Neon Dombra', bpm: 124, root: 62, scale: [0, 3, 5, 7, 10], lead: 'triangle', pluck: true, kick: [0, 6, 8, 14], hat: [2, 4, 10, 12] },
  { id: 'hype', kk: 'Squad Hype', ru: 'Squad Hype', bpm: 132, root: 53, scale: [0, 2, 3, 5, 7, 8, 10], lead: 'sawtooth', pluck: false, kick: [0, 4, 8, 12], hat: [2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15] },
];
const BARS = 26;
const INTRO_BARS = 2;
const PROG = [0, 5, 2, 6]; // minor-key chord roots by scale step: i – VI – III – VII
const ARROWS = ['←', '↓', '↑', '→'];
const LANE_COL = ['#ff5fa2', '#4fe3ff', '#7dff8a', '#ffd24a'];
const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

/** The melody (one note per 8th, or a rest) for a four-bar phrase, in scale steps. */
function phrase(track: Track, seed: number): (number | null)[] {
  const r = rng(seed);
  const out: (number | null)[] = [];
  let deg = 4;
  for (let i = 0; i < 32; i++) {
    if (r() < (i % 2 ? 0.45 : 0.18)) { out.push(null); continue; }
    deg = Math.max(0, Math.min(9, deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(r() * 7)]));
    out.push(deg);
  }
  return out;
}

function chart(track: Track, diff: Diff, mel: (number | null)[]): Note[] {
  if (diff === 'free') return [];
  const spb = 60 / track.bpm, r = rng(track.bpm * 7 + diff.length);
  const notes: Note[] = [];
  let prev = 4;
  for (let bar = INTRO_BARS; bar < BARS - 1; bar++) for (let e = 0; e < 8; e++) {
    const onBeat = e % 2 === 0;
    const want = diff === 'easy' ? onBeat && r() < 0.7 : diff === 'normal' ? (onBeat && r() < 0.85) || (!onBeat && r() < 0.25) : onBeat || r() < 0.6;
    const deg = mel[(bar % 4) * 8 + e];
    if (!want || (deg === null && !onBeat)) continue;
    // Arrows follow the tune: going up asks for ↑ or →, going down for ↓ or ←.
    const d = deg ?? prev;
    const lane = (d > prev ? (r() < 0.5 ? 2 : 3) : d < prev ? (r() < 0.5 ? 1 : 0) : Math.floor(r() * 4)) as Lane;
    prev = d;
    notes.push({ t: (bar * 8 + e) * spb / 2, lane, hit: false, missed: false });
    if (diff === 'hard' && onBeat && r() < 0.12) notes.push({ t: (bar * 8 + e) * spb / 2, lane: ((lane + 2) % 4) as Lane, hit: false, missed: false });
  }
  return notes;
}

/** Rounded rectangle path (older Safari has no ctx.roundRect). */
function rrect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.min(r, w / 2, h / 2);
  c.moveTo(x + k, y); c.arcTo(x + w, y, x + w, y + h, k); c.arcTo(x + w, y + h, x, y + h, k); c.arcTo(x, y + h, x, y, k); c.arcTo(x, y, x + w, y, k); c.closePath();
}

/* ---------- The dancer ---------- */
interface Pose { lean: number; hip: number; aL: number; eL: number; aR: number; eR: number; lL: number; kL: number; lR: number; kR: number; spin: number }
const P = (lean: number, hip: number, aL: number, eL: number, aR: number, eR: number, lL: number, kL: number, lR: number, kR: number, spin = 0): Pose => ({ lean, hip, aL, eL, aR, eR, lL, kL, lR, kR, spin });
const POSES: Record<string, Pose> = {
  idle: P(0, 0, 0.35, 0.6, -0.35, -0.6, 0.08, 0.05, -0.08, -0.05),
  left: P(-0.22, 4, 1.45, 0.1, -0.5, -1.2, 0.55, 0.15, -0.1, -0.3),
  right: P(0.22, 4, 0.5, 1.2, -1.45, -0.1, 0.1, 0.3, -0.55, -0.15),
  up: P(0, -34, 2.75, 0.2, -2.75, -0.2, 0.25, 0.6, -0.25, -0.6),
  down: P(0, 30, 0.9, 1.4, -0.9, -1.4, 0.7, -1.4, -0.7, 1.4),
  spin: P(0, -10, 2.2, 0.3, -1.2, -0.4, 0.2, 0.8, -0.1, -0.2, Math.PI * 2),
};
const LANE_POSE = ['left', 'down', 'up', 'right'];

function drawDancer(c: CanvasRenderingContext2D, x: number, y: number, s: number, p: Pose, look: Look, glow: string) {
  const shirt = look === 'girl' ? '#ff6fb5' : '#4f8bff', pants = '#22243a', skin = '#f2c49b', hair = look === 'girl' ? '#5a2e1a' : '#1d1d28';
  c.save(); c.translate(x, y); c.scale(s * Math.cos(p.spin), s);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.shadowColor = glow; c.shadowBlur = 18;
  const hipY = -100 + p.hip;
  const limb = (x0: number, y0: number, a: number, b: number, l1: number, l2: number, col: string, w: number) => {
    const x1 = x0 + Math.sin(a) * l1, y1 = y0 + Math.cos(a) * l1;
    const x2 = x1 + Math.sin(a + b) * l2, y2 = y1 + Math.cos(a + b) * l2;
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    return [x2, y2];
  };
  // Legs (each leg's angle swings from straight down).
  const fL = limb(-12, hipY, p.lL, p.kL, 52, 50, pants, 18);
  const fR = limb(12, hipY, p.lR, p.kR, 52, 50, pants, 18);
  c.fillStyle = '#fff';
  for (const [fx, fy] of [fL, fR]) { c.beginPath(); c.ellipse(fx, fy + 4, 13, 7, 0, 0, Math.PI * 2); c.fill(); }
  // Body.
  c.save(); c.translate(0, hipY); c.rotate(p.lean);
  c.fillStyle = shirt; c.beginPath(); rrect(c, -24, -88, 48, 92, 18); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-24, -40, 48, 6);
  // Arms hang from the shoulders; angle 0 is straight down.
  limb(-22, -78, -p.aL, -p.eL, 40, 38, shirt, 15);
  limb(22, -78, -p.aR, -p.eR, 40, 38, shirt, 15);
  c.fillStyle = skin;
  for (const [ax, a, e] of [[-22, -p.aL, -p.eL], [22, -p.aR, -p.eR]] as [number, number, number][]) {
    const x1 = ax + Math.sin(a) * 40, y1 = -78 + Math.cos(a) * 40;
    c.beginPath(); c.arc(x1 + Math.sin(a + e) * 40, y1 + Math.cos(a + e) * 40, 8, 0, Math.PI * 2); c.fill();
  }
  // Head with hair and a grin.
  c.fillStyle = skin; c.beginPath(); c.arc(0, -112, 26, 0, Math.PI * 2); c.fill();
  c.fillStyle = hair; c.beginPath(); c.arc(0, -118, 27, Math.PI, Math.PI * 2); c.fill();
  if (look === 'girl') { c.beginPath(); c.ellipse(24, -100, 9, 22, 0.2, 0, Math.PI * 2); c.fill(); }
  c.shadowBlur = 0; c.fillStyle = '#1d1d28';
  c.fillRect(-11, -114, 5, 6); c.fillRect(6, -114, 5, 6);
  c.strokeStyle = '#1d1d28'; c.lineWidth = 3; c.beginPath(); c.arc(0, -102, 9, 0.2, Math.PI - 0.2); c.stroke();
  c.restore();
  c.restore();
}

const lerpPose = (a: Pose, b: Pose, k: number): Pose => {
  const o = { ...a };
  (Object.keys(a) as (keyof Pose)[]).forEach((key) => { o[key] = a[key] + (b[key] - a[key]) * k; });
  return o;
};

export function DanceGame({ lang, look, onClose }: { lang: 'kk' | 'ru'; look: Look; onClose: () => void }) {
  const L = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);
  const [track, setTrack] = useState<Track>(TRACKS[1]);
  const [diff, setDiff] = useState<Diff>('normal');
  const [phase, setPhase] = useState<'menu' | 'play' | 'done'>('menu');
  const [res, setRes] = useState({ score: 0, combo: 0, acc: 0, grade: '', best: 0, perfect: 0, miss: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const press = useRef<(lane: Lane) => void>(() => {});
  const [held, setHeld] = useState<number>(-1);

  useEffect(() => {
    if (phase !== 'play') return;
    const ac = audio(); const dest = out();
    if (!ac || !dest) { setPhase('menu'); return; }
    const music = ac.createGain(); music.gain.value = 0.7; music.connect(dest);
    const cv = canvas.current!, c = cv.getContext('2d')!;
    let W = 0, H = 0, dpr = 1;
    const resize = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
    resize(); const ro = new ResizeObserver(resize); ro.observe(cv);

    const spb = 60 / track.bpm, step = spb / 4;
    const mel = phrase(track, track.bpm * 13);
    const notes = chart(track, diff, mel);
    const start = ac.currentTime + 0.4;
    const end = BARS * 4 * spb;
    const lat = (ac as any).outputLatency || 0.01;
    const songTime = () => ac.currentTime - start - lat;

    /* --- the music: drums, bass and the tune, scheduled a little ahead --- */
    let nextStep = 0;
    const play = (i: number, at: number) => {
      const s = i % 16, bar = Math.floor(i / 16);
      if (bar >= BARS) return;
      const chord = track.scale[PROG[bar % 4] % track.scale.length];
      const outro = bar === BARS - 1;
      if (track.kick.includes(s) && !(outro && s > 0)) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(42, at + 0.22);
        g.gain.setValueAtTime(0.9, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.3);
        o.connect(g); g.connect(music); o.start(at); o.stop(at + 0.32);
      }
      if ((s === 4 || s === 12) && bar >= 1) { noise({ at, dur: 0.16, vol: 0.32, freq: 1800, type: 'bandpass', dest: music }); }
      if (track.hat.includes(s) && bar >= 1) noise({ at, dur: s % 2 ? 0.03 : 0.06, vol: 0.09, freq: 7500, dest: music });
      // Bass on the off-beats, following the chord.
      if (s % 4 === 2 && bar >= 1) {
        const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.value = midi(track.root - 24 + chord);
        f.type = 'lowpass'; f.frequency.value = 520;
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.32, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + step * 1.8);
        o.connect(f); f.connect(g); g.connect(music); o.start(at); o.stop(at + step * 2);
      }
      // A soft chord pad at the start of each bar.
      if (s === 0 && !outro) for (const k of [0, 2, 4]) {
        const deg = PROG[bar % 4] + k, n = track.root - 12 + track.scale[deg % track.scale.length] + 12 * Math.floor(deg / track.scale.length);
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle'; o.frequency.value = midi(n);
        g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(0.05, at + 0.15); g.gain.linearRampToValueAtTime(0.0001, at + spb * 4);
        o.connect(g); g.connect(music); o.start(at); o.stop(at + spb * 4 + 0.05);
      }
      // The tune (from bar 2), one note per eighth.
      if (s % 2 === 0 && bar >= INTRO_BARS && !outro) {
        const deg = mel[(bar % 4) * 8 + s / 2];
        if (deg !== null) {
          const n = track.root + track.scale[deg % track.scale.length] + 12 * Math.floor(deg / track.scale.length);
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = track.lead; o.frequency.value = midi(n);
          const len = track.pluck ? 0.22 : step * 1.6, vol = track.lead === 'triangle' ? 0.22 : 0.07;
          g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
          o.connect(g); g.connect(music); o.start(at); o.stop(at + len + 0.02);
          if (track.pluck) { // a second string an octave up: the dombra's bright double pluck
            const o2 = ac.createOscillator(), g2 = ac.createGain();
            o2.type = 'sine'; o2.frequency.value = midi(n + 12);
            g2.gain.setValueAtTime(0.0001, at + 0.012); g2.gain.exponentialRampToValueAtTime(0.06, at + 0.017); g2.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
            o2.connect(g2); g2.connect(music); o2.start(at + 0.012); o2.stop(at + 0.2);
          }
        }
      }
    };
    const sched = window.setInterval(() => {
      while (start + nextStep * step < ac.currentTime + 0.14) { play(nextStep, start + nextStep * step); nextStep++; }
    }, 25);

    /* --- game state --- */
    const st = { score: 0, combo: 0, maxCombo: 0, perfect: 0, great: 0, good: 0, miss: 0, fever: 0 };
    const pops: { text: string; col: string; t: number }[] = [];
    let pose = { ...POSES.idle }, target = POSES.idle, moveT = 0, spinT = 0;
    const flash = [0, 0, 0, 0];
    const judge = (text: string, col: string) => { pops.push({ text, col, t: 0 }); if (pops.length > 4) pops.shift(); };
    press.current = (lane) => {
      const now = songTime();
      flash[lane] = 1;
      target = POSES[LANE_POSE[lane]]; moveT = 0.32;
      if (diff === 'free') {
        // Freestyle: a move close to any eighth of the beat counts.
        const off = Math.abs(((now / (spb / 2)) % 1 + 1) % 1 - 0.5) - 0.5;
        if (Math.abs(off) * (spb / 2) < 0.07) { st.combo++; st.score += 100 * (1 + Math.floor(st.combo / 10)); judge(L('ЫРҒАҚТА!', 'В РИТМ!'), '#7dff8a'); }
        else { st.combo = 0; judge('…', '#999'); }
        st.maxCombo = Math.max(st.maxCombo, st.combo);
        if (st.combo && st.combo % 16 === 0) { spinT = 0.6; sfx.cheer(); }
        return;
      }
      let bestN: Note | null = null, bestD = 0.17;
      for (const n of notes) { if (n.hit || n.missed || n.lane !== lane) continue; const d = Math.abs(n.t - now); if (d < bestD) { bestD = d; bestN = n; } }
      if (!bestN) return;
      bestN.hit = true;
      const pts = bestD <= 0.05 ? 300 : bestD <= 0.1 ? 200 : 100;
      if (pts === 300) { st.perfect++; judge('PERFECT', '#ffd24a'); } else if (pts === 200) { st.great++; judge('GREAT', '#7dff8a'); } else { st.good++; judge('GOOD', '#4fe3ff'); }
      st.combo++; st.maxCombo = Math.max(st.maxCombo, st.combo);
      const mult = st.combo >= 40 ? 4 : st.combo >= 25 ? 3 : st.combo >= 10 ? 2 : 1;
      st.score += pts * mult;
      if (st.combo === 40) { st.fever = 1; spinT = 0.7; sfx.cheer(); }
      if (st.combo > 40 && st.combo % 20 === 0) { spinT = 0.7; sfx.cheer(); }
    };

    let raf = 0, last = performance.now(), finished = false;
    const frame = (nowMs: number) => {
      const dt = Math.min(0.05, (nowMs - last) / 1000); last = nowMs;
      const now = songTime();
      for (const n of notes) if (!n.hit && !n.missed && now - n.t > 0.17) { n.missed = true; st.miss++; st.combo = 0; st.fever = 0; judge('MISS', '#ff5f7a'); }
      if (moveT > 0) moveT -= dt; else target = POSES.idle;
      if (spinT > 0) spinT -= dt;
      pose = lerpPose(pose, spinT > 0 ? POSES.spin : target, Math.min(1, dt * 16));
      const beatPh = ((now / spb) % 1 + 1) % 1;
      const bounce = Math.sin(beatPh * Math.PI) * 8;
      const fever = st.fever > 0;

      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = W >= 720;
      // Background: dark club, floor tiles flashing with the beat, a turning mirror ball.
      const hue = (now * 40) % 360;
      c.fillStyle = fever ? `hsl(${hue},45%,12%)` : '#0b0820'; c.fillRect(0, 0, W, H);
      const floorY = wide ? H * 0.62 : H * 0.36;
      for (let row = 0; row < 6; row++) for (let col = -6; col <= 6; col++) {
        const y0 = floorY + row * row * 6 + row * 18, h = 14 + row * 12, w = 46 + row * 22;
        const x0 = (wide ? W * 0.3 : W / 2) + col * w - w / 2;
        const lit = (row * 3 + col + Math.floor(now / spb)) % 4 === 0;
        c.fillStyle = lit ? `hsla(${(hue + col * 40 + row * 30) % 360},90%,60%,${fever ? 0.9 : 0.6})` : 'rgba(255,255,255,0.04)';
        c.fillRect(x0 + 2, y0, w - 4, h - 3);
      }
      const bx = wide ? W * 0.3 : W / 2, by = 34;
      c.strokeStyle = '#777'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx, by - 22); c.stroke();
      for (let i = 0; i < 7; i++) {
        const a = now * 0.8 + (i * Math.PI * 2) / 7;
        c.strokeStyle = `hsla(${(hue + i * 50) % 360},100%,70%,${fever ? 0.35 : 0.15})`; c.lineWidth = 18;
        c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a) * W, by + Math.abs(Math.sin(a)) * H); c.stroke();
      }
      const ball = c.createRadialGradient(bx - 7, by - 7, 2, bx, by, 22);
      ball.addColorStop(0, '#fff'); ball.addColorStop(1, '#8a8fb0');
      c.fillStyle = ball; c.beginPath(); c.arc(bx, by, 22, 0, Math.PI * 2); c.fill();
      // The crowd bobs on the beat.
      c.fillStyle = 'rgba(0,0,0,0.55)';
      for (let i = 0; i < 14; i++) {
        const cx = (i + 0.5) * (W / 14), cy = H - 4 + (i % 2 ? 6 : 0) - Math.abs(Math.sin((beatPh + i * 0.13) * Math.PI)) * 8;
        c.beginPath(); c.arc(cx, cy - 46, 13, 0, Math.PI * 2); c.fill(); c.fillRect(cx - 17, cy - 34, 34, 40);
      }
      // The dancer.
      const dx = wide ? W * 0.3 : W / 2, dy = wide ? H * 0.78 : H * 0.42;
      const ds = wide ? Math.min(1.3, H / 520) : Math.min(0.85, H / 900);
      c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(dx, dy + 4, 70 * ds, 16 * ds, 0, 0, Math.PI * 2); c.fill();
      drawDancer(c, dx, dy - bounce * ds, ds, pose, look, fever ? `hsl(${hue},100%,60%)` : LANE_COL[pops.length ? 3 : 1]);

      // Lanes and falling arrows.
      const lw = Math.min(wide ? 300 : W - 24, 380), lx0 = wide ? W * 0.62 : (W - lw) / 2;
      const top = wide ? 30 : H * 0.48, hitY = H - 128;
      const laneW = lw / 4, speed = (hitY - top) / (diff === 'easy' ? 2 : diff === 'hard' ? 1.3 : 1.6);
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(lx0, top, lw, hitY - top + 30);
      for (let l = 0; l < 4; l++) {
        const x = lx0 + l * laneW + laneW / 2;
        flash[l] = Math.max(0, flash[l] - dt * 5);
        c.globalAlpha = 0.35 + flash[l] * 0.65; c.strokeStyle = LANE_COL[l]; c.lineWidth = 3;
        c.beginPath(); c.arc(x, hitY, laneW * 0.34, 0, Math.PI * 2); c.stroke();
        c.fillStyle = LANE_COL[l]; c.font = `900 ${laneW * 0.36}px Manrope, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(ARROWS[l], x, hitY + 1);
        c.globalAlpha = 1;
      }
      for (const n of notes) {
        if (n.hit || n.missed) continue;
        const y = hitY - (n.t - now) * speed;
        if (y < top - 30 || y > hitY + 40) continue;
        const x = lx0 + n.lane * laneW + laneW / 2;
        c.fillStyle = LANE_COL[n.lane]; c.shadowColor = LANE_COL[n.lane]; c.shadowBlur = 16;
        c.beginPath(); rrect(c, x - laneW * 0.32, y - laneW * 0.32, laneW * 0.64, laneW * 0.64, 12); c.fill(); c.shadowBlur = 0;
        c.fillStyle = '#111'; c.font = `900 ${laneW * 0.4}px Manrope, sans-serif`; c.fillText(ARROWS[n.lane], x, y + 1);
      }
      // Judgements and combo.
      for (const p of pops) p.t += dt;
      const pop = pops[pops.length - 1];
      if (pop && pop.t < 0.6) {
        c.globalAlpha = 1 - pop.t / 0.6; c.fillStyle = pop.col;
        c.font = `900 ${28 + (1 - pop.t / 0.6) * 10}px Manrope, sans-serif`; c.textAlign = 'center';
        c.fillText(pop.text, lx0 + lw / 2, top + (hitY - top) * 0.35 - pop.t * 30); c.globalAlpha = 1;
      }
      c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '900 20px Manrope, sans-serif';
      c.fillText(`${st.score.toLocaleString()}`, 14, 30);
      if (st.combo > 2) { c.fillStyle = fever ? `hsl(${hue},100%,65%)` : '#ffd24a'; c.font = '900 16px Manrope, sans-serif'; c.fillText(`${st.combo} combo${fever ? ' · FEVER 🔥' : ''}`, 14, 54); }
      // Progress bar.
      c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(0, H - 4, W, 4);
      c.fillStyle = '#ffd24a'; c.fillRect(0, H - 4, W * Math.max(0, Math.min(1, now / end)), 4);

      if (now > end + 0.6 && !finished) {
        finished = true;
        const total = diff === 'free' ? 0 : notes.length;
        const acc = total ? (st.perfect * 300 + st.great * 200 + st.good * 100) / (total * 300) : 1;
        const grade = diff === 'free' ? '★' : acc >= 0.95 ? 'S' : acc >= 0.85 ? 'A' : acc >= 0.7 ? 'B' : acc >= 0.5 ? 'C' : 'D';
        const key = `squad-dance-${track.id}-${diff}`;
        const best = Math.max(st.score, Number(localStorage.getItem(key) || 0));
        try { localStorage.setItem(key, String(best)); } catch { /* not saved */ }
        setRes({ score: st.score, combo: st.maxCombo, acc: Math.round(acc * 100), grade, best, perfect: st.perfect, miss: st.miss });
        sfx.win();
        setPhase('done');
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const keyMap: Record<string, Lane> = { ArrowLeft: 0, KeyA: 0, KeyD: 3, ArrowDown: 1, KeyS: 1, ArrowUp: 2, KeyW: 2, ArrowRight: 3, KeyF: 0, KeyJ: 1, KeyK: 2, KeyL: 3 };
    const down = (e: KeyboardEvent) => { const l = keyMap[e.code]; if (l === undefined || e.repeat) return; e.preventDefault(); e.stopPropagation(); press.current(l); };
    window.addEventListener('keydown', down, true);
    return () => {
      window.clearInterval(sched); cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener('keydown', down, true);
      music.gain.setTargetAtTime(0, ac.currentTime, 0.03);
      window.setTimeout(() => music.disconnect(), 300);
    };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const diffs: [Diff, string, string][] = [['easy', 'Жеңіл', 'Легко'], ['normal', 'Орташа', 'Средне'], ['hard', 'Қиын', 'Сложно'], ['free', 'Фристайл', 'Фристайл']];
  return (
    <div className="gm-root" role="dialog" aria-label="SQUAD Disco">
      <div className="gm-bar">
        <h2>🪩 SQUAD Disco</h2>
        <button className="gm-x" onClick={onClose} aria-label={L('Жабу', 'Закрыть')}>×</button>
      </div>
      <div className="gm-stage" style={{ background: 'radial-gradient(circle at 50% 20%, #2a1450, #0b0820 70%)' }}>
        <canvas ref={canvas} />
        {phase === 'menu' && (
          <div className="gm-center">
            <div className="gm-card">
              <h3>🪩 SQUAD Disco</h3>
              <p>{L('Музыкаға билеп көр! Әр көрсеткі — би қимылы: ← солға адым, → оңға, ↑ қол жоғары секіру, ↓ төмен отыру. Сызыққа жеткенде дәл басу керек. 40 қатарынан — FEVER!',
                'Танцуй под музыку! Каждая стрелка — движение: ← шаг влево, → вправо, ↑ прыжок с руками вверх, ↓ присесть. Жми точно, когда стрелка дошла до линии. 40 подряд — FEVER!')}</p>
              <div className="gm-row" style={{ marginBottom: 10 }}>
                {TRACKS.map((t) => <button key={t.id} className="gm-btn gm-btn--ghost" aria-pressed={track.id === t.id} onClick={() => setTrack(t)}>🎵 {t[lang]} · {t.bpm}</button>)}
              </div>
              <div className="gm-row" style={{ marginBottom: 14 }}>
                {diffs.map(([d, kk, ru]) => <button key={d} className="gm-btn gm-btn--ghost" aria-pressed={diff === d} onClick={() => setDiff(d)}>{L(kk, ru)}</button>)}
              </div>
              <button className="gm-btn" onClick={() => setPhase('play')}>{L('Билеу!', 'Танцевать!')} 💃</button>
              <p className="gm-tip">{L('Компьютерде: көрсеткілер немесе F J K L. Дыбысты қос.', 'На компьютере: стрелки или F J K L. Включи звук.')}</p>
            </div>
          </div>
        )}
        {phase === 'done' && (
          <div className="gm-center">
            <div className="gm-card">
              <h3>{res.grade === 'S' ? L('Керемет би! 🔥', 'Невероятный танец! 🔥') : L('Би аяқталды', 'Танец окончен')}</h3>
              <div className="gm-big">{res.grade}</div>
              <p>⭐ {res.score.toLocaleString()} · {L('ең ұзын комбо', 'лучшее комбо')}: {res.combo}{diff !== 'free' ? ` · ${L('дәлдік', 'точность')}: ${res.acc}% · PERFECT ${res.perfect} · MISS ${res.miss}` : ''}</p>
              <p className="gm-tip">{L('Рекорд', 'Рекорд')}: {res.best.toLocaleString()}</p>
              <div className="gm-row">
                <button className="gm-btn" onClick={() => setPhase('play')}>{L('Тағы билеу', 'Ещё раз')}</button>
                <button className="gm-btn gm-btn--ghost" onClick={() => setPhase('menu')}>{L('Басқа ән', 'Другой трек')}</button>
              </div>
            </div>
          </div>
        )}
        {phase === 'play' && (
          <div className="gm-pad">
            {[0, 1, 2, 3].map((l) => (
              <button key={l} data-on={held === l} style={{ color: LANE_COL[l], borderColor: LANE_COL[l] }}
                onPointerDown={(e) => { e.preventDefault(); setHeld(l); press.current(l as Lane); }}
                onPointerUp={() => setHeld(-1)} onPointerLeave={() => setHeld(-1)} aria-label={ARROWS[l]}>{ARROWS[l]}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
