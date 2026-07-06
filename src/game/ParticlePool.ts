import Phaser from "phaser";

// ===== 粒子 emitter 池（v2-05 性能优化） =====
// 复用同调色板的 emitter，避免每次攻击/死亡都新建+销毁造成 GC 抖动。
interface PoolEntry {
  emitter: Phaser.GameObjects.Particles.ParticleEmitter;
  busy: boolean;
  releaseAt: number;
}

export class ParticlePool {
  private scene: Phaser.Scene;
  private layer: Phaser.GameObjects.Container;
  private pools: Map<string, PoolEntry[]> = new Map();
  private readonly MAX_PER_KEY = 8;

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Container) {
    this.scene = scene;
    this.layer = layer;
  }

  // 在 (x,y) 触发一次粒子爆发
  burst(
    x: number,
    y: number,
    textureKey: string,
    count: number,
    config: Partial<Phaser.Types.GameObjects.Particles.ParticleEmitterConfig> = {}
  ): void {
    const entry = this.acquire(textureKey, config);
    const e = entry.emitter;
    e.setPosition(x, y);
    e.setConfig({
      speed: { min: 60, max: 200 },
      lifespan: 500,
      scale: { start: 0.7, end: 0 },
      alpha: { start: 1, end: 0 },
      blendMode: "ADD",
      quantity: count,
      emitting: false,
      ...config,
    });
    e.explode(count);
    entry.busy = true;
    entry.releaseAt = this.scene.time.now + 700;
  }

  private acquire(
    textureKey: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _config: Partial<Phaser.Types.GameObjects.Particles.ParticleEmitterConfig>
  ): PoolEntry {
    let arr = this.pools.get(textureKey);
    if (!arr) {
      arr = [];
      this.pools.set(textureKey, arr);
    }
    // 找空闲的
    const now = this.scene.time.now;
    for (const entry of arr) {
      if (!entry.busy || entry.releaseAt <= now) {
        entry.busy = false;
        return entry;
      }
    }
    // 池未满则新建
    if (arr.length < this.MAX_PER_KEY) {
      const emitter = this.scene.add.particles(0, 0, textureKey, {
        quantity: 1,
        emitting: false,
      });
      this.layer.add(emitter);
      const entry: PoolEntry = { emitter, busy: false, releaseAt: 0 };
      arr.push(entry);
      return entry;
    }
    // 池满：复用最早释放的（兜底）
    let oldest = arr[0];
    for (const entry of arr) {
      if (entry.releaseAt < oldest.releaseAt) oldest = entry;
    }
    oldest.busy = false;
    return oldest;
  }

  // 场景销毁时清理
  destroy(): void {
    this.pools.forEach((arr) => arr.forEach((e) => e.emitter.destroy()));
    this.pools.clear();
  }
}
