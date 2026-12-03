// 3D Flying Santa Claus Flyby ("HO-HO-HO! MERRY CHRISTMAS!")
// Smart 12-hour cooldown so it feels magical on entry without ever getting repetitive/annoying!
// Also summonable anytime via `window.dispatchEvent(new Event('ubt-summon-santa'))`.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import './santa.css';

const COOLDOWN_KEY = 'ubt_santa_last_ts_v1';
const COOLDOWN_MS = 12 * 60 * 60 * 1000; // Max once every 12 hours automatically!
export const SUMMON_SANTA_EVENT = 'ubt-summon-santa';

/** Sparkling classic sleigh-bells chime played right as Santa flies in. */
function playSleighBells() {
  if (typeof window === 'undefined') return;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = new Ctx();
    const now = ctx.currentTime;
    // Iconic Jingle Bells opening motif: E5 E5 E5 — E5 E5 E5 — E5 G5 C5 D5 E5
    const notes: Array<[number, number, number]> = [
      [659.25, 0.0, 0.14],
      [659.25, 0.17, 0.14],
      [659.25, 0.34, 0.28],
      [659.25, 0.68, 0.14],
      [659.25, 0.85, 0.14],
      [659.25, 1.02, 0.28],
      [659.25, 1.36, 0.14],
      [783.99, 1.52, 0.14],
      [523.25, 1.68, 0.2],
      [587.33, 1.9, 0.12],
      [659.25, 2.04, 0.38],
    ];
    for (const [freq, offset, dur] of notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + offset);
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.05, now + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.03);
    }
    window.setTimeout(() => void ctx.close().catch(() => {}), 3000);
  } catch {}
}

