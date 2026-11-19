import React, { useEffect, useRef, useState } from 'react';

type Lang = 'kk' | 'ru';
const t = (lang: Lang, kk: string, ru: string) => (lang === 'ru' ? ru : kk);

/**
 * A playable grand piano: two octaves from C4, by mouse, touch or keyboard.
 * The sound is synthesised (no audio files): a few harmonics with a piano-like envelope.
 */

interface Key { midi: number; black: boolean; label: string; code: string }
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
// Tracker layout: lower octave on Z..M (black S D G H J), upper octave on Q..I (black 2 3 5 6 7).
const CODES = ['KeyZ', 'KeyS', 'KeyX', 'KeyD', 'KeyC', 'KeyV', 'KeyG', 'KeyB', 'KeyH', 'KeyN', 'KeyJ', 'KeyM',
  'KeyQ', 'Digit2', 'KeyW', 'Digit3', 'KeyE', 'KeyR', 'Digit5', 'KeyT', 'Digit6', 'KeyY', 'Digit7', 'KeyU', 'KeyI'];
const KEYS: Key[] = CODES.map((code, i) => ({ midi: 60 + i, black: NAMES[i % 12].includes('#'), label: code.replace('Key', '').replace('Digit', ''), code }));
const WHITES = KEYS.filter((k) => !k.black);

// Ode to Joy (Beethoven, public domain): [midi, beats].
const ODE: [number, number][] = [
  [64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1], [64, 1.5], [62, 0.5], [62, 2],
  [64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1], [62, 1.5], [60, 0.5], [60, 2],
];

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.35;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function strike(midi: number, when = 0) {
  const ac = audio();
  const f = 440 * Math.pow(2, (midi - 69) / 12);
  const t0 = ac.currentTime + when;
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(0.9, t0 + 0.006);
  env.gain.exponentialRampToValueAtTime(0.32, t0 + 0.25);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.2);
  const tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.setValueAtTime(Math.min(9000, f * 9), t0); tone.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2), t0 + 1.2);
  env.connect(tone); tone.connect(master!);
  for (const [mult, gain, type] of [[1, 0.6, 'triangle'], [2, 0.22, 'sine'], [3, 0.09, 'sine'], [4.01, 0.05, 'sine']] as [number, number, OscillatorType][]) {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = f * mult;
    const g = ac.createGain(); g.gain.value = gain;
    o.connect(g); g.connect(env); o.start(t0); o.stop(t0 + 2.3);
  }
}

export function PianoPanel({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const [down, setDown] = useState<Set<number>>(new Set());
  const [notes, setNotes] = useState<{ id: number; midi: number }[]>([]);
  const [demo, setDemo] = useState(false);
  const idRef = useRef(0);
  const timers = useRef<number[]>([]);

  const press = (midi: number, ms = 180) => {
    strike(midi);
    setDown((d) => new Set(d).add(midi));
    window.setTimeout(() => setDown((d) => { const n = new Set(d); n.delete(midi); return n; }), ms);
    const id = ++idRef.current;
    setNotes((n) => [...n.slice(-14), { id, midi }]);
    window.setTimeout(() => setNotes((n) => n.filter((x) => x.id !== id)), 1400);
  };

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === 'Escape') { onClose(); return; }
      const k = KEYS.find((x) => x.code === e.code);
      if (k) { e.preventDefault(); e.stopPropagation(); press(k.midi); }
    };
    window.addEventListener('keydown', kd, true);
    return () => window.removeEventListener('keydown', kd, true);
  }, []);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const playDemo = () => {
    timers.current.forEach((id) => window.clearTimeout(id)); timers.current = [];
    if (demo) { setDemo(false); return; }
    setDemo(true);
    let at = 0;
    const beat = 420;
    for (const [midi, beats] of ODE) {
      timers.current.push(window.setTimeout(() => press(midi, beats * beat * 0.8), at));
      at += beats * beat;
    }
    timers.current.push(window.setTimeout(() => setDemo(false), at));
  };

  const whiteIndex = (midi: number) => WHITES.findIndex((w) => w.midi === midi);
  return (
    <div className="sch-veil" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sch-panel sch-panel--wide sch-piano" role="dialog" aria-label={t(lang, 'Пианино', 'Пианино')}>
        <header><h2>🎹 {t(lang, 'Пианино', 'Пианино')}</h2><button className="sch-x" onClick={onClose} aria-label="×">×</button></header>
        <p className="sch-sub">{t(lang, 'Пернелерді бас немесе пернетақтада ойна: Z…M және Q…I. Ойнап отырғанда энергия баяу қалпына келеді.', 'Нажимай клавиши или играй на клавиатуре: Z…M и Q…I. Пока играешь, энергия понемногу восстанавливается.')}</p>
        <div className="sch-piano__notes" aria-hidden>
          {notes.map((n) => <span key={n.id} style={{ left: `${((whiteIndex(n.midi) >= 0 ? whiteIndex(n.midi) : whiteIndex(n.midi - 1) + 0.6) + 0.5) / WHITES.length * 100}%` }}>♪</span>)}
        </div>
        <div className="sch-piano__keys" style={{ ['--n' as any]: WHITES.length }}>
          {WHITES.map((k) => (
            <button key={k.midi} className={`wk${down.has(k.midi) ? ' is-down' : ''}`} onPointerDown={(e) => { e.preventDefault(); press(k.midi); }}>
              <i>{k.label}</i><b>{NAMES[k.midi % 12]}</b>
            </button>
          ))}
          {KEYS.filter((k) => k.black).map((k) => (
            <button key={k.midi} className={`bk${down.has(k.midi) ? ' is-down' : ''}`} style={{ left: `${(whiteIndex(k.midi - 1) + 1) / WHITES.length * 100}%` }}
              onPointerDown={(e) => { e.preventDefault(); press(k.midi); }}><i>{k.label}</i></button>
          ))}
        </div>
        <button className="sch-btn" onClick={playDemo}>{demo ? t(lang, '■ Тоқтату', '■ Стоп') : t(lang, '▶ Әуен: «Қуаныш одасы»', '▶ Мелодия: «Ода к радости»')}</button>
      </div>
    </div>
  );
}
