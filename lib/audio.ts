type AudioContextConstructor = typeof AudioContext;

interface WebkitAudioWindow extends Window {
  webkitAudioContext?: AudioContextConstructor;
}

const STAR_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66] as const;
const CHIME_NOTES = [523.25, 659.25, 783.99, 1046.5, 1318.51] as const;

const BIRTHDAY_NOTES = [
  { f: 261.63, t: 0.0, d: 0.35 },
  { f: 261.63, t: 0.35, d: 0.25 },
  { f: 293.66, t: 0.65, d: 0.55 },
  { f: 261.63, t: 1.25, d: 0.55 },
  { f: 349.23, t: 1.85, d: 0.55 },
  { f: 329.63, t: 2.45, d: 1.0 },
  { f: 261.63, t: 3.6, d: 0.35 },
  { f: 261.63, t: 3.95, d: 0.25 },
  { f: 293.66, t: 4.25, d: 0.55 },
  { f: 261.63, t: 4.85, d: 0.55 },
  { f: 392.0, t: 5.45, d: 0.55 },
  { f: 349.23, t: 6.05, d: 1.0 },
] as const;

/** Tiny Web Audio synth: harp notes, a chime cascade and a music-box melody. */
export class CelestialAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = true;

  get isMuted(): boolean {
    return this.muted;
  }

  setEnabled(enabled: boolean): void {
    if (enabled) this.ensureContext();
    this.muted = !enabled;
  }

  private ensureContext(): void {
    if (!this.ctx) {
      const Ctor: AudioContextConstructor | undefined =
        window.AudioContext || (window as WebkitAudioWindow).webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
  }

  private playNote(freq: number, delay: number, duration: number, type: OscillatorType, peak: number): void {
    if (this.muted || !this.ctx) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  }

  playStarHarp(starIndex: number): void {
    const freq = STAR_SCALE[starIndex % STAR_SCALE.length] ?? STAR_SCALE[0];
    this.playNote(freq, 0, 1.1, 'sine', 0.14);
    this.playNote(freq * 1.5, 0.06, 0.9, 'triangle', 0.05);
  }

  playChimeCascade(): void {
    CHIME_NOTES.forEach((freq, i) => this.playNote(freq, i * 0.065, 0.95, 'sine', 0.11));
  }

  playBirthdayMusicBox(): void {
    BIRTHDAY_NOTES.forEach((note) => {
      this.playNote(note.f, note.t, note.d + 0.35, 'triangle', 0.13);
      this.playNote(note.f * 2, note.t, note.d + 0.25, 'sine', 0.05);
    });
  }
}
