import { FlowMusicTrack } from '../types/flow';

/**
 * Platform administrator-controlled catalog of SQUAD SOUNDS tracks.
 * Users CANNOT upload arbitrary songs or paste external URLs.
 * Tracks are verified, safe, and royalty-free.
 */
export const SQUAD_SOUNDS_CATALOG: FlowMusicTrack[] = [
  {
    id: 'squad_lofi_focus',
    title: 'Deep Focus Chill',
    artistLabel: 'ҰБТ Studio Beats',
    audioUrl: 'https://actions.google.com/sounds/v1/ambiences/ambient_hum.ogg',
    duration: 120,
    category: 'Lo-fi',
    isActive: true
  },
  {
    id: 'squad_dark_study',
    title: 'Midnight Prep',
    artistLabel: 'Dark Academy',
    audioUrl: 'https://actions.google.com/sounds/v1/ambiences/humming_room.ogg',
    duration: 150,
    category: 'Dark Study',
    isActive: true
  },
  {
    id: 'squad_calm_piano',
    title: 'Quiet Concentration',
    artistLabel: 'Aesthetic Piano',
    audioUrl: 'https://actions.google.com/sounds/v1/ambiences/wind_in_trees.ogg',
    duration: 180,
    category: 'Piano',
    isActive: true
  },
  {
    id: 'squad_cyber_pulse',
    title: 'Synapse Flow',
    artistLabel: 'Cyber Mind',
    audioUrl: 'https://actions.google.com/sounds/v1/ambiences/computer_room_hum.ogg',
    duration: 140,
    category: 'Cyber',
    isActive: true
  },
  {
    id: 'squad_calm_zen',
    title: 'Morning Clarity',
    artistLabel: 'Zen Focus',
    audioUrl: 'https://actions.google.com/sounds/v1/weather/light_rain.ogg',
    duration: 160,
    category: 'Calm',
    isActive: true
  },
  {
    id: 'squad_focus_alpha',
    title: 'Alpha Waves 432Hz',
    artistLabel: 'Memory State',
    audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_on_roof.ogg',
    duration: 200,
    category: 'Focus',
    isActive: true
  },
  {
    id: 'squad_no_music',
    title: 'Тыныштық (Дыбыссыз)',
    artistLabel: 'No Audio',
    audioUrl: '',
    duration: 0,
    category: 'No Music',
    isActive: true
  }
];

class SquadSoundsPlayer {
  private audioElement: HTMLAudioElement | null = null;
  private currentTrackId: string | null = null;
  private muted: boolean = false;
  private volume: number = 0.35; // default gentle volume
  private isUserInteracted: boolean = false;
  private listeners: Set<() => void> = new Set();
  private synthCtx: AudioContext | null = null;
  private synthOscillators: OscillatorNode[] = [];
  private synthGain: GainNode | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const storedMute = localStorage.getItem('squad_sounds_muted');
      if (storedMute !== null) {
        this.muted = storedMute === 'true';
      }
      const storedVol = localStorage.getItem('squad_sounds_volume');
      if (storedVol !== null) {
        const v = parseFloat(storedVol);
        if (!isNaN(v) && v >= 0 && v <= 1) {
          this.volume = v;
        }
      }

      // Track first user touch or click to satisfy browser autoplay policy
      const handleUserInteraction = () => {
        this.isUserInteracted = true;
        if (this.currentTrackId && !this.muted) {
          this.resumePlayback();
        }
        window.removeEventListener('pointerdown', handleUserInteraction);
        window.removeEventListener('keydown', handleUserInteraction);
      };

