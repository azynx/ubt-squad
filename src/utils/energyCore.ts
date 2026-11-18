import type { StorySceneState } from '../types/story';

export const ENERGY_BEATS = ['pulse','blackout','fall','catch','work','power','ghost','debt','drop','waste','heart','impact'] as const;
export type EnergyBeat = typeof ENERGY_BEATS[number];
export const ENERGY_CHAIN = ['source','motion','generator','electric','city'] as const;
export const G = 10; // pedagogical approximation, m/s²; displayed in the chapter
const finite = (...values: number[]) => values.every(Number.isFinite);
export function fallEnergy(mass: number, height: number, elapsed = Infinity) {
  if (!finite(mass,height) || mass <= 0 || height < 0 || Number.isNaN(elapsed) || elapsed < 0) throw Error('Invalid falling reservoir');
  const time = Math.min(elapsed, Math.sqrt(2 * height / G));
  const distance = Math.min(height, G * time * time / 2), speed = G * time;
  return { time, duration: Math.sqrt(2*height/G), distance, speed, potential: mass*G*(height-distance)/1000, kinetic: mass*speed*speed/2000, total: mass*G*height/1000 };
}
export function transformEnergy(input: number, efficiency: number, soundFraction = .02) {
  if (!finite(input,efficiency,soundFraction) || input < 0 || efficiency < 0 || soundFraction < 0 || efficiency + soundFraction > 1) throw Error('Invalid energy transfer');
  const useful = input*efficiency, sound = input*soundFraction, heat = input-useful-sound;
  return { input, useful, heat, sound, total: useful+heat+sound, efficiency };
}
export function doorWork(force: number, ropeDistance: number, ratio: number) {
  if (!finite(force,ropeDistance,ratio) || force < 0 || ropeDistance < 0 || ![1,2].includes(ratio)) throw Error('Invalid door drive');
  const moves = force*ratio >= 600, distance = moves ? Math.min(2,ropeDistance/ratio) : 0;
  const input = force*ropeDistance/1000, useful = 600*distance/1000;
  return { input, useful, heat: input-useful, distance, open: distance >= 2, efficient: input <= 1.8 };
}
export function allocation(budget: number, destinations: number[], minimums: number[]) {
  if (!finite(budget,...destinations) || destinations.some(n => n < 0) || budget < 0) return { safe:false, used:0, reserve:budget };
  const used = destinations.reduce((sum,n)=>sum+n,0);
  return { safe:used <= budget && destinations.every((n,i)=>n >= minimums[i]), used, reserve:budget-used };
}
export function heartFlow(flow: number, elapsed: number) {
  if (!finite(flow,elapsed) || flow < 0 || elapsed < 0) throw Error('Invalid heart flow');
  const inputPower = 7.5*flow, outputPower = inputPower*.85;
  const processed = Math.min(100,inputPower*elapsed);
  return { ...transformEnergy(processed,.85,.005), reserve:100-processed, inputPower, outputPower, safe:flow >= .71 && flow <= .94 && processed < 100 };
}
export function impactEnergy() {
  const m1=200,m2=400,v1=6,v2=0, momentum=m1*v1+m2*v2, velocity=momentum/(m1+m2);
  const initial=m1*v1*v1/2000, kinetic=(m1+m2)*velocity*velocity/2000, dissipated=initial-kinetic;
  return {m1,m2,v1,v2,velocity,momentum,afterMomentum:(m1+m2)*velocity,initial,kinetic,heat:dissipated*.95,sound:dissipated*.05};
}
export function energySolved(beat: EnergyBeat, state: StorySceneState): boolean {
  const v=state.values || {};
  if (Object.values(v).some(value=>!Number.isFinite(value))) return false;
  try {
    switch(beat) {
      case 'pulse': return v.emptyGenerator===1 && v.sourceFound===1;
      case 'blackout': return v.tested===1 && allocation(60,[v.hospital,v.transport,v.lights],[30,15,5]).safe;
      case 'fall': return v.lowHeight>=2 && v.highHeight<=12 && v.highHeight>=v.lowHeight+2 && Math.abs(v.lowSpeed-fallEnergy(200,v.lowHeight).speed)<.01 && Math.abs(v.highSpeed-fallEnergy(200,v.highHeight).speed)<.01;
      case 'catch': return v.brakeSeen===1 && v.regenSeen===1 && v.mode===1 && v.tested===1;
      case 'work': { const result=doorWork(v.force,v.distance,v.ratio);return v.tested===1 && v.force<=800 && v.distance<=6 && result.open && result.efficient; }
      case 'power': return v.tested===1 && v.time>=2 && v.time<=4 && v.kaiFinished===1 && v.ariaFinished===1;
      case 'ghost': return v.trapSeen===1 && v.route===1 && v.tested===1;
      case 'debt': return v.tested===1 && allocation(90,[v.cooling,v.transport,v.core],[26,25,30]).safe;
      case 'drop': return v.tested===1 && [100,200,300].includes(v.mass) && [2,4,6].includes(v.height) && Math.abs(fallEnergy(v.mass,v.height).total*.9-10.8)<.05;
      case 'waste': return Array.isArray(state.inspected) && ['heat','sound','useful'].every(key=>state.inspected?.includes(key));
      case 'heart': return Array.isArray(state.order) && ENERGY_CHAIN.slice(0,-1).every((key,i)=>state.order?.includes(key+'>'+ENERGY_CHAIN[i+1])) && state.order?.length===4 && v.tested===1 && v.held>=4 && v.held<=12 && heartFlow(v.flow,v.elapsed).safe && v.elapsed>=v.held && v.elapsed<=12;
      case 'impact': return v.collision===1 && v.observed===1;
    }
  } catch { return false; }
}
