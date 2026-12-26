import type { StorySceneState } from '../types/story';

export type LostDroneBeat = 'signal' | 'search' | 'coordinate' | 'moved' | 'trail' | 'routes' | 'displacement' | 'platform' | 'track' | 'repair' | 'recording' | 'complete';
export const ROUTES = { direct: ['A', 'D'], detour: ['A', 'B', 'C', 'D'] };
// One SVG unit is one metre. The detour is 35 + 120 + 35 = 190 m.
export const ROUTE_POINTS: Record<string, [number, number]> = { A: [30, 85], B: [30, 50], C: [150, 50], D: [150, 85] };
export const routeLength = (ids: string[]) => ids.slice(1).reduce((sum, id, i) => {
  const a = ROUTE_POINTS[ids[i]], b = ROUTE_POINTS[id];
  return a && b ? sum + Math.hypot(b[0] - a[0], b[1] - a[1]) : NaN;
}, 0);
export const validRoute = (ids: string[], detour: boolean) => ids.join(',') === (detour ? ROUTES.detour : ROUTES.direct).join(',');
export function lostDroneSolved(beat: LostDroneBeat, state: StorySceneState): boolean {
  const v = state.values || {};
  switch (beat) {
    case 'search': return state.answer === 'drone';
    case 'coordinate': return v.x === 40;
    case 'trail': return state.order?.join(',') === 'A,B,C,D';
    case 'routes': return !!v.direct && !!v.detour && state.answer === 'path';
    case 'displacement': return !!v.vector && state.answer === 'arrow';
    case 'platform': return !!v.building && !!v.platform && state.answer === 'observer';
    case 'track': return v.camera === 1 && v.start === 1 && v.finish === 1 && v.route === 1 && v.vector === 1;
    case 'repair': return v.panel === 1 && v.contact === 1 && v.memory === 1;
    case 'moved': return v.watched === 1;
    default: return !!state.resolved;
  }
}
