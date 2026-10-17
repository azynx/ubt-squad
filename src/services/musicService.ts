export const SQUAD_SOUNDS_CATALOG = [
  { id: 'focus_flow', title: 'Deep Focus', category: 'Lofi' },
  { id: 'epic_quest', title: 'Quest Ambient', category: 'Epic' },
  { id: 'cyber_calm', title: 'Cyber Calm', category: 'Synth' }
];

class SquadSounds {
  private muted = true;
  private listeners: (() => void)[] = [];

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    this.notify();
  }

  getTrackById(_id?: string) {
    return null;
  }

  subscribe(fn: () => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }

  notify() {
    this.listeners.forEach(l => l());
  }

  stop() {}

  playTrackForPost(_trackId?: string) {}
}

export const squadSounds = new SquadSounds();
