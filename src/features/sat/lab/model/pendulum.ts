// The swinging hero: the real pendulum (RK4), next to the small-angle formula.

export interface PendulumState {
  angle: number;
  speed: number;
}

export const PLANETS = [
  { id: 'earth', g: 9.81, name: ['Earth', 'Земля', 'Жер'] },
  { id: 'moon', g: 1.62, name: ['Moon', 'Луна', 'Ай'] },
  { id: 'mars', g: 3.71, name: ['Mars', 'Марс', 'Марс'] },
  { id: 'jupiter', g: 24.79, name: ['Jupiter', 'Юпитер', 'Юпитер'] },
] as const;

export const smallAnglePeriod = (ropeLength: number, g: number) => 2 * Math.PI * Math.sqrt(ropeLength / g);

/** The exact period, from the arithmetic-geometric mean. */
export function truePeriod(ropeLength: number, g: number, amplitude: number): number {
  let a = 1;
  let b = Math.cos(amplitude / 2);
  for (let i = 0; i < 8; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return smallAnglePeriod(ropeLength, g) / a;
}

export function step(state: PendulumState, ropeLength: number, g: number, dt: number): PendulumState {
  const pull = (angle: number) => -(g / ropeLength) * Math.sin(angle);
  const k1a = state.speed;
  const k1s = pull(state.angle);
  const k2a = state.speed + (dt / 2) * k1s;
  const k2s = pull(state.angle + (dt / 2) * k1a);
  const k3a = state.speed + (dt / 2) * k2s;
  const k3s = pull(state.angle + (dt / 2) * k2a);
  const k4a = state.speed + dt * k3s;
  const k4s = pull(state.angle + dt * k3a);
  return {
    angle: state.angle + (dt / 6) * (k1a + 2 * k2a + 2 * k3a + k4a),
    speed: state.speed + (dt / 6) * (k1s + 2 * k2s + 2 * k3s + k4s),
  };
}

export function forces(state: PendulumState, ropeLength: number, g: number, mass: number) {
  const weight = mass * g;
  return {
    weight,
    along: weight * Math.sin(state.angle),
    radial: weight * Math.cos(state.angle),
    tension: weight * Math.cos(state.angle) + mass * ropeLength * state.speed * state.speed,
  };
}
