import type { EnergyBeat } from './energyCore';
import { getStoryVolumes } from './storyAudio';

// Local licensed recordings + a procedural instrument driven by actual loss.
let context: AudioContext | undefined, master: GainNode | undefined;
let harmonics: GainNode[] = [], noiseGain: GainNode | undefined;
let music: HTMLAudioElement | undefined, voice: HTMLAudioElement | undefined;
let unlocked = false, blocked = false, currentMusic = '', wantedVoice = '';
let desired = { muted:true, paused:false, efficiency:0, flow:0, chord:false };
const effects = new Set<HTMLAudioElement>();
const play = (a:HTMLAudioElement) => { void a.play().catch(()=>{blocked=true;}); };
export const energyAudioBlocked = () => blocked;
function instrument() {
  if(context) return;
  const Audio = window.AudioContext || (window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;
  if(!Audio) return;
  context = new Audio(); master=context.createGain();master.gain.value=0;master.connect(context.destination);
  harmonics=[130.81,164.81,196,261.63,329.63].map(frequency=>{
    const tone=context!.createOscillator(),gain=context!.createGain();tone.type='sine';tone.frequency.value=frequency;gain.gain.value=0;
    tone.connect(gain);gain.connect(master!);tone.start();return gain;
  });
  const buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate),samples=buffer.getChannelData(0);
  let previous=0;for(let i=0;i<samples.length;i++){previous=(previous+.06*(Math.random()*2-1))/.99;previous=Math.max(-1,Math.min(1,previous));samples[i]=previous*.25;}
  const noise=context.createBufferSource(),filter=context.createBiquadFilter();noise.buffer=buffer;noise.loop=true;filter.type='lowpass';filter.frequency.value=900;
  noiseGain=context.createGain();noiseGain.gain.value=0;noise.connect(filter);filter.connect(noiseGain);noiseGain.connect(master);noise.start();
}
export function unlockEnergyAudio() {
  unlocked=true;blocked=false;instrument();if(context?.state==='suspended')void context.resume().catch(()=>{blocked=true;});
}
export function energySound(beat:EnergyBeat, muted:boolean, paused:boolean, efficiency:number, flow:number, chord=false) {
  desired={muted,paused,efficiency,flow,chord};
  const volumes=getStoryVolumes(),active=unlocked&&!muted&&!paused;
  if(context&&master){
    const t=context.currentTime;
    master.gain.setTargetAtTime(active?volumes.sfx*.3:0,t,.15);
    harmonics.forEach((gain,i)=>gain.gain.setTargetAtTime(active?Math.min(1,flow)*efficiency*(chord? .11 : .035*(i<Math.ceil(flow*5)?1:0)):0,t,.3));
    noiseGain?.gain.setTargetAtTime(active?Math.min(1,flow)*(1-efficiency)*.25:0,t,.2);
  }
  if(!active){music?.pause();voice?.pause();for(const a of effects)a.pause();return;}
  const path=['ghost','debt','impact'].includes(beat)?'/story/project-zero/ch03/audio/dark-tension-musinova.mp3':'/story/project-zero/ch06/audio/space-ambient.mp3';
  if(path!==currentMusic){music?.pause();music=new window.Audio(path);music.loop=true;currentMusic=path;}
  if(music){music.volume=volumes.ambient*(voice && !voice.paused ? .08 : .2);if(music.paused)play(music);}
  if(voice&&voice.paused&&!voice.ended&&wantedVoice)play(voice);return true;
}
export function energyVoice(file:string) {
  if(!unlocked||desired.muted||desired.paused)return false;
  voice?.pause();wantedVoice=file;voice=new Audio('/story/project-zero/ch06/audio/'+file+'.mp3');voice.volume=Math.min(1,getStoryVolumes().sfx*1.5);if(music)music.volume=getStoryVolumes().ambient*.08;voice.addEventListener('ended',()=>{wantedVoice='';if(music)music.volume=getStoryVolumes().ambient*.2;},{once:true});play(voice);return true;
}
export function energyCue(kind:'boost'|'warning'|'glitch'|'metal') {
  if(!unlocked||desired.muted||desired.paused)return;
  const a=new Audio(kind==='metal'?'/story/project-zero/ch04/audio/metal.mp3':'/story/project-zero/ch03/audio/'+kind+'.mp3');
  a.volume=getStoryVolumes().sfx*.22;effects.add(a);const remove=()=>effects.delete(a);a.addEventListener('ended',remove,{once:true});a.addEventListener('error',remove,{once:true});play(a);
}
export function stopEnergyAudio() {
  music?.pause();voice?.pause();music=voice=undefined;currentMusic=wantedVoice='';for(const a of effects)a.pause();effects.clear();
  void context?.close().catch(()=>{});context=undefined;master=undefined;noiseGain=undefined;harmonics=[];
}
