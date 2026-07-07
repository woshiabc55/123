/**
 * 8-bit 音效合成器：用 Web Audio API 直接合成方波 / 三角波，避免音频文件加载
 */
type SfxName =
  | "attack"
  | "hit"
  | "block"
  | "break"
  | "pickup"
  | "bossHit"
  | "bossDeath"
  | "menuMove"
  | "menuSelect"
  | "victory"
  | "defeat";

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  enabled = true;

  private ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.18;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /** 在首次用户交互后调用，解锁音频上下文 */
  unlock() {
    this.ensure();
  }

  setEnabled(v: boolean) {
    this.enabled = v;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = "square",
    gain = 0.5,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.ensure();
    if (!ctx || !this.master || !this.enabled) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, slideTo),
        t0 + duration
      );
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  private noise(duration: number, gain = 0.3, delay = 0) {
    const ctx = this.ensure();
    if (!ctx || !this.master || !this.enabled) return;
    const t0 = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.value = gain;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 800;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t0);
  }

  play(name: SfxName) {
    switch (name) {
      case "attack":
        this.tone(420, 0.06, "square", 0.4, 0, 660);
        this.tone(880, 0.05, "square", 0.25, 0.04);
        break;
      case "hit":
        this.tone(180, 0.1, "square", 0.5, 0, 90);
        this.noise(0.08, 0.2);
        break;
      case "block":
        this.tone(330, 0.08, "triangle", 0.4);
        this.tone(220, 0.1, "square", 0.2, 0.04);
        break;
      case "break":
        this.tone(140, 0.25, "sawtooth", 0.5, 0, 60);
        this.noise(0.25, 0.4);
        this.tone(80, 0.2, "square", 0.3, 0.05);
        break;
      case "pickup":
        this.tone(880, 0.04, "square", 0.3);
        this.tone(1320, 0.06, "square", 0.25, 0.04);
        break;
      case "bossHit":
        this.tone(260, 0.08, "square", 0.4, 0, 180);
        this.noise(0.06, 0.2);
        break;
      case "bossDeath":
        [660, 520, 392, 261, 196].forEach((f, i) =>
          this.tone(f, 0.18, "square", 0.4, i * 0.1)
        );
        this.noise(0.4, 0.3, 0.4);
        break;
      case "menuMove":
        this.tone(660, 0.03, "square", 0.2);
        break;
      case "menuSelect":
        this.tone(523, 0.05, "square", 0.3);
        this.tone(784, 0.06, "square", 0.25, 0.04);
        break;
      case "victory":
        [523, 659, 784, 1046].forEach((f, i) =>
          this.tone(f, 0.18, "square", 0.4, i * 0.12)
        );
        break;
      case "defeat":
        [392, 311, 261, 196].forEach((f, i) =>
          this.tone(f, 0.22, "sawtooth", 0.4, i * 0.14)
        );
        break;
    }
  }
}

export const audio = new AudioEngine();