      window.addEventListener('pointerdown', handleUserInteraction, { once: true });
      window.addEventListener('keydown', handleUserInteraction, { once: true });
    }
  }

  public subscribe(cb: () => void) {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  public getAllTracks(): FlowMusicTrack[] {
    return SQUAD_SOUNDS_CATALOG.filter((t) => t.isActive);
  }

  public getTrackById(id?: string): FlowMusicTrack | undefined {
    if (!id || id === 'squad_no_music') {
      return SQUAD_SOUNDS_CATALOG.find((t) => t.id === 'squad_no_music');
    }
    return SQUAD_SOUNDS_CATALOG.find((t) => t.id === id) || SQUAD_SOUNDS_CATALOG[0];
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getVolume(): number {
    return this.volume;
  }

  public getCurrentTrack(): FlowMusicTrack | undefined {
    return this.getTrackById(this.currentTrackId || undefined);
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (typeof window !== 'undefined') {
      localStorage.setItem('squad_sounds_muted', String(muted));
    }

    if (muted) {
      this.pauseCurrent();
    } else {
      if (this.currentTrackId) {
        this.resumePlayback();
      }
    }
    this.notify();
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (typeof window !== 'undefined') {
      localStorage.setItem('squad_sounds_volume', String(this.volume));
    }
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
    }
    if (this.synthGain && this.synthCtx) {
      this.synthGain.gain.setValueAtTime(this.volume * 0.12, this.synthCtx.currentTime);
    }
    this.notify();
  }

  public playTrackForPost(trackId?: string) {
    const finalId = trackId || 'squad_lofi_focus';

    if (finalId === 'squad_no_music') {
      this.stop();
      this.currentTrackId = 'squad_no_music';
      this.notify();
      return;
    }

    if (this.currentTrackId === finalId && (this.audioElement || this.synthOscillators.length > 0)) {
      // Already playing this track
      return;
    }

    this.stop();
    this.currentTrackId = finalId;
    this.notify();

    if (this.muted) {
      return;
    }

    const track = this.getTrackById(finalId);
    if (!track || !track.audioUrl) {
      this.playSynthesizedAmbient(finalId);
      return;
    }

    try {
      if (!this.audioElement) {
        this.audioElement = new Audio();
        this.audioElement.loop = true;
      }
      this.audioElement.src = track.audioUrl;
      this.audioElement.volume = this.volume;

      const promise = this.audioElement.play();
      if (promise !== undefined) {
        promise.catch((err) => {
          // Autoplay policy prevented playback, fall back to waiting for user interaction or Web Audio
          console.warn('Playback wait for interaction:', err.name);
          this.playSynthesizedAmbient(finalId);
        });
      }
    } catch (e) {
      this.playSynthesizedAmbient(finalId);
    }
  }

  private resumePlayback() {
    if (this.muted) return;
    if (!this.currentTrackId || this.currentTrackId === 'squad_no_music') return;

    if (this.audioElement && this.audioElement.src) {
      this.audioElement.volume = this.volume;
      this.audioElement.play().catch(() => {
        this.playSynthesizedAmbient(this.currentTrackId!);
      });
    } else {
      this.playSynthesizedAmbient(this.currentTrackId);
    }
  }

  private pauseCurrent() {
    if (this.audioElement) {
      try {
        this.audioElement.pause();
      } catch (e) {}
    }
    this.stopSynthesizedAmbient();
  }

  public stop() {
    this.pauseCurrent();
    if (this.audioElement) {
      this.audioElement.currentTime = 0;
    }
  }

  /**
   * High-fidelity Web Audio Ambient chords generator
   * Provides immediate, zero-latency musical study drone even if external CDNs are blocked
   */
  private playSynthesizedAmbient(trackId: string) {
    if (this.muted || typeof window === 'undefined') return;

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.synthCtx) {
        this.synthCtx = new AudioCtx();
      }

      if (this.synthCtx.state === 'suspended' && this.isUserInteracted) {
        this.synthCtx.resume();
      }

      this.stopSynthesizedAmbient();

      // Pitch frequencies for ambient chords depending on category
      const rootFreqs: Record<string, number[]> = {
        squad_lofi_focus: [174.61, 220.0, 261.63, 329.63], // Fmaj7
        squad_dark_study: [146.83, 174.61, 220.0, 261.63], // Dm7
        squad_calm_piano: [130.81, 196.0, 246.94, 293.66], // Cmaj9
        squad_cyber_pulse: [110.0, 164.81, 220.0, 277.18], // A chord
        squad_calm_zen: [196.0, 246.94, 293.66, 392.0], // Gmaj
        squad_focus_alpha: [108.0, 116.0, 216.0, 232.0] // Binaural alpha ~8Hz diff
      };

      const freqs = rootFreqs[trackId] || rootFreqs.squad_lofi_focus;

      const gain = this.synthCtx.createGain();
      gain.gain.setValueAtTime(this.volume * 0.08, this.synthCtx.currentTime);
      gain.connect(this.synthCtx.destination);
      this.synthGain = gain;

      this.synthOscillators = freqs.map((freq, i) => {
        const osc = this.synthCtx!.createOscillator();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, this.synthCtx!.currentTime);

        const subGain = this.synthCtx!.createGain();
        subGain.gain.setValueAtTime(0.25, this.synthCtx!.currentTime);

        osc.connect(subGain);
        subGain.connect(gain);
        osc.start();
        return osc;
      });
    } catch (e) {
      // AudioContext not available or blocked
    }
  }

  private stopSynthesizedAmbient() {
    this.synthOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch (e) {}
    });
    this.synthOscillators = [];
  }
}

export const squadSounds = new SquadSoundsPlayer();
