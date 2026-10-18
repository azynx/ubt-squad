import assert from 'node:assert/strict';
import { test } from 'node:test';
import { soundFx, safePlaySound, setSoundSettings, getSoundSettings, unlockSound } from '../src/utils/soundFx';
test('all supported and legacy sounds are safe without browser audio', () => {
 for (const name of Object.keys(soundFx)) assert.doesNotThrow(() => safePlaySound(name));
 assert.doesNotThrow(() => safePlaySound('missingMethod'));
 assert.doesNotThrow(unlockSound);
});
test('settings clamp volume, persist in memory with unavailable storage and mute safely', () => {
 setSoundSettings({volume:200,enabled:false}); assert.deepEqual(getSoundSettings(),{volume:100,enabled:false});
 setSoundSettings({volume:-4}); assert.equal(getSoundSettings().volume,0);
 setSoundSettings({volume:NaN}); assert.equal(getSoundSettings().volume,0);
 setSoundSettings({enabled:true,volume:35});
});
test('even a broken optional sound cannot interrupt an action', () => {
 const old=soundFx.playChime; soundFx.playChime=()=>{throw Error('audio unavailable');};
 assert.doesNotThrow(()=>safePlaySound('playChime')); soundFx.playChime=old;
});
test('AudioContext constructor and rejected resume never leak exceptions', async () => {
 const original = (globalThis as any).window;
 try {
  (globalThis as any).window = { AudioContext: class { constructor(){throw Error('blocked');} } };
  assert.doesNotThrow(unlockSound);
  (globalThis as any).window = { AudioContext: class { state='suspended';resume(){return Promise.reject(Error('autoplay blocked'));} } };
  assert.doesNotThrow(unlockSound); safePlaySound('playCallJoin');
  await new Promise(resolve=>setTimeout(resolve,0));
 } finally { (globalThis as any).window=original; }
});
