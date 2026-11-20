import React, { useEffect, useRef, useState } from 'react';
import { useShellLanguage } from '../../components/shell/navigation';
import { MEME_EVENT, adultMemesOk, setMemesEnabled } from './memeBus';
import type { MemeImage } from './types';
import './memes.css';

let images: Promise<MemeImage[]> | null = null;
const loadImages = () => (images ||= import('./memeImages').then((m) => m.MEME_IMAGES));

/** Short synthesised sounds (no audio files): a cartoon "bonk" for a mistake, a sparkle for a win. */
function playSound(kind: 'wrong' | 'right') {
  try {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    const ac: AudioContext = new AC();
    const t = ac.currentTime;
    const out = ac.createGain(); out.gain.value = 0.35; out.connect(ac.destination);
    if (kind === 'wrong') {
      // A deep boom that slides down, plus a short thud of noise.
      const o = ac.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.5);
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.75);
      const len = Math.floor(ac.sampleRate * 0.12);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const n = ac.createBufferSource(); n.buffer = buf;
      const ng = ac.createGain(); ng.gain.value = 0.5; n.connect(ng); ng.connect(out); n.start(t);
    } else {
      // A quick rising sparkle.
      [660, 880, 1320].forEach((f, i) => {
        const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
        const g = ac.createGain(); const s = t + i * 0.08;
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.6, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.35);
        o.connect(g); g.connect(out); o.start(s); o.stop(s + 0.4);
      });
    }
    window.setTimeout(() => ac.close().catch(() => {}), 1200);
  } catch { /* no sound on this device */ }
}

/** Mounted once in the app: shows a meme with a sound when memeReaction() fires. */
export function MemePopup() {
  const [lang] = useShellLanguage();
  const [meme, setMeme] = useState<MemeImage | null>(null);
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(0);
  const lastId = useRef('');

  useEffect(() => {
    const on = async (e: Event) => {
      const kind = (e as CustomEvent<'wrong' | 'right'>).detail;
      const all = await loadImages();
      const pool = all.filter((m) => (m.mood === kind || m.mood === 'any') && (!m.adult || adultMemesOk()) && m.id !== lastId.current);
      if (!pool.length) return;
      const m = pool[Math.floor(Math.random() * pool.length)];
      lastId.current = m.id;
      window.clearTimeout(timer.current);
      setLeaving(false); setMeme(m); playSound(kind);
      timer.current = window.setTimeout(() => setLeaving(true), 3200);
    };
    window.addEventListener(MEME_EVENT, on);
    return () => { window.removeEventListener(MEME_EVENT, on); window.clearTimeout(timer.current); };
  }, []);

  if (!meme) return null;
  const close = () => setLeaving(true);
  return (
    <div className={`sq-meme${leaving ? ' is-leaving' : ''}`} role="status" aria-live="polite"
      onAnimationEnd={(e) => { if (leaving && e.animationName === 'sq-meme-out') { setMeme(null); setLeaving(false); } }}>
      <button type="button" className="sq-meme__close" onClick={close} aria-label={lang === 'ru' ? 'Закрыть' : 'Жабу'}>×</button>
      <img src={meme.src} width={meme.w} height={meme.h} alt={meme.alt} onClick={close} />
      <button type="button" className="sq-meme__off" onClick={() => { setMemesEnabled(false); close(); }}>
        {lang === 'ru' ? 'Выключить мемы' : 'Мемдерді өшіру'}
      </button>
    </div>
  );
}
