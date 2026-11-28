import React, { useState } from 'react';
import type { LegendCard } from './legendsData';
import './legends.css';

interface Props {
  card: LegendCard;
  lang: 'kk' | 'ru';
  size?: 'sm' | 'md';
  stars?: number;
  copies?: number;
  locked?: boolean;
  pinned?: boolean;
  onClick?: () => void;
}

export const LegendCardView: React.FC<Props> = ({
  card,
  lang,
  size = 'md',
  stars = 1,
  copies = 0,
  locked = false,
  pinned = false,
  onClick,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (locked) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setTilt({
      rx: ((50 - py) / 50) * 9,
      ry: ((px - 50) / 50) * 10,
      mx: px,
      my: py,
    });
  };

  const rarityLabel =
    card.rarity === 'galactic'
      ? 'GALACTIC'
      : card.rarity === 'mythic'
        ? 'MYTHIC'
        : card.rarity === 'epic'
          ? 'EPIC'
          : 'RARE';

  const bonusOvr = card.ovr + Math.max(0, stars - 1);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0, mx: 50, my: 50 })}
      className={`lg-card lg-card--${card.rarity} ${size === 'sm' ? 'lg-card--sm' : ''} ${
        locked ? 'lg-card--locked' : ''
      }`}
      style={{
        transform: `perspective(700px) rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg)`,
        ['--mx' as any]: `${tilt.mx}%`,
        ['--my' as any]: `${tilt.my}%`,
      }}
    >
      {!locked && <div className="lg-card-foil" />}

      <div className="lg-portrait-frame">
        {card.portrait.kind === 'atlas' ? (
          <div
            className="lg-portrait-atlas"
            aria-label={card.name[lang]}
            style={{
              backgroundImage: `url('/legends/atlas-${card.portrait.atlas}.webp')`,
              backgroundPosition: `${card.portrait.col * 50}% ${card.portrait.row * 50}%`,
            }}
          />
        ) : (
          <img
            src={card.portrait.src}
            alt={card.name[lang]}
            className="lg-portrait-img"
            loading="lazy"
          />
        )}

        <div className="lg-ovr-badge">
          <strong>{bonusOvr}</strong>
          <span>OVR</span>
        </div>

        <span className="lg-rarity-pill">{pinned ? '★ ' + rarityLabel : rarityLabel}</span>
      </div>

      <div className="relative z-[3] flex flex-col gap-1 mt-1.5">
        <div className="text-[12px] font-black text-white leading-tight truncate">{card.name[lang]}</div>
        <div className="text-[10px] text-amber-200/85 truncate">{card.era[lang]}</div>

        <div className="lg-stat-grid mt-0.5">
          <div>
            <span>INT</span>
            <b>{card.stats.int}</b>
          </div>
          <div>
            <span>WIS</span>
            <b>{card.stats.wis}</b>
          </div>
          <div>
            <span>LDR</span>
            <b>{card.stats.lead}</b>
          </div>
          <div>
            <span>MND</span>
            <b>{card.stats.mind}</b>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] font-bold text-amber-300 mt-0.5">
          <span>{'★'.repeat(Math.max(1, stars))}</span>
          <span className="text-slate-300">{locked ? '???' : `x${copies}`}</span>
        </div>
      </div>
    </div>
  );
};
