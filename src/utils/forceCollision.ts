import type { StorySceneState } from '../types/story';

export const FORCE_BEATS = ['warning','lines','balance','mass','split','friction','reaction','ghost','collision','world','silence','bridge'] as const;
export type ForceBeat = typeof FORCE_BEATS[number];
export function forceMotion(mass: number, force: number, velocity: number, time: number) {
  if (![mass,force,velocity,time].every(Number.isFinite) || mass <= 0 || time < 0) throw Error('Invalid force model');
  const acceleration = force / mass;
  return { acceleration, velocity: velocity + acceleration * time, position: velocity * time + acceleration * time * time / 2 };
}
// Horizontal sliding, N=mg, g=10. Friction opposes motion and stops at zero.
export function frictionMotion(velocity: number, mu: number, time: number) {
  if (![velocity,mu,time].every(Number.isFinite) || mu < 0 || time < 0) throw Error('Invalid friction model');
  const a = mu * 10, movingTime = a ? Math.min(time,Math.abs(velocity)/a) : time;
  return { velocity: Math.sign(velocity)*Math.max(0,Math.abs(velocity)-a*time), position: Math.sign(velocity)*(Math.abs(velocity)*movingTime-a*movingTime*movingTime/2), stopDistance: a ? velocity*velocity/(2*a) : Infinity };
}
export function splitSafe(a:number,b:number,c:number) {
  return [a,b,c].every(n=>Number.isFinite(n)&&n>=0&&n<=100) && a+b+c===100 && [a,b,c].every((power,i)=>2000*power/100 >= [800,700,500][i]);
}
export function collisionSafe(pulse:number,rough:number) {
  return Number.isFinite(pulse)&&pulse>=0&&pulse<=800&&rough===1&&forceMotion(1200,pulse,0,3).position>=2&&frictionMotion(6,.4,3).stopDistance<12;
}
export function worldMotion(surface:number,route:number,balance:number,brake:number,time:number) {
  const t=Math.min(time,4),after=Math.max(0,time-4);
  const a=frictionMotion(8,surface?.4:.1,time);
  const b={position:4*t+(route?frictionMotion(4,.1,after).position:4*after),velocity:route?frictionMotion(4,.1,after).velocity:4,side:route?forceMotion(700,700,0,Math.min(t,2)).position:0};
  const before=forceMotion(500,balance?0:600,4,t);
  const c={position:before.position+(brake?frictionMotion(before.velocity,.1,after).position:before.velocity*after),velocity:brake?frictionMotion(before.velocity,.1,after).velocity:before.velocity};
  return {a,b,c,allStopped:a.velocity===0&&b.velocity===0&&c.velocity===0};
}
export function forceSolved(beat:ForceBeat,state:StorySceneState) {
  const v=state.values||{};
  switch(beat) {
    case 'warning': return v.observed===1&&v.magnet===1;
    case 'lines': return v.observed===1&&v.left===600&&v.right===1200;
    case 'balance': return v.observed===1&&v.left===1200&&v.right===1200&&v.finalSpeed===8;
    case 'mass': return v.observed===1&&v.pulse>=600&&v.pulse<=1200&&v.smallMass===200&&v.largeMass===1200;
    case 'split': return v.observed===1&&splitSafe(v.a,v.b,v.c);
    case 'friction': return v.observed===1&&v.rough===1&&v.finalSpeed===0;
    case 'reaction': return v.observed===1&&v.cargoForce===600&&v.droneForce===-600&&v.cargoSpeed===1&&v.droneSpeed===-8;
    case 'ghost': return v.observed===1&&v.flipA===1&&v.flipB===1&&v.flipC===0;
    case 'collision': return v.observed===1&&collisionSafe(v.sidePulse,v.rough);
    case 'world': return v.observed===1&&v.surface===1&&v.route===1&&v.balance===1&&v.brake===1&&v.allStopped===1&&worldMotion(v.surface,v.route,v.balance,v.brake,8).allStopped;
    case 'silence': return v.log===1;
    case 'bridge': return v.coordinate===1&&v.observed===1;
  }
}
