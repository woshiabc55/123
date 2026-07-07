import type { Material, PixelParticle, PlayerId } from "@/types/game";
import { MATERIALS } from "@/data/materials";
import { distSq, randRange } from "@/utils/pixel";

const MAX_PARTICLES = 300;
const GRAVITY = 0.25;
const AIR_FRICTION = 0.99;
const BOUNCE = 0.4;
const PICKUP_RADIUS_SQ = 80 * 80;
const MAX_LIFE = 90;
const ATTRACT_ACCEL = 1.4;

let _pid = 1;

function makeId(): number {
  _pid = (_pid + 1) & 0x7fffffff;
  return _pid;
}

/**
 * 像素粒子系统：负责掉落、物理、拾取吸附。
 * 所有粒子都是 1 或 2 像素的方块，按材质着色。
 */
export class ParticleSystem {
  particles: PixelParticle[] = [];
  private groundY = 0;

  setGround(y: number) {
    this.groundY = y;
  }

  clear() {
    this.particles = [];
  }

  count(): number {
    return this.particles.length;
  }

  /** 受击迸溅：少量粒子 */
  emitHit(x: number, y: number, material: Material, count = 4) {
    this.spawnBurst(x, y, material, count, { speedMin: 1, speedMax: 3, upBias: -3 });
  }

  /** 破防：中量粒子 + 闪光 */
  emitGuardBreak(x: number, y: number, material: Material, count = 10) {
    this.spawnBurst(x, y, material, count, { speedMin: 2, speedMax: 5, upBias: -5 });
  }

  /** 装备破碎：大量粒子 + 闪光 */
  emitBreak(x: number, y: number, material: Material, count = 22) {
    this.spawnBurst(x, y, material, count, { speedMin: 2, speedMax: 6, upBias: -6, flash: true });
  }

  /** 击杀 Boss：爆裂全屏 */
  emitBossDeath(cx: number, cy: number) {
    const materials: Material[] = ["iron", "steel", "mithril"];
    for (let i = 0; i < 60; i++) {
      const m = materials[i % 3];
      this.spawnBurst(
        cx + randRange(-30, 30),
        cy + randRange(-20, 20),
        m,
        1,
        { speedMin: 3, speedMax: 8, upBias: -7, flash: i % 6 === 0 }
      );
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    material: Material,
    count: number,
    opts: {
      speedMin: number;
      speedMax: number;
      upBias: number;
      flash?: boolean;
    }
  ) {
    const cfg = MATERIALS[material];
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) {
        // 移除最旧的一个
        this.particles.shift();
      }
      const angle = randRange(0, Math.PI * 2);
      const speed = randRange(opts.speedMin, opts.speedMax);
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed * 0.4 + opts.upBias;
      const flashColor = opts.flash && Math.random() < 0.3 ? "#ffffff" : cfg.fragmentColor;
      this.particles.push({
        id: makeId(),
        x,
        y,
        vx,
        vy,
        size: Math.random() < 0.7 ? 1 : 2,
        color: flashColor,
        life: MAX_LIFE,
        maxLife: MAX_LIFE,
        material,
        state: "fly",
      });
    }
  }

  /** 主更新：物理 + 拾取吸附 */
  update(players: { id: PlayerId; x: number; y: number; alive: boolean }[]) {
    const alive = players.filter((p) => p.alive);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      // 寿命衰减
      p.life -= 1;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      // 拾取吸附
      if (p.state !== "attract") {
        for (const pl of alive) {
          if (distSq(p.x, p.y, pl.x, pl.y) < PICKUP_RADIUS_SQ) {
            p.state = "attract";
            p.target = pl.id;
            break;
          }
        }
      }
      if (p.state === "attract" && p.target) {
        const tgt = alive.find((pl) => pl.id === p.target);
        if (!tgt) {
          // 目标死亡，恢复飞行
          p.state = "bounce";
        } else {
          const dx = tgt.x - p.x;
          const dy = tgt.y - p.y;
          const len = Math.hypot(dx, dy) || 1;
          p.vx += (dx / len) * ATTRACT_ACCEL;
          p.vy += (dy / len) * ATTRACT_ACCEL;
          p.vx *= 0.9;
          p.vy *= 0.9;
          if (len < 8) {
            // 拾取成功
            this.particles.splice(i, 1);
            continue;
          }
        }
      } else {
        // 重力 + 空气阻力
        p.vy += GRAVITY;
        p.vx *= AIR_FRICTION;
        // 地面反弹
        if (p.y + p.size >= this.groundY) {
          p.y = this.groundY - p.size;
          if (p.vy > 0) {
            p.vy = -p.vy * BOUNCE;
            p.vx *= 0.7;
            if (Math.abs(p.vy) < 0.5) {
              p.vy = 0;
              p.state = "bounce";
            }
          }
        }
      }
      p.x += p.vx;
      p.y += p.vy;
    }
  }

  /** 渲染：在已有 ctx 上叠加绘制粒子 */
  render(ctx: CanvasRenderingContext2D) {
    for (const p of this.particles) {
      const alpha = p.state === "attract" ? 1 : Math.min(1, p.life / 30);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      const s = p.size;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), s, s);
      // 高光：让 2x2 粒子有质感
      if (s === 2) {
        ctx.fillStyle = "rgba(255,255,255,0.4)";
        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  /** 结算时把残留在场的粒子按材质统计 */
  collectRemaining(): { iron: number; steel: number; mithril: number } {
    const out = { iron: 0, steel: 0, mithril: 0 };
    for (const p of this.particles) {
      // 每 6 个粒子折算 1 碎片
      out[p.material] += 1 / 6;
    }
    // 加上拾取过程中已经计入的（拾取时已 emitPickup 回调），这里只统计残留
    return {
      iron: Math.floor(out.iron),
      steel: Math.floor(out.steel),
      mithril: Math.floor(out.mithril),
    };
  }
}
