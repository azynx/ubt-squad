import React from 'react';

// Stable original vector silhouettes. Replace a single registry entry when final art arrives.
export const STORY_PORTRAITS: Record<string, { name: string; color: string; art?: string }> = {
  aria: { name: 'ARIA', color: '#73d9ed' }, kai: { name: 'KAI', color: '#f3bb68' },
};
export function StoryCharacterPortrait({ id }: { id: 'aria' | 'kai' }) {
  const character = STORY_PORTRAITS[id];
  return <div className="golden-portrait" style={{ color: character.color }} aria-label={character.name}>
    {character.art ? <img src={character.art} alt={character.name} /> : <svg viewBox="0 0 64 80" aria-hidden="true">
      <path d="M4 80V67Q8 54 23 52L25 44H39L41 52Q56 54 60 67V80Z" fill="currentColor" opacity=".25" />
      <path d={id === 'kai' ? 'M18 20L21 10L33 7L44 14L47 26L43 41L33 48L23 41Z' : 'M18 23L20 13L32 6L44 13L46 23L43 42L32 49L21 42Z'} fill="currentColor" opacity=".65" />
      <path d="M19 26H45M25 55L32 63L39 55M32 63V80" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d={id === 'kai' ? 'M19 20L30 16L44 21' : 'M16 27L19 10L32 3L45 10L48 27'} fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>}
  </div>;
}
