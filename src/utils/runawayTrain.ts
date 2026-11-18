import type { StorySceneState } from '../types/story';

export type RunawayBeat = 'route' | 'observe' | 'compare' | 'formula' | 'speed' | 'arrival' | 'changing' | 'average' | 'control' | 'junction' | 'safe' | 'chase';
export const TRAIN_SPEED = 30;
export const JUNCTION_DISTANCE = 300;
export const SWITCH_OPEN = 7;
export const SWITCH_CLOSE = 9;
const clamp = (n: number, end: number) => Math.max(0, Math.min(end, Number.isFinite(n) ? n : 0));
export function changingTelemetry(time: number) {
  const t = clamp(time, 10);
  // Internal model only; acceleration is introduced in CH03, not in this UI.
  return { time: t, position: 30 * t + .4 * t * t, speed: 30 + .8 * t };
}
export function junctionTelemetry(time: number) {
  const t = clamp(time, 10);
  return { time: t, position: TRAIN_SPEED * t, remaining: Math.max(0, JUNCTION_DISTANCE - TRAIN_SPEED * t), open: t >= SWITCH_OPEN && t <= SWITCH_CLOSE };
}
export function canSwitch(time: number): boolean { return Number.isFinite(time) && time >= SWITCH_OPEN && time <= SWITCH_CLOSE; }
export function trainBeatSolved(beat: RunawayBeat, state: StorySceneState): boolean {
  const v = state.values || {};
  switch (beat) {
    case 'route': return v.passed === 1;
    case 'observe': return v.start === 1 && v.finish === 1 && v.watched === 1;
    case 'compare': return v.watched === 1 && state.answer === 'A';
    case 'formula': return state.order?.join(',') === 'distance,time';
    case 'speed': return v.speed === 30 && v.tested === 1;
    case 'arrival': return v.timer === 30 && v.tested === 1;
    case 'changing': return v.watched === 1;
    case 'average': return state.order?.join(',') === 'totalDistance,totalTime';
    case 'control': return v.brakes === 1 && v.engine === 1 && v.route === 1 && v.log === 1;
    case 'junction': return v.switched === 1 && canSwitch(v.switchTime) && v.arrived === 1;
    case 'safe': return v.stopped === 1 && v.ghost === 1;
    case 'chase': return v.tracked === 1;
  }
}
