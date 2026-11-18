import { getStoryVolumes } from './storyAudio';
import type { MomentumBeat } from './momentum';

let context:AudioContext|undefined,master:GainNode|undefined,music:HTMLAudioElement|undefined,voice:HTMLAudioElement|undefined;
let unlocked=false,muted=true,paused=false,blocked=false,path='';
const effects=new Set<HTMLAudioElement>();
const play=(a:HTMLAudioElement)=>void a.play().catch(()=>{blocked=true;});
export const momentumAudioBlocked=()=>blocked;
export function unlockMomentumAudio() {
  unlocked=true;blocked=false;
  const Audio=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;
  if(!context&&Audio){context=new Audio();master=context.createGain();master.gain.value=0;master.connect(context.destination);}
  if(context?.state==='suspended')void context.resume().catch(()=>{blocked=true;});
}
export function momentumAudio(beat:MomentumBeat,isMuted:boolean,isPaused:boolean,collision=false) {
  muted=isMuted;paused=isPaused;
  const active=unlocked&&!muted&&!paused,vol=getStoryVolumes();
  if(master&&context)master.gain.setTargetAtTime(active?vol.sfx*.35:0,context.currentTime,.03);
  if(!active){music?.pause();voice?.pause();for(const a of effects)a.pause();return;}
  const wanted=beat==='trial'?'/story/project-zero/ch06/audio/space-ambient.mp3':'/story/project-zero/ch03/audio/dark-tension-musinova.mp3';
  if(path!==wanted){music?.pause();music=new Audio(wanted);music.loop=true;path=wanted;}
  if(music){music.volume=vol.ambient*(collision?.015:voice&&!voice.paused?.025:beat==='trial'?.065:.13);if(music.paused)play(music);}
  if(voice&&voice.paused&&!voice.ended)play(voice);
}
export function momentumVoice(beat:MomentumBeat) {
  if(!unlocked||muted||paused)return false;
  voice?.pause();voice=new Audio('/story/project-zero/ch07/audio/'+beat+'.mp3');voice.volume=Math.min(1,getStoryVolumes().sfx*1.5);
  if(music)music.volume=getStoryVolumes().ambient*.025;play(voice);return true;
}
// A real impulse controls pitch, decay, amplitude and stereo handover.
// It is an original instrument, not a borrowed melody or a generic UI beep.
export function momentumImpact(momentum:number,from=-.7,to=.7,loss=0) {
  if(!unlocked||muted||paused||!context||!master)return;
  const ctx=context,t=ctx.currentTime,weight=Math.min(1,Math.abs(momentum)/3200),duration=.25+weight*.75;
  const oscillator=ctx.createOscillator(),gain=ctx.createGain();oscillator.type='sine';oscillator.frequency.setValueAtTime(190-130*weight,t);oscillator.frequency.exponentialRampToValueAtTime(36+20*(1-weight),t+duration);
  gain.gain.setValueAtTime(.01,t);gain.gain.exponentialRampToValueAtTime(.08+weight*.5,t+.015);gain.gain.exponentialRampToValueAtTime(.001,t+duration);
  oscillator.connect(gain);
  if(ctx.createStereoPanner){const pan=ctx.createStereoPanner();pan.pan.setValueAtTime(from,t);pan.pan.linearRampToValueAtTime(to,t+duration*.7);gain.connect(pan);pan.connect(master);}else gain.connect(master);
  oscillator.start(t);oscillator.stop(t+duration);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
  if(loss>0){const a=new Audio('/story/project-zero/ch04/audio/metal.mp3');a.volume=getStoryVolumes().sfx*Math.min(.22,.05+loss/15000);effects.add(a);const remove=()=>effects.delete(a);a.addEventListener('ended',remove,{once:true});a.addEventListener('error',remove,{once:true});play(a);}
}
export function stopMomentumAudio() {
  music?.pause();voice?.pause();for(const a of effects)a.pause();effects.clear();music=voice=undefined;path='';
  void context?.close().catch(()=>{});context=undefined;master=undefined;unlocked=false;
}
