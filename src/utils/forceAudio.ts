import type { ForceBeat } from './forceCollision';
let unlocked=false,music:HTMLAudioElement|null=null,ambience:HTMLAudioElement|null=null;
const effects=new Set<HTMLAudioElement>();
export function unlockForceAudio(){unlocked=true;}
const play=(audio:HTMLAudioElement)=>void audio.play().catch(()=>{});
export function configureForceAudio(beat:ForceBeat,muted:boolean,paused:boolean,volumes:{ambient:number;sfx:number}){
  if(!unlocked||muted||paused||beat==='silence'){stopForceAudio();return;}
  if(!music){music=new Audio('/story/project-zero/ch03/audio/dark-tension-musinova.mp3');music.loop=true;}
  if(!ambience){ambience=new Audio('/story/project-zero/ch03/audio/engine.mp3');ambience.loop=true;}
  music.volume=volumes.ambient*.4;ambience.volume=volumes.ambient*.2;play(music);play(ambience);
}
export function forceCue(event:'click'|'boost'|'warning'|'glitch'|'metal'|'structure',muted:boolean,volume:number){
  if(!unlocked||muted||!volume)return;
  const audio=new Audio(`/story/project-zero/${['metal','structure'].includes(event)?'ch04':'ch03'}/audio/${event}.mp3`);audio.volume=volume*.4;effects.add(audio);
  const cleanup=()=>effects.delete(audio);audio.addEventListener('ended',cleanup,{once:true});audio.addEventListener('error',cleanup,{once:true});play(audio);
}
export function stopForceAudio(){music?.pause();ambience?.pause();for(const audio of effects){audio.pause();audio.src='';}effects.clear();}
