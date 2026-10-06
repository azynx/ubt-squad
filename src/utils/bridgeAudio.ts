import type { BridgeBeat } from './fallingBridge';
import { startStoryAmbient, stopStoryAmbient } from './storyAudio';
// Reuse tracked, licensed CH03 recordings and the common Story preferences.
const root = '/story/project-zero/ch03/audio/';
let unlocked = false;
let music: HTMLAudioElement | undefined;
let engine: HTMLAudioElement | undefined;
const effects = new Set<HTMLAudioElement>();
const play = (audio: HTMLAudioElement) => { void audio.play().catch(() => {}); };
export function unlockBridgeAudio() { unlocked = true; }
export function configureBridgeAudio(beat: BridgeBeat, muted: boolean, paused: boolean, volumes: {ambient:number;sfx:number}, settled: boolean) {
  if (!unlocked || muted || paused) { music?.pause(); engine?.pause(); for (const a of effects) a.pause(); stopStoryAmbient(); return; }
  const quiet = settled || ['tilt','log','below'].includes(beat);
  if (quiet) { music?.pause(); engine?.pause(); startStoryAmbient('steppe'); return; }
  stopStoryAmbient();
  music ??= new Audio(root+'dark-tension-musinova.mp3'); music.loop = true; music.volume = volumes.ambient*.45; play(music);
  engine ??= new Audio(root+'engine.mp3'); engine.loop = true; engine.volume = volumes.ambient*.18; play(engine);
}
export function bridgeCue(event:'click'|'warning'|'glitch'|'boost', muted:boolean, volume:number) {
  if (!unlocked || muted || volume <= 0) return;
  const audio = new Audio(root+event+'.mp3'); audio.volume=volume*.35; effects.add(audio);
  const clean=()=>{effects.delete(audio);};
  audio.addEventListener('ended',clean,{once:true}); audio.addEventListener('error',clean,{once:true}); play(audio);
}
export function stopBridgeAudio() {
  music?.pause(); engine?.pause();
  for (const audio of effects) {audio.pause();audio.src='';} effects.clear(); stopStoryAmbient();
}
