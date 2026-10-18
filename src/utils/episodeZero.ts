export type EpisodeZeroBeat = string;

export interface EpisodePoint {
  x: number;
  y: number;
}

export const EPISODE_START: EpisodePoint = { x: 20, y: 70 };
export const EPISODE_TARGET: EpisodePoint = { x: 80, y: 30 };

export const HOTSPOTS = ['window', 'console', 'desk', 'drone'];
export const POWER_SEQUENCE = ['cell', 'link', 'core'];

export function clampEpisodePoint(p: EpisodePoint): EpisodePoint {
  return {
    x: Math.max(0, Math.min(100, p.x)),
    y: Math.max(0, Math.min(100, p.y))
  };
}

export function connectEpisodeModule(sequence: string[], item: string): string[] {
  if (sequence.includes(item)) return sequence;
  return [...sequence, item];
}

export function episodeAtTarget(p: EpisodePoint): boolean {
  return Math.abs(p.x - EPISODE_TARGET.x) < 5 && Math.abs(p.y - EPISODE_TARGET.y) < 5;
}

export function episodeRoute(t: number, curve = false): EpisodePoint {
  const x = EPISODE_START.x + (EPISODE_TARGET.x - EPISODE_START.x) * t;
  const y = curve
    ? EPISODE_START.y + (EPISODE_TARGET.y - EPISODE_START.y) * t - Math.sin(t * Math.PI) * 20
    : EPISODE_START.y + (EPISODE_TARGET.y - EPISODE_START.y) * t;
  return { x, y };
}

export function isEpisodeReconstruction(state: any): boolean {
  return Boolean(state?.reconstructed);
}
