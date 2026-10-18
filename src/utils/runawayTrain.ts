export type RunawayBeat =
  | 'route'
  | 'observe'
  | 'compare'
  | 'formula'
  | 'speed'
  | 'arrival'
  | 'changing'
  | 'average'
  | 'control'
  | 'junction'
  | 'safe'
  | 'chase';

export function trainBeatSolved(_beat: any, state: any): boolean {
  return Boolean(state?.resolved || state?.solved);
}

export function canSwitch(telemetry: any): boolean {
  return Boolean(telemetry?.canSwitch);
}

export function changingTelemetry(time: number, values: any) {
  return { time, position: (values?.v0 || 20) * time, speed: values?.v0 || 20 };
}

export function junctionTelemetry(time: number, values: any) {
  return { time, position: (values?.v || 20) * time, canSwitch: true };
}
