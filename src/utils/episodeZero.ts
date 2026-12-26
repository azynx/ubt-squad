export type EpisodeZeroBeat = 'blackout' | 'look' | 'power' | 'activate' | 'observe' | 'paths' | 'drag' | 'challenge' | 'anomaly' | 'zero';
export interface EpisodePoint { x: number; y: number }
export const EPISODE_START: EpisodePoint = { x: 20, y: 58 };
export const EPISODE_FINISH: EpisodePoint = { x: 79, y: 58 };
export const EPISODE_TARGET: EpisodePoint = { x: 75, y: 29 };
export const POWER_SEQUENCE = ['cell', 'link', 'core'] as const;
export const RECONSTRUCTION = ['start', 'finish', 'position'] as const;
export const HOTSPOTS = ['window', 'console', 'desk', 'drone'] as const;
export function episodeRoute(t: number, curved = false): EpisodePoint {
  const progress = Math.max(0, Math.min(1, t));
  return { x: EPISODE_START.x + (EPISODE_FINISH.x - EPISODE_START.x) * progress, y: EPISODE_START.y - (curved ? Math.sin(Math.PI * progress) * 30 : 0) };
}
export function clampEpisodePoint(point: EpisodePoint): EpisodePoint {
  return { x: Math.max(8, Math.min(92, Number.isFinite(point.x) ? point.x : 20)), y: Math.max(12, Math.min(84, Number.isFinite(point.y) ? point.y : 58)) };
}
export function episodeAtTarget(point: EpisodePoint): boolean {
  return Number.isFinite(point.x) && Number.isFinite(point.y) && Math.hypot(point.x - EPISODE_TARGET.x, point.y - EPISODE_TARGET.y) <= 8;
}
export function isEpisodeReconstruction(order: string[]): boolean {
  return order.length === RECONSTRUCTION.length && order.every((id, index) => id === RECONSTRUCTION[index]);
}
export function connectEpisodeModule(order: string[], module: string): string[] | null {
  return order.length < POWER_SEQUENCE.length && module === POWER_SEQUENCE[order.length] ? [...order, module] : null;
}
