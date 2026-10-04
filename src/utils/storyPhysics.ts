import { StoryMetric, StoryProof } from '../types/story';

// SI units; the explicitly stated game approximation is g=10 m/s².
export function storyMetric(metric: StoryMetric, p: Record<string, number>): number {
  const { v = 0, v0 = 0, v2 = 0, t = 1, t2 = 1, s = 0, s2 = 0, a = 0,
    m = 1, m2 = 1, f = 0, opposing = 0, h = 0, r = 1, k = 1, x = 0,
    mu = 0, length = 1, length2 = 1, rho = 1000, volume = 0, area = 1,
    area2 = 1, angle = 0, input = 1, useful = 0, frame = 0 } = p;
  switch (metric) {
    case 'relativeSpeed': return v - (frame === 1 ? v : frame === 2 ? v2 : 0);
    case 'path': return Math.abs(s) + Math.abs(s2);
    case 'displacement': return s + s2;
    case 'speed': return s / t;
    case 'arrival': return s / v;
    case 'averageSpeed': return (Math.abs(s) + Math.abs(s2)) / (t + t2);
    case 'closingSpeed': return v - v2;
    case 'acceleration': return (v - v0) / t;
    case 'finalSpeed': return v0 + a * t;
    case 'acceleratedPath': return v0 * t + a * t * t / 2;
    case 'fallTime': return Math.sqrt(2 * h / 10);
    case 'projectileRange': return v * Math.sqrt(2 * h / 10);
    case 'netForce': return f - opposing;
    case 'forceAcceleration': return (f - opposing) / m;
    case 'centripetal': return v * v / r;
    case 'gravityRatio': return 1 / (r * r);
    case 'weight': return m * 10;
    case 'support': case 'tension': return m * (10 + a);
    case 'elastic': return k * x;
    case 'friction': return mu * m * 10;
    case 'torque': return f * length - opposing * length2;
    case 'centerMass': return (m * x + m2 * length) / (m + m2);
    case 'pressure': return rho * 10 * h;
    case 'buoyancy': return rho * 10 * volume;
    case 'hydraulicForce': return f * area2 / area;
    case 'work': return f * s * Math.cos(angle * Math.PI / 180);
    case 'power': return f * s / t;
    case 'potential': return m * 10 * h;
    case 'kinetic': return m * v * v / 2;
    case 'energy': return m * 10 * h + m * v * v / 2;
    case 'efficiency': return useful / input * 100;
    case 'flowSpeed': return area * v / area2;
    case 'pressureDrop': return rho / 2 * ((area * v / area2) ** 2 - v * v);
    case 'momentum': return m * v + m2 * v2;
    case 'impulseForce': return m * (v - v0) / t;
    case 'collisionSpeed': return (m * v + m2 * v2) / (m + m2);
    case 'recoilSpeed': return -m2 * v2 / m;
  }
}
export function evaluateStoryProof(proof: StoryProof, values: Record<string, number>, answer: string, order: string[]): boolean {
  if (proof.kind === 'select') return answer === proof.answer;
  if (proof.kind === 'order') return order.join('|') === proof.answer.join('|');
  if (proof.kind === 'calibrate') return Math.abs(storyMetric(proof.metric, values) - proof.target) <= proof.tolerance;
  if (!answer.trim()) return false;
  const entered = Number(answer.trim().replace(',', '.'));
  const expected = storyMetric(proof.metric, values);
  return Number.isFinite(entered) && Number.isFinite(expected) && Math.abs(entered - expected) <= (proof.tolerance ?? Math.max(0.05, Math.abs(expected) * 0.01));
}
export const formatStoryNumber = (value: number) => Number.isFinite(value) ? String(Number(value.toFixed(2))) : '—';
