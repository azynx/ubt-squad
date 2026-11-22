import React from 'react';

/*
 * Rex as the Lab's hero: cap, bomber, a cape and a grapple rope. An original character, drawn
 * inside an SVG scene. Swinging, the origin is his grip on the rope; flying, it is his middle.
 */

const INK = '#17191f';
const SKIN = '#4fd984';

function Head() {
  return (
    <g transform="scale(0.135)">
      <path d="M-120 60L-40 46L120 42L246 26L232 96L100 112L-40 108Z" fill="#5c0a22" stroke={INK} strokeWidth="14" />
      <path d="M-146 38C-118 60-80 70-30 72C70 74 160 70 232 58C262 76 260 112 226 132C150 160 30 170-70 154C-146 142-178 84-146 38Z" fill={SKIN} stroke={INK} strokeWidth="16" transform="rotate(12 -100 48)" />
      <path d="M262 24L250 78L222 28ZM208 34L196 68L180 38ZM164 38L150 74L136 40Z" fill="#fffbea" />
      <path d="M-186 70C-222-10-214-120-160-182C-110-240-10-244 52-200C78-182 92-158 108-150C140-160 184-154 218-134C270-106 292-48 276 8C270 30 250 40 226 38L150 44C92 50 30 54-40 52C-82 50-104 62-126 86C-150 100-176 96-186 70Z" fill={SKIN} stroke={INK} strokeWidth="16" />
      <ellipse cx="84" cy="-118" rx="40" ry="50" fill="#fff" stroke={INK} strokeWidth="12" />
      <ellipse cx="-28" cy="-108" rx="58" ry="62" fill="#fff" stroke={INK} strokeWidth="12" />
      <circle cx="98" cy="-108" r="20" fill={INK} />
      <circle cx="-6" cy="-98" r="27" fill={INK} />
      <ellipse cx="232" cy="-86" rx="20" ry="12" fill={INK} />
      <g transform="translate(-92 -226) rotate(-14)">
        <path d="M-96-6H96L92 40C28 58-36 58-92 40Z" fill="#1b2440" stroke={INK} strokeWidth="14" />
        <path d="M-180-34L-4-98L180-38L6 28Z" fill="#26325a" stroke={INK} strokeWidth="14" />
        <path d="M0-36L132-30Q146 14 140 60" fill="none" stroke="#ffd23f" strokeWidth="14" />
      </g>
    </g>
  );
}

export function RexHero({ pose, lean = 0, scale = 1 }: { pose: 'swing' | 'fly'; lean?: number; scale?: number }) {
  const swinging = pose === 'swing';
  // The cape trails against the motion.
  const trail = Math.max(-1, Math.min(1, lean)) * 22;
  return (
    <g className="lab-hero" transform={`scale(${scale})`} aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
      <g transform={swinging ? 'translate(0 84)' : 'rotate(62)'}>
        <path className="lab-cape" d={`M-12-26C${-40 - trail} -8 ${-56 - trail} 28 ${-74 - trail} 58Q${-46 - trail} 48 -8 20Z`} fill="#f39ab7" stroke={INK} strokeWidth="3" />
        <path d="M-16 22C-30 40-38 44-58 44" fill="none" stroke={INK} strokeWidth="15" />
        <path d="M-16 22C-30 40-38 44-58 44" fill="none" stroke={SKIN} strokeWidth="9" />
        <path d="M-6 30L10 54L30 52M-14 30L-8 60L10 66" fill="none" stroke={INK} strokeWidth="17" />
        <path d="M-6 30L10 54L30 52M-14 30L-8 60L10 66" fill="none" stroke={SKIN} strokeWidth="11" />
        <ellipse cy="8" rx="24" ry="34" fill="#2447b5" stroke={INK} strokeWidth="3" />
        <path d="M6-14C20 4 18 24 6 38C14 14 10 0 0-14Z" fill="#fff0c9" />
        <path d="M-20-16Q0-4 20-16L18-26Q0-18-18-26Z" fill="#ffd23f" stroke={INK} strokeWidth="3" />
        <g transform={`translate(4 -42) rotate(${swinging ? -4 : -24})`}><Head /></g>
        <path d={swinging ? 'M-14-16L-24-54L0-84M14-16L26-50L2-84' : 'M-14-16L-26-60L-6-92'} fill="none" stroke={INK} strokeWidth="13" />
        <path d={swinging ? 'M-14-16L-24-54L0-84M14-16L26-50L2-84' : 'M-14-16L-26-60L-6-92'} fill="none" stroke={SKIN} strokeWidth="7" />
        <circle cx={swinging ? 1 : -6} cy={swinging ? -84 : -92} r="7" fill={SKIN} stroke={INK} strokeWidth="3" />
      </g>
    </g>
  );
}