export const FlyingSanta3D: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [flyKey, setFlyKey] = useState(0);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const launchSanta = useCallback((recordCooldown: boolean) => {
    if (recordCooldown) {
      try {
        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      } catch {}
    }

    setFlyKey((k) => k + 1);
    setVisible(true);
    playSleighBells();

    // Play iconic viral "HO-HO-HO! Merry Christmas — UBT SQUAD!" Santa voice MP3
    try {
      audioRef.current?.pause();
      const a = new Audio('/audio/santa-ubt-squad.mp3');
      a.volume = 0.95;
      a.onerror = () => {
        a.onerror = null;
        a.src = '/api/st-curator/santa-voice';
        void a.play().catch(() => {});
      };
      audioRef.current = a;
      void a.play().catch(() => {});
    } catch {}

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setVisible(false);
    }, 7000);
  }, []);

  useEffect(() => {
    // Manual summon button (always works on click!)
    const onManual = () => launchSanta(false);
    window.addEventListener(SUMMON_SANTA_EVENT, onManual);

    // Automatic festive greeting on platform entry (strict 12-hour cooldown so it never gets annoying!)
    let shouldAuto = false;
    try {
      const last = Number(localStorage.getItem(COOLDOWN_KEY) || '0');
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      shouldAuto = !reduced && Date.now() - last >= COOLDOWN_MS;
    } catch {
      shouldAuto = false;
    }

    let cleaned = false;
    const onFirstGesture = () => {
      if (cleaned) return;
      cleaned = true;
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      launchSanta(true);
    };

    if (shouldAuto) {
      // Trigger smoothly on first user interaction so browser allows Santa's "HO-HO-HO!" audio!
      window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
      window.addEventListener('keydown', onFirstGesture, { once: true });
    }

    return () => {
      cleaned = true;
      window.removeEventListener(SUMMON_SANTA_EVENT, onManual);
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      try { audioRef.current?.pause(); } catch {}
    };
  }, [launchSanta]);

  if (!visible) return null;

  return (
    <div className="santa-stage" aria-live="polite">
      <div key={flyKey} className="santa-flyer">
        <div className="santa-trail" aria-hidden="true" />
        {/* 3D-Shaded Santa Sleigh + Reindeer SVG */}
        <svg className="santa-sleigh-svg" viewBox="0 0 230 120" role="img" aria-label="3D Flying Santa Claus">
          <defs>
            <linearGradient id="sleighRed" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff4d5a" />
              <stop offset="55%" stopColor="#c9182b" />
              <stop offset="100%" stopColor="#7a0d19" />
            </linearGradient>
            <linearGradient id="sleighGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fff4be" />
              <stop offset="50%" stopColor="#f3c969" />
              <stop offset="100%" stopColor="#b07516" />
            </linearGradient>
            <radialGradient id="santaFace" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ffe5cc" />
              <stop offset="100%" stopColor="#eab082" />
            </radialGradient>
          </defs>

          {/* Sparkles behind sleigh */}
          <circle cx="14" cy="64" r="3" fill="#ffe074" opacity="0.85" />
          <circle cx="28" cy="44" r="2.2" fill="#ffffff" opacity="0.9" />
          <circle cx="8" cy="48" r="2" fill="#5ef2c6" opacity="0.8" />

          {/* Gift Sack */}
          <ellipse cx="48" cy="56" rx="18" ry="20" fill="#2d7a4d" stroke="#18472c" strokeWidth="2" />
          <rect x="40" y="34" width="14" height="10" rx="3" fill="#ffe074" />

          {/* Santa Torso & Fluffy Trim */}
          <ellipse cx="78" cy="60" rx="18" ry="20" fill="url(#sleighRed)" />
          <rect x="64" y="64" width="28" height="6" rx="3" fill="#1b1817" />
          <rect x="75" y="63" width="8" height="8" rx="2" fill="url(#sleighGold)" />

          {/* Santa Head, Fluffy Beard & Hat */}
          <circle cx="80" cy="38" r="12" fill="url(#santaFace)" />
          <path d="M 68 41 C 69 56, 91 56, 92 41 C 86 45, 74 45, 68 41 Z" fill="#ffffff" />
          <circle cx="76" cy="36" r="1.6" fill="#181614" />
          <circle cx="84" cy="36" r="1.6" fill="#181614" />
          <circle cx="80" cy="40" r="2.2" fill="#ff7373" />
          <path d="M 68 33 C 71 16, 92 14, 98 27 Z" fill="url(#sleighRed)" />
          <rect x="67" y="30" width="26" height="6" rx="3" fill="#ffffff" />
          <circle cx="99" cy="27" r="4" fill="#ffffff" />

          {/* Curved Luxury Red & Gold Sleigh */}
          <path d="M 28 60 C 32 88, 62 92, 108 86 C 118 84, 122 68, 114 64 C 102 64, 96 74, 82 74 L 44 74 C 36 74, 34 62, 28 60 Z" fill="url(#sleighRed)" stroke="url(#sleighGold)" strokeWidth="2.5" />
          {/* Golden Sleigh Runners */}
          <path d="M 24 98 L 116 98 C 128 98, 134 90, 128 83" fill="none" stroke="url(#sleighGold)" strokeWidth="4" strokeLinecap="round" />
          <line x1="46" y1="86" x2="46" y2="98" stroke="url(#sleighGold)" strokeWidth="3" />
          <line x1="94" y1="86" x2="94" y2="98" stroke="url(#sleighGold)" strokeWidth="3" />

          {/* Golden Reins */}
          <path d="M 106 66 Q 134 74 162 56" fill="none" stroke="url(#sleighGold)" strokeWidth="2" strokeDasharray="3 2" />

          {/* Flying Rudolph Reindeer */}
          <g transform="translate(154, 34)">
            <ellipse cx="22" cy="30" rx="18" ry="10" fill="#8b5a2b" />
            <circle cx="38" cy="18" r="9" fill="#9c6632" />
            {/* Glowing Red Rudolph Nose */}
            <circle cx="48" cy="18" r="3.4" fill="#ff3b4e" />
            {/* Golden Antlers */}
            <path d="M 35 10 L 30 0 M 35 10 L 38 1 M 41 11 L 46 2" fill="none" stroke="#f3c969" strokeWidth="2.2" strokeLinecap="round" />
            {/* Running Legs */}
            <path d="M 10 36 L 2 48 M 18 37 L 14 50 M 30 37 L 40 48 M 36 35 L 48 44" fill="none" stroke="#6d431d" strokeWidth="3" strokeLinecap="round" />
          </g>
        </svg>

        <div className="santa-bubble">
          <div>
            🎅 HO-HO-HO! MERRY CHRISTMAS — UBT SQUAD! 🎄
            <small>Жаңа жыл & 140 балл құтты болсын, родной!</small>
          </div>
          <button
            type="button"
            className="santa-close"
            onClick={() => {
              setVisible(false);
              try { audioRef.current?.pause(); } catch {}
            }}
            aria-label="Закрыть"
          >
            <X size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};
