import React from 'react';
import type { WorldBiomeId } from './types';

export interface BiomeIconProps {
  biome: WorldBiomeId;
  accent: string;
}

export const BiomeArtwork: React.FC<BiomeIconProps> = ({ biome, accent }) => {
  switch (biome) {
    case 'jungle':
      return (
        <svg viewBox="0 0 420 120" className="py-biome-svg" preserveAspectRatio="xMidYMid slice">
          <path d="M0 95 Q80 65 160 92 T320 86 T420 98 L420 120 L0 120 Z" fill={accent} opacity="0.16" />
          <path d="M40 120 C45 75, 25 45, 55 20 C75 45, 65 80, 68 120 Z" fill={accent} opacity="0.28" />
          <path d="M345 120 C340 70, 315 35, 355 14 C382 40, 372 78, 375 120 Z" fill={accent} opacity="0.25" />
          <circle cx="290" cy="34" r="16" fill={accent} opacity="0.22" />
        </svg>
      );
    case 'crossroads':
      return (
        <svg viewBox="0 0 420 120" className="py-biome-svg" preserveAspectRatio="xMidYMid slice">
          <line x1="20" y1="60" x2="400" y2="60" stroke={accent} strokeWidth="2.5" strokeDasharray="8 6" opacity="0.35" />
          <path d="M200 18 L240 60 L200 102 L160 60 Z" fill={accent} opacity="0.18" stroke={accent} strokeWidth="2" />
          <circle cx="90" cy="36" r="10" fill={accent} opacity="0.24" />
          <circle cx="330" cy="84" r="12" fill={accent} opacity="0.24" />
        </svg>
      );
    case 'clockwork':
      return (
        <svg viewBox="0 0 420 120" className="py-biome-svg" preserveAspectRatio="xMidYMid slice">
          <circle cx="320" cy="58" r="36" fill="none" stroke={accent} strokeWidth="5" strokeDasharray="10 7" opacity="0.28" />
          <circle cx="372" cy="84" r="22" fill="none" stroke={accent} strokeWidth="4" strokeDasharray="7 5" opacity="0.22" />
          <circle cx="80" cy="95" r="26" fill="none" stroke={accent} strokeWidth="4" strokeDasharray="8 6" opacity="0.2" />
        </svg>
      );
    case 'vault':
      return (
        <svg viewBox="0 0 420 120" className="py-biome-svg" preserveAspectRatio="xMidYMid slice">
          <rect x="260" y="22" width="60" height="44" rx="8" fill={accent} opacity="0.15" stroke={accent} strokeWidth="2" />
          <rect x="330" y="40" width="58" height="44" rx="8" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2" />
          <line x1="260" y1="78" x2="388" y2="78" stroke={accent} strokeWidth="2" opacity="0.3" />
        </svg>
      );
    case 'citadel':
      return (
        <svg viewBox="0 0 420 120" className="py-biome-svg" preserveAspectRatio="xMidYMid slice">
          <path d="M265 110 L265 44 L285 28 L305 44 L305 110 Z" fill={accent} opacity="0.18" stroke={accent} strokeWidth="1.8" />
          <path d="M320 110 L320 26 L345 10 L370 26 L370 110 Z" fill={accent} opacity="0.26" stroke={accent} strokeWidth="1.8" />
          <rect x="42" y="34" width="24" height="24" rx="5" fill={accent} opacity="0.16" />
        </svg>
      );
    case 'arena':
      return (
        <svg viewBox="0 0 420 120" className="py-biome-svg" preserveAspectRatio="xMidYMid slice">
          <polyline points="20,96 90,74 160,82 230,44 300,34 390,14" fill="none" stroke={accent} strokeWidth="3" opacity="0.36" />
          <circle cx="230" cy="44" r="6" fill={accent} opacity="0.45" />
          <circle cx="300" cy="34" r="6" fill={accent} opacity="0.45" />
        </svg>
      );
    case 'arcade':
      return (
        <svg viewBox="0 0 420 120" className="py-biome-svg" preserveAspectRatio="xMidYMid slice">
          <rect x="275" y="26" width="96" height="58" rx="16" fill={accent} opacity="0.16" stroke={accent} strokeWidth="2" />
          <circle cx="342" cy="54" r="6" fill={accent} opacity="0.5" />
          <circle cx="356" cy="44" r="5" fill={accent} opacity="0.4" />
          <line x1="296" y1="54" x2="314" y2="54" stroke={accent} strokeWidth="4" opacity="0.45" />
          <line x1="305" y1="45" x2="305" y2="63" stroke={accent} strokeWidth="4" opacity="0.45" />
        </svg>
      );
    case 'neural':
      return (
        <svg viewBox="0 0 420 120" className="py-biome-svg" preserveAspectRatio="xMidYMid slice">
          <line x1="250" y1="30" x2="320" y2="58" stroke={accent} strokeWidth="2" opacity="0.32" />
          <line x1="250" y1="86" x2="320" y2="58" stroke={accent} strokeWidth="2" opacity="0.32" />
          <line x1="320" y1="58" x2="384" y2="58" stroke={accent} strokeWidth="2" opacity="0.32" />
          <circle cx="250" cy="30" r="8" fill={accent} opacity="0.38" />
          <circle cx="250" cy="86" r="8" fill={accent} opacity="0.38" />
          <circle cx="320" cy="58" r="10" fill={accent} opacity="0.48" />
          <circle cx="384" cy="58" r="11" fill="#ffe14d" opacity="0.48" />
        </svg>
      );
  }
};
