class SoundEngine {
  private ctx: AudioContext | null = null;
  private _enabled = true;

  get enabled(): boolean {
    return this._enabled;
  }

  toggle(): boolean {
    this._enabled = !this._enabled;
    return this._enabled;
  }

  private ensure(): AudioContext | null {
    if (!this._enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.15, slideTo: number | null = null): void {
    const c = this.ensure();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) {
      o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), c.currentTime + dur);
    }
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  }

  bounce(): void {
    this.tone(135, 0.08, 'triangle', 0.14, 65);
  }

  squeak(): void {
    this.tone(1650, 0.06, 'sine', 0.06, 2200);
  }

  swish(): void {
    this.tone(520, 0.12, 'sine', 0.12, 880);
    setTimeout(() => this.tone(920, 0.14, 'triangle', 0.1, 620), 45);
  }

  clank(): void {
    this.tone(240, 0.14, 'square', 0.1, 130);
  }

  dunk(): void {
    this.tone(110, 0.28, 'sawtooth', 0.24, 38);
    this.tone(180, 0.18, 'triangle', 0.2, 55);
  }

  block(): void {
    this.tone(300, 0.12, 'sawtooth', 0.18, 95);
  }

  whistle(): void {
    this.tone(2450, 0.22, 'sine', 0.12, 2320);
    setTimeout(() => this.tone(2500, 0.18, 'sine', 0.12, 2200), 110);
  }

  ankle(): void {
    this.tone(420, 0.16, 'triangle', 0.16, 170);
    setTimeout(() => this.tone(680, 0.18, 'sine', 0.14, 980), 80);
  }

  green(): void {
    this.tone(660, 0.09, 'sine', 0.12);
    setTimeout(() => this.tone(990, 0.16, 'sine', 0.14), 60);
  }

  buzzer(): void {
    this.tone(140, 0.75, 'sawtooth', 0.22, 118);
  }
}

export const Sound = new SoundEngine();
