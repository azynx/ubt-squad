import React from 'react';
import { BrandGlyph } from '../../components/shell/BrandMark';
import { ANIME_AVATARS } from '../avatars/animeAvatars';

/** Steppe at dusk with a hero in front: the anime half of the sign-in screen. */
export function AuthArt({ registering }: { registering: boolean }) {
  const hero = ANIME_AVATARS[registering ? 2 : 0];
  return (
    <aside className="ax-art" aria-hidden="true">
      <svg className="ax-sky" viewBox="0 0 800 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="ax-dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#120a2e" />
            <stop offset="0.45" stopColor="#3f1c86" />
            <stop offset="0.72" stopColor="#ff5fa2" />
            <stop offset="0.9" stopColor="#ffc46b" />
          </linearGradient>
        </defs>
        <rect width="800" height="900" fill="url(#ax-dusk)" />
        <circle cx="560" cy="430" r="170" fill="#ffe9a8" opacity="0.92" />
        <g fill="#fff">
          {[[80, 90, 3], [190, 170, 2], [300, 60, 2.5], [430, 140, 2], [620, 80, 3], [720, 190, 2], [130, 280, 2], [700, 300, 2.5], [360, 240, 1.8]].map(([x, y, r], i) => (
            <circle key={i} className="ax-star" style={{ animationDelay: `${i * 0.4}s` }} cx={x} cy={y} r={r} />
          ))}
        </g>
        <path d="M0 640 L140 500 L230 580 L340 450 L470 590 L590 490 L800 650 V900 H0Z" fill="#5a2a9c" opacity="0.75" />
        <path d="M0 700 L180 590 L320 680 L500 570 L660 690 L800 620 V900 H0Z" fill="#33166e" />
        <path d="M0 780 C200 720 420 800 800 730 V900 H0Z" fill="#180c3a" />
        <g fill="#0e0824">
          <path d="M90 770 C94 736 150 736 154 770 Z M150 770 C152 748 190 748 192 770Z" />
          <path d="M116 742 l6 -12 l6 12Z" />
        </g>
      </svg>
      <div className="ax-lines" />
      <img className="ax-hero" key={hero.id} src={hero.cutout} alt="" />
      <div className="ax-brand">
        <BrandGlyph size={28} />
        <span>
          ҰБТ <b>SQUAD</b>
        </span>
      </div>
      <div className="ax-tag">
        <b>{hero.name}</b>
        <span>{hero.hero}</span>
      </div>
    </aside>
  );
}
