// Web Audio API 封装：FFT 频谱分析 + 音频图管理
// 不直接依赖 DOM audio 元素状态，由外部 PlayerPanel 管理

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private freqData: Uint8Array | null = null;
  private timeData: Uint8Array | null = null;
  private attachedElement: HTMLAudioElement | null = null;

  fftSize = 1024;

  /** 首次播放时初始化（必须在用户交互后） */
  ensureContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = this.fftSize;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.timeData = new Uint8Array(this.analyser.frequencyBinCount);
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 0.8;
      this.analyser.connect(this.gainNode);
      this.gainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /** 将 audio 元素接入音频图（仅一次） */
  attach(audio: HTMLAudioElement) {
    this.ensureContext();
    if (this.attachedElement === audio) return;
    if (this.source) {
      try {
        this.source.disconnect();
      } catch {
        /* noop */
      }
    }
    this.source = this.ctx!.createMediaElementSource(audio);
    this.source.connect(this.analyser!);
    this.attachedElement = audio;
  }

  setVolume(v: number) {
    if (this.gainNode) this.gainNode.gain.value = v;
  }

  /** 返回最新频谱（FrequencyBinCount 长度）。无音频时返回 null。 */
  getFrequencyData(): Uint8Array | null {
    if (!this.analyser || !this.freqData) return null;
    this.analyser.getByteFrequencyData(this.freqData);
    return this.freqData;
  }

  getTimeData(): Uint8Array | null {
    if (!this.analyser || !this.timeData) return null;
    this.analyser.getByteTimeDomainData(this.timeData);
    return this.timeData;
  }

  dispose() {
    try {
      this.source?.disconnect();
      this.analyser?.disconnect();
      this.gainNode?.disconnect();
    } catch {
      /* noop */
    }
    this.source = null;
    this.analyser = null;
    this.gainNode = null;
    this.freqData = null;
    this.timeData = null;
    this.attachedElement = null;
    if (this.ctx && this.ctx.state !== "closed") {
      void this.ctx.close();
    }
    this.ctx = null;
  }
}

// 全局单例（React 组件共享）
export const audioEngine = new AudioEngine();
