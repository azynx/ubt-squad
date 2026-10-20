// Sound effects module for Study Rooms and gamified interactions
import { soundFx as coreSoundFx, safePlaySound as coreSafePlaySound, SoundEffectMethod } from './mediaUtils';

export interface SoundSettings {
  enabled: boolean;
  volume: number; // 0 - 100
}

const STORAGE_KEY = 'study_room_sound_settings';

function loadInitialSettings(): SoundSettings {
  try {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
          volume: typeof parsed.volume === 'number' ? parsed.volume : 80,
        };
      }
    }
  } catch (e) {
    // ignore
  }
  return { enabled: true, volume: 80 };
}

let currentSettings: SoundSettings = loadInitialSettings();
const listeners = new Set<() => void>();

export function getSoundSettings(): SoundSettings {
  return currentSettings;
}

export function subscribeSoundSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setSoundSettings(partial: Partial<SoundSettings>): void {
  currentSettings = { ...currentSettings, ...partial };
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSettings));
    }
  } catch (e) {
    // ignore
  }
  listeners.forEach(fn => {
    try {
      fn();
    } catch {
      // ignore
    }
  });
}

export function unlockSound(): void {
  try {
    if (typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
      }
    }
  } catch {
    // ignore
  }
}

export function safePlaySound(method: string): void {
  if (!currentSettings.enabled) return;
  try {
    coreSafePlaySound(method as SoundEffectMethod);
  } catch (err) {
    console.warn(`[soundFx] could not play sound ${method}:`, err);
  }
}

export { coreSoundFx as soundFx };
