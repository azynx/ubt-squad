import type { ChaseBeat } from './theChase';
type Volumes = { ambient: number; sfx: number };
const root='/story/project-zero/ch03/audio/';
let unlocked=false, music: HTMLAudioElement | null=null, ambience: HTMLAudioElement | null=null;
let ambienceName='';
const effects=new Set<HTMLAudioElement>();
export function unlockChaseAudio(){unlocked=true;}
function play(audio: HTMLAudioElement){void audio.play().catch(()=>{});}
export function configureChaseAudio(beat: ChaseBeat, muted: boolean, paused: boolean, volumes: Volumes){
  if(!unlocked||muted||paused){music?.pause();ambience?.pause();for(const effect of effects)effect.pause();return;}
  if(!music){music=new Audio(root+'dark-tension-musinova.mp3');music.loop=true;}
  music.volume=volumes.ambient*0.5;
  if(beat==='empty'||beat==='signal')music.pause();else play(music);
  const next=beat==='empty'?'rain.mp3':'engine.mp3';
  if(next!==ambienceName){ambience?.pause();ambience=new Audio(root+next);ambience.loop=true;ambienceName=next;}
  if(ambience){ambience.volume=volumes.ambient*.3;play(ambience);}
}
export function chaseCue(event:'click'|'boost'|'warning'|'route'|'glitch',muted:boolean,volume:number){
  if(!unlocked||muted||volume===0)return;
  const file={click:'click.mp3',boost:'boost.mp3',warning:'warning.mp3',route:'boost.mp3',glitch:'glitch.mp3'}[event];
  const audio=new Audio(root+file);audio.volume=volume*.4;effects.add(audio);
  const cleanup=()=>{effects.delete(audio);};audio.addEventListener('ended',cleanup,{once:true});audio.addEventListener('error',cleanup,{once:true});play(audio);
}
export function stopChaseAudio(){music?.pause();ambience?.pause();for(const audio of effects){audio.pause();audio.src='';}effects.clear();}
