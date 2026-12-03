// Living 3D Human Character Stage for "Куратор Али" (СТ Куратор)!
// Built around Ali's expressive real character portrait (/curator_ali.jpg) with 3D perspective tilt,
// natural breathing motion, festive tilted Santa hat, live audio-reactive equalizer bars, and 7 mood reactions.
import React, { useState } from 'react';

export type MascotMood = 'idle' | 'listening' | 'thinking' | 'roast' | 'suspicious' | 'hyped' | 'paywall';

const MOOD_META: Record<MascotMood, { emoji: string; label: string; color: string; sticker: string }> = {
  idle: { emoji: '👑', label: 'Куратор Али дайын!', color: '#e8c274', sticker: '⚡' },
  listening: { emoji: '🎤', label: 'Али тыңдап отыр…', color: '#5ef2c6', sticker: '🎙️' },
  thinking: { emoji: '🧠', label: 'Тексеріп жатырмын…', color: '#7cd4ff', sticker: '💭' },
  roast: { emoji: '🔥', label: 'ПРОЖАРКА ОТ АЛИ!', color: '#ff5c5c', sticker: '😂🔥' },
  suspicious: { emoji: '🕵️‍♂️', label: 'ТОЧНО БЕЗ CHATGPT?!', color: '#ffb84d', sticker: '👀🔎' },
  hyped: { emoji: '🏆', label: '140 БАЛЛ ВАЙБ!', color: '#5ef2c6', sticker: '👑✨' },
  paywall: { emoji: '⏱️', label: 'УАҚЫТ БІТТІ!', color: '#e8c274', sticker: '⌚' },
};

export const StMascot3D: React.FC<{
  mood: MascotMood;
  speaking?: boolean;
  streak?: number;
}> = ({ mood, speaking = false, streak = 0 }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const meta = MOOD_META[mood];

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
    setTilt({ rx: -ny * 16, ry: nx * 18 });
  };

  const reset = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      className={`st-mascot-stage st-mascot--${mood}${speaking ? ' st-mascot--speaking' : ''}`}
      onPointerMove={onMove}
      onPointerLeave={reset}
      aria-label="Куратор Али — 3D СТ Куратор"
    >
      {/* Ambient Mood Aura */}
      <div className="st-mascot-aura" style={{ '--aura': meta.color } as React.CSSProperties} aria-hidden="true" />

      {/* Live Mood Status Pill */}
      <div className="st-mascot-pill" style={{ borderColor: meta.color }}>
        <span>{meta.emoji}</span>
        <strong>{meta.label}</strong>
        {streak >= 2 && <span className="st-streak-chip">🔥 {streak}</span>}
      </div>

      {/* 3D Living Human Portrait Rig */}
      <div
        className="st-ali-rig"
        style={{
          transform: `perspective(840px) rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg)`,
        }}
      >
        {/* Festive Tilted New Year Santa Hat on Ali's Portrait */}
        <svg className="st-ali-santa-hat" viewBox="0 0 80 64" aria-hidden="true">
          <path d="M 14 48 C 20 18, 46 8, 66 26 C 58 24, 52 29, 54 44 Z" fill="#e53945" stroke="#8f1822" strokeWidth="2.2" />
          <path d="M 22 44 C 28 24, 46 16, 61 25" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="3" strokeLinecap="round" />
          <rect x="8" y="42" width="52" height="14" rx="7" fill="#fffaf2" stroke="#e4d6c4" strokeWidth="1.5" />
          <circle cx="67" cy="27" r="8" fill="#fffaf2" stroke="#e4d6c4" strokeWidth="1.5" />
        </svg>

        <div className="st-ali-frame" style={{ '--rim': meta.color } as React.CSSProperties}>
          <img
            src="/curator_ali.jpg"
            alt="Куратор Али"
            className="st-ali-photo"
            draggable={false}
          />
          <div className="st-ali-sheen" aria-hidden="true" />
          <span className="st-ali-live-dot" title="Gemini Human Voice Live">
            <i /> {speaking ? 'ГОВОРИТ' : 'LIVE'}
          </span>
          <span className="st-ali-reaction-sticker" aria-hidden="true">
            {meta.sticker}
          </span>
        </div>

        {/* Live Voice Equalizer Bars (animates dynamically while Ali speaks!) */}
        <div className="st-voice-eq" data-active={speaking || undefined} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>

      <div className="st-ali-caption">
        <strong>Куратор Али 👑</strong>
        <small>Gemini Live Voice · КАЗ + РУС</small>
      </div>
    </div>
  );
};
