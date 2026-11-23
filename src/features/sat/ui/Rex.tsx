import React from 'react';
import type { RexMood } from '../data/margins';

/*
 * Rex, the notebook's margin doodle: the same cap-and-bomber dinosaur as in the promo film,
 * redrawn as a small head-and-shoulders SVG. He jokes about questions, never about the student.
 */

const INK = '#17191f';
const SKIN = '#4fd984';
const SHADE = '#239a62';

const JAW: Record<RexMood, number> = { calm: 4, proud: 20, shock: 30, focus: 2, sleep: 9 };

export function Rex({ mood = 'calm', size = 120, className }: { mood?: RexMood; size?: number; className?: string }) {
  const open = JAW[mood];
  const sleepy = mood === 'sleep';
  const pupil = mood === 'shock' ? 7 : 12;
  return (
    <svg
      className={`st-rex${className ? ` ${className}` : ''}`}
      data-mood={mood}
      width={size}
      height={size}
      viewBox="-250 -330 560 560"
      aria-hidden="true"
      focusable="false"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M-190 30C-236 130-262 190-262 226H104C100 190 60 150 10 130L-60 60Z" fill={SKIN} stroke={INK} strokeWidth="14" />
      <path d="M-262 226C-250 178-226 150-200 140C-130 188-30 192 30 162C70 180 100 200 104 226Z" fill="#2447b5" stroke={INK} strokeWidth="12" />
      <path d="M-210 136C-140 190-40 194 40 160C48 176 48 190 40 200C-58 232-166 218-228 168Z" fill="#ffd23f" stroke={INK} strokeWidth="11" />

      <path d="M-120 60L-40 46L120 42L246 26L232 96L100 112L-40 108Z" fill="#5c0a22" stroke={INK} strokeWidth="12" />
      <g className="st-rex-jaw" transform={`rotate(${open} -100 48)`}>
        <path d="M-70 92C0 50 120 58 196 78C150 106 0 122-70 92Z" fill="#ff5d86" />
        <path d="M222 66L206 30L198 70ZM170 72L154 40L146 74ZM116 76L100 48L92 78Z" fill="#fffbea" stroke={INK} strokeWidth="6" />
        <path d="M-146 38C-118 60-80 70-30 72C70 74 160 70 232 58C262 76 260 112 226 132C150 160 30 170-70 154C-146 142-178 84-146 38Z" fill={SKIN} stroke={INK} strokeWidth="13" />
        <path d="M-120 112C-20 144 130 136 244 100C246 116 240 126 226 132C150 160 30 170-70 154C-92 150-108 134-120 112Z" fill={SHADE} />
      </g>

      <path d="M262 24L250 84L222 28ZM208 34L196 72L180 38ZM164 38L150 78L136 40ZM118 42L106 70L94 44ZM72 46L60 76L48 46Z" fill="#fffbea" stroke={INK} strokeWidth="6" />
      <path d="M-186 70C-222-10-214-120-160-182C-110-240-10-244 52-200C78-182 92-158 108-150C140-160 184-154 218-134C270-106 292-48 276 8C270 30 250 40 226 38L150 44C92 50 30 54-40 52C-82 50-104 62-126 86C-150 100-176 96-186 70Z" fill={SKIN} stroke={INK} strokeWidth="14" />
      <path d="M-186 12C-120 52-20 30 40 24C130 14 210 22 262-6C260 16 244 30 226 31L150 37C92 43 30 47-40 45C-90 43-108 60-130 80C-152 92-172 88-180 66Z" fill={SHADE} />
      <g fill={INK}>
        <ellipse cx="232" cy="-86" rx="20" ry="12" transform="rotate(28 232 -86)" />
        <ellipse cx="186" cy="-110" rx="11" ry="7" />
      </g>

      {sleepy ? (
        <path d="M-84-104Q-28-70 30-104M50-114Q84-92 120-118" fill="none" stroke={INK} strokeWidth="13" />
      ) : (
        <g>
          <ellipse cx="84" cy="-118" rx="40" ry="50" fill="#fff" stroke={INK} strokeWidth="10" />
          <ellipse cx="-28" cy="-108" rx="58" ry="62" fill="#fff" stroke={INK} strokeWidth="10" />
          <circle cx="94" cy="-110" r={pupil * 1.4} fill={INK} />
          <circle cx="-12" cy="-100" r={pupil * 1.9} fill={INK} />
          <circle cx="-18" cy="-108" r="7" fill="#fff" />
          {mood === 'focus' && (
            <path d="M-104-174L-30-176L46-138M62-140L104-172L142-170" fill="none" stroke="#0f5c3b" strokeWidth="24" />
          )}
          {mood === 'proud' && <path d="M-96-52Q-60-36-22-40" fill="none" stroke="#f39ab7" strokeWidth="22" />}
        </g>
      )}

      <g transform="translate(-92 -226) rotate(-14)">
        <path d="M-96-6H96L92 40C28 58-36 58-92 40Z" fill="#1b2440" stroke={INK} strokeWidth="12" />
        <path d="M-180-34L-4-98L180-38L6 28Z" fill="#26325a" stroke={INK} strokeWidth="12" />
        <path d="M0-36L132-30Q146 14 140 54" fill="none" stroke="#ffd23f" strokeWidth="9" />
        <circle cx="140" cy="68" r="19" fill="#ffd23f" stroke={INK} strokeWidth="8" />
      </g>
    </svg>
  );
}

/** A handwritten note in the margin, with Rex beside it. */
export function MarginNote({ text, mood, size = 88 }: { text: string; mood?: RexMood; size?: number }) {
  return (
    <div className="st-margin">
      <Rex mood={mood} size={size} />
      <p className="st-hand" lang="en">{text}</p>
    </div>
  );
}
