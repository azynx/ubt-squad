export function getStoryVolumes() {
  return { master: 0.8, ambient: 0.5, sfx: 0.7, voice: 0.9 };
}

export function isStoryAudioMuted(): boolean {
  return false;
}

export function playChoiceClick(): void {}
export function playStoryEvent(_event?: string): void {}
export function setStoryAudioMuted(_muted: boolean): void {}
export function setStoryVolume(_key: string, _volume: number): void {}
export function startStoryAmbient(_track?: string): void {}
export function stopStoryAmbient(): void {}
export function unlockStoryAudio(): void {}
export function playSuccessChime(): void {}
export function playAlertWarning(): void {}
export function playDialogueBlip(): void {}
