import React from 'react';
import { BrandGlyph } from '../../components/shell/BrandMark';
import { ANIME_AVATARS } from '../avatars/animeAvatars';

/** Where each avatar card floats: left and top in %, size in % of the art's width, tilt. */
const SPOTS: { x: number; y: number; s: number; r: number }[] = [
  { x: 30, y: 28, s: 42, r: -4 },
  { x: 6, y: 12, s: 26, r: -10 },
  { x: 70, y: 10, s: 24, r: 9 },
  { x: 4, y: 58, s: 28, r: 7 },
  { x: 70, y: 52, s: 27, r: -8 },
  { x: 36, y: 74, s: 22, r: 5 },
  { x: 80, y: 82, s: 17, r: 12 },
];

/** Night sky with the avatars a student can pick: the picture half of the sign-in screen. */
export function AuthArt({ registering }: { registering: boolean }) {
  const order = registering ? [...ANIME_AVATARS.slice(2), ...ANIME_AVATARS.slice(0, 2)] : ANIME_AVATARS;
  return (
    <aside className="ax-art" aria-hidden="true">
      <svg className="ax-sky" viewBox="0 0 800 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="ax-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#07060f" />
            <stop offset="0.55" stopColor="#140d2e" />
            <stop offset="1" stopColor="#2a1450" />
          </linearGradient>
          <radialGradient id="ax-glow" cx="50%" cy="45%" r="50%">
            <stop offset="0" stopColor="#6d4bff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#6d4bff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="900" fill="url(#ax-night)" />
        <circle cx="400" cy="420" r="380" fill="url(#ax-glow)" />
        <g fill="#fff">
          {[[80, 90, 3], [190, 170, 2], [300, 60, 2.5], [430, 140, 2], [620, 80, 3], [720, 190, 2], [130, 280, 2], [700, 300, 2.5], [360, 240, 1.8], [520, 780, 2], [90, 820, 2.5]].map(([x, y, r], i) => (
            <circle key={i} className="ax-star" style={{ animationDelay: `${i * 0.4}s` }} cx={x} cy={y} r={r} />
          ))}
        </g>
      </svg>
      <div className="ax-lines" />
      <div className="ax-gallery">
        {order.map((a, i) => {
          const spot = SPOTS[i % SPOTS.length];
          return (
            <span key={a.id} className={`ax-pic${i === 0 ? ' ax-pic--main' : ''}`}
              style={{ '--x': `${spot.x}%`, '--y': `${spot.y}%`, '--s': `${spot.s}%`, '--r': `${spot.r}deg`, '--d': `${i * 80}ms` } as React.CSSProperties}>
              <img src={a.src} alt="" />
            </span>
          );
        })}
      </div>
      <div className="ax-brand">
        <BrandGlyph size={28} />
        <span>
          ҰБТ <b>SQUAD</b>
        </span>
      </div>
    </aside>
  );
}
