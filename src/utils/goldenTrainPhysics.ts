export const TRAIN_SPEED = 20;
export const TRAIN_GATE_DISTANCE = 180;
export const TRAIN_GATE_OPEN_TIME = 8;
export function trainTelemetry(time: number) {
  const t = Math.max(0, Math.min(9, time));
  return { time: t, position: TRAIN_SPEED * t, remaining: TRAIN_GATE_DISTANCE - TRAIN_SPEED * t, speed: TRAIN_SPEED, arrival: TRAIN_GATE_DISTANCE / TRAIN_SPEED };
}
export const isTrainPredictionCorrect = (position: number) => Number.isFinite(position) && Math.abs(position - trainTelemetry(3).position) < .01;
