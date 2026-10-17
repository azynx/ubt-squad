export const TRAIN_GATE_OPEN_TIME = 8;

export function isTrainPredictionCorrect(step: number, answer: string): boolean {
  if (step === 1) return answer === '60';
  if (step === 5) return answer === '9';
  if (step === 6) return answer === 'yes' || answer === 'true';
  return true;
}

export function trainTelemetry(seconds: number) {
  const speed = 20;
  return {
    time: seconds,
    position: seconds * speed,
    speed,
    gatePosition: 180,
  };
}
