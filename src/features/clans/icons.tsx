// Icon set for clans: emblems, directions, perks and tier crests. No emoji anywhere.
import React from 'react';
import {
  Atom, BookOpen, Brain, Compass, Cpu, Crown, Dna, Feather, Flame, FlaskConical, Gem, Globe2, GraduationCap,
  Landmark, Languages, MessageSquareText, Moon, Mountain, Music, Rocket, Shield, Sigma, Sparkles, Star, Swords,
  Target, Trophy, Waves, Zap, Frame, type LucideIcon,
} from 'lucide-react';
import type { ClanFocus, EmblemId, LeagueTier, PerkId } from './model';

export const EMBLEM_ICON: Record<EmblemId, LucideIcon> = {
  shield: Shield, swords: Swords, crown: Crown, flame: Flame, zap: Zap, star: Star, rocket: Rocket, target: Target,
  brain: Brain, book: BookOpen, trophy: Trophy, gem: Gem, moon: Moon, mountain: Mountain, waves: Waves, atom: Atom,
  feather: Feather, compass: Compass,
};

export const FOCUS_ICON: Record<ClanFocus, LucideIcon> = {
  unt: GraduationCap, ielts: Languages, math: Sigma, history: Landmark, physics: Atom, chemistry: FlaskConical,
  biology: Dna, geography: Globe2, english: MessageSquareText, informatics: Cpu,
};

export const PERK_ICON: Record<PerkId, LucideIcon> = {
  'banner-gold': Frame, ornament: Sparkles, aurora: Waves, anthem: Music, crown: Crown,
};

const TIER_FILL: Record<LeagueTier, [string, string, string]> = {
  bronze: ['#f0b27a', '#a8653a', '#5a2e14'],
  silver: ['#f4f7fb', '#a9b4c2', '#4d5866'],
  gold: ['#fff1a6', '#f2b923', '#7a4f00'],
  diamond: ['#d6f7ff', '#4fc8f0', '#0f4f7a'],
  batyr: ['#ffd1f0', '#b15cff', '#3a1580'],
};
const TIER_ICON: Record<LeagueTier, LucideIcon> = { bronze: Shield, silver: Star, gold: Crown, diamond: Gem, batyr: Flame };

/** Hexagonal crest with a metal gradient per tier. */
export function TierCrest({ tier, size = 40, dim }: { tier: LeagueTier; size?: number; dim?: boolean }) {
  const [a, b, c] = TIER_FILL[tier] ?? TIER_FILL.bronze;
  const Icon = TIER_ICON[tier] ?? Shield;
  const id = `tc-${tier}`;
  return (
    <span className="cl-crest" data-dim={dim || undefined} style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 40 44" width={size} height={size}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset=".55" stopColor={b} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
        </defs>
        <path d="M20 1.5 37 11v22L20 42.5 3 33V11z" fill={`url(#${id})`} stroke={c} strokeWidth="1.5" />
        <path d="M20 6 32.5 13v18L20 38 7.5 31V13z" fill="none" stroke="#ffffff66" strokeWidth="1" />
      </svg>
      <Icon size={size * 0.38} strokeWidth={2.4} color={tier === 'silver' ? '#2b3440' : '#fff'} />
    </span>
  );
}

export function FocusIcon({ focus, size = 14 }: { focus: ClanFocus; size?: number }) {
  const Icon = FOCUS_ICON[focus] ?? GraduationCap;
  return <Icon size={size} aria-hidden />;
}

export function EmblemIcon({ id, size = 24 }: { id: string; size?: number }) {
  const Icon = EMBLEM_ICON[id as EmblemId] ?? Shield;
  return <Icon size={size} strokeWidth={2.2} aria-hidden />;
}

