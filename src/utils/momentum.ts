import type { StorySceneState, UserStoryProgress } from '../types/story';

export const MOMENTUM_BEATS = ['aftershock','mass','transfer','billiards','stick','rebound','shuttle','impulse','cushion','storm','intercept','trial'] as const;
export type MomentumBeat = typeof MOMENTUM_BEATS[number];
export type MomentumControls = { mass:number; speed:number; targetMass:number; timing:number; route:number; elastic:number; time:number; sections:number; acceleration:number };
export const MOMENTUM_DEFAULTS:MomentumControls = {mass:200,speed:6,targetMass:400,timing:1,route:0,elastic:0,time:1,sections:4,acceleration:1};
const finite = (...v:number[]) => v.every(Number.isFinite);
const close = (a:number,b:number) => Number.isFinite(a) && Math.abs(a-b)<.001;
export function collide(m1:number,v1:number,m2:number,v2:number,e:number) {
  if(!finite(m1,v1,m2,v2,e)||m1<=0||m2<=0||e<0||e>1||v1<=v2) throw Error('Invalid approaching collision');
  const momentum=m1*v1+m2*v2;
  const a=(momentum-m2*e*(v1-v2))/(m1+m2),b=(momentum+m1*e*(v1-v2))/(m1+m2);
  const initialEnergy=(m1*v1*v1+m2*v2*v2)/2,finalEnergy=(m1*a*a+m2*b*b)/2;
  return {a,b,momentum,afterMomentum:m1*a+m2*b,initialEnergy,finalEnergy,heat:Math.max(0,initialEnergy-finalEnergy)};
}
export function brake(mass:number,speed:number,time:number,triangular=false) {
  if(!finite(mass,speed,time)||mass<=0||speed<0||time<=0)throw Error('Invalid braking interval');
  const impulse=mass*speed,average=impulse/time,peak=average*(triangular?2:1);
  return {impulse,average,peak,distance:speed*time/2,heat:mass*speed*speed/2};
}
export function brakeAt(mass:number,speed:number,time:number,elapsed:number,triangular=false) {
  const b=brake(mass,speed,time,triangular);
  if(!finite(elapsed)||elapsed<0)throw Error('Invalid braking clock');
  const t=Math.min(time,elapsed),u=t/time;
  // Symmetric triangular force: ramp up then down. Never reverses velocity.
  const fraction=triangular?(u<=.5?2*u*u:1-2*(1-u)*(1-u)):u;
  const distance=triangular?(u<=.5?speed*time*(u-2*u*u*u/3):b.distance-speed*time*2*(1-u)**3/3):speed*t-speed*t*t/(2*time);
  return {...b,speed:speed*(1-fraction),distance,force:triangular?b.peak*(u<=.5?2*u:2*(1-u)):u<1?b.average:0};
}
export function deflect(mass:number,speed:number,route:number) {
  if(!finite(mass,speed,route)||mass<=0||speed<0||![0,1].includes(route))throw Error('Invalid rail switch');
  const before={x:mass*speed,y:0},after=route===1?{x:0,y:mass*speed}:before;
  return {before,after,earth:{x:before.x-after.x,y:before.y-after.y}};
}
export function intercept(acceleration:number,start:number,targetMass:number) {
  if(!finite(acceleration,start,targetMass)||acceleration<=0||start<0||targetMass<=0)throw Error('Invalid interception');
  const deadline=4,elapsed=Math.max(0,deadline-start),distance=acceleration*elapsed*elapsed/2,speed=acceleration*elapsed;
  // A receiver already moving faster cannot be caught: do not fabricate an
  // approaching collision by clamping its physical velocity.
  const momentum=1600+targetMass*speed,energy=6400+targetMass*speed*speed/2;
  const impact=speed<8?collide(200,8,targetMass,speed,0):{a:8,b:speed,momentum,afterMomentum:momentum,initialEnergy:energy,finalEnergy:energy,heat:0};
  return {distance,speed,force:targetMass*acceleration,energy:targetMass*speed*speed/2,impact,safe:Math.abs(distance-8)<.15&&targetMass>=400&&targetMass*acceleration<=900&&speed<=4.01};
}
export function stormThreats() {
  return [{id:'heavy',mass:400,speed:2,distance:18,lane:0},{id:'fast',mass:80,speed:12,distance:12,lane:1},{id:'reverse',mass:200,speed:-4,distance:16,lane:2}].map(o=>({...o,momentum:o.mass*o.speed,arrival:o.distance/Math.abs(o.speed)}));
}
export type MomentumArchive = {id:string;chapterId:string;sceneId:string;mistakes:number};
export function momentumArchive(history:UserStoryProgress['chapterStates']={}):MomentumArchive[] {
  return Object.entries(history).filter(([id])=>/^ch_0[0-7]_/.test(id)).sort(([a],[b])=>a.localeCompare(b)).flatMap(([chapterId,ch])=>Object.entries(ch.sceneStates||{}).sort(([a],[b])=>a.localeCompare(b)).filter(([,s])=>Number.isFinite(s.mistakes)&&(s.mistakes||0)>0).map(([sceneId,s])=>({id:chapterId+'/'+sceneId,chapterId,sceneId,mistakes:s.mistakes!}))).sort((a,b)=>b.mistakes-a.mistakes||a.id.localeCompare(b.id)).slice(0,3);
}
export function momentumSolved(beat:MomentumBeat,state:StorySceneState,history:UserStoryProgress['chapterStates']={}):boolean {
  const v=state.values||{},seen=state.inspected||[];
  if(Object.values(v).some(n=>!Number.isFinite(n)))return false;
  try {
    if(v.tested!==1)return false;
    switch(beat) {
      case 'aftershock': {const c=collide(600,2,200,0,1);return seen.includes('before')&&seen.includes('after')&&close(v.afterA,c.a)&&close(v.afterB,c.b);}
      case 'mass': return v.lightSeen===1&&v.heavySeen===1&&[50,400].includes(v.mass)&&close(v.speed,6);
      case 'transfer': return v.targetMass===200&&close(v.timing,2)&&close(v.afterA,0)&&close(v.afterB,8);
      case 'billiards': return v.route===1&&v.chainSeen===1&&close(v.timing,2)&&seen.includes('earth');
      case 'stick': return v.lightSeen===1&&v.heavySeen===1&&v.targetMass===400&&close(v.afterA,2)&&seen.includes('heat');
      case 'rebound': return v.coupledSeen===1&&v.elasticSeen===1&&v.elastic===1&&close(v.afterA,-2)&&close(v.afterB,4);
      case 'shuttle': return v.route===1&&v.timing>=1&&v.timing<=2&&v.brakeSeen===1&&seen.includes('earth');
      case 'impulse': return v.shortSeen===1&&v.time>=3&&v.time<=4&&close(v.peak,brake(200,6,v.time).peak);
      case 'cushion': {const b=brake(400,8,v.time,true);return v.time>=2&&v.time<=12&&Number.isInteger(v.sections)&&v.sections>=2&&v.sections<=10&&b.peak<=900&&b.distance<=v.sections*4&&seen.includes('heat');}
      case 'storm': return state.order?.join(',')==='fast,reverse,heavy'&&v.redirected===3;
      case 'intercept': return v.acceleration>=.5&&v.acceleration<=3&&v.timing>=0&&v.timing<=3&&[200,400,600].includes(v.targetMass)&&intercept(v.acceleration,v.timing,v.targetMass).safe;
      case 'trial': {const records=momentumArchive(history);return v.mass>=100&&v.mass<=400&&v.speed>=1&&v.speed<=8&&close(v.mass*v.speed,600)&&v.mass!==50&&(records.length?records.every(r=>seen.includes(r.id)):seen.includes('clean-record'));}
    }
  }catch{return false;}
}
