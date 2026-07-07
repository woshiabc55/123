import type { Equipment, PlayerId } from "@/types/game";
import { drawPixelDesign } from "@/utils/pixel";
import {
  computeAttack,
  computeDefense,
  onGuardBreak,
  onPlayerHit,
  onWeaponAttack,
} from "@/engine/durabilitySystem";
import type { ParticleSystem } from "@/engine/particleSystem";

const PLAYER_W = 18;
const PLAYER_H = 36;
const MOVE_SPEED = 2.4;
const DODGE_SPEED = 5.5;
const DODGE_FRAMES = 12;
const ATTACK_REACH = 36;
const ATTACK_COOLDOWN = 24;
const BLOCK_ACTIVE = 16;
const INVULN_AFTER_HIT = 28;

export interface PlayerSnapshot {
  x: number;
  y: number;
  hp: number;
  hpMax: number;
  alive: boolean;
  facing: 1 | -1;
  state: PlayerVisualState;
  attackCooldown: number;
  invuln: number;
  blockTimer: number;
  dodgeTimer: number;
  hitFlash: number;
}

export type PlayerVisualState =
  | "idle"
  | "walk"
  | "attack"
  | "block"
  | "dodge"
  | "hurt"
  | "dead";

export interface PlayerInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  attack: boolean;
  block: boolean;
  dodge: boolean;
  attackPressed: boolean;
  dodgePressed: boolean;
}

export class Player {
  id: PlayerId;
  x: number;
  y: number;
  hp: number;
  hpMax: number;
  facing: 1 | -1 = 1;
  state: PlayerVisualState = "idle";
  attackCooldown = 0;
  blockTimer = 0;
  dodgeTimer = 0;
  invuln = 0;
  hitFlash = 0;
  walkPhase = 0;
  attackFrame = 0;
  equipments: (Equipment | null)[];
  color: string;
  accent: string;
  private particles: ParticleSystem;
  onAttackHit: (target: { x: number; y: number }, dmg: number) => void;

  constructor(opts: {
    id: PlayerId;
    x: number;
    y: number;
    hpMax: number;
    equipments: (Equipment | null)[];
    color: string;
    accent: string;
    particles: ParticleSystem;
    onAttackHit: (target: { x: number; y: number }, dmg: number) => void;
  }) {
    this.id = opts.id;
    this.x = opts.x;
    this.y = opts.y;
    this.hp = opts.hpMax;
    this.hpMax = opts.hpMax;
    this.equipments = opts.equipments;
    this.color = opts.color;
    this.accent = opts.accent;
    this.particles = opts.particles;
    this.onAttackHit = opts.onAttackHit;
  }

  get alive(): boolean {
    return this.hp > 0;
  }

  get width() {
    return PLAYER_W;
  }
  get height() {
    return PLAYER_H;
  }

  snapshot(): PlayerSnapshot {
    return {
      x: this.x,
      y: this.y,
      hp: this.hp,
      hpMax: this.hpMax,
      alive: this.alive,
      facing: this.facing,
      state: this.state,
      attackCooldown: this.attackCooldown,
      invuln: this.invuln,
      blockTimer: this.blockTimer,
      dodgeTimer: this.dodgeTimer,
      hitFlash: this.hitFlash,
    };
  }

  update(input: PlayerInput, groundY: number, arenaW: number, bossAlive: boolean) {
    if (!this.alive) {
      this.state = "dead";
      return;
    }
    if (this.hitFlash > 0) this.hitFlash -= 1;
    if (this.invuln > 0) this.invuln -= 1;
    if (this.attackCooldown > 0) this.attackCooldown -= 1;
    if (this.blockTimer > 0) this.blockTimer -= 1;
    if (this.dodgeTimer > 0) this.dodgeTimer -= 1;
    if (this.attackFrame > 0) this.attackFrame -= 1;

    this.y = groundY;
    let moving = false;

    // 闪避（边沿触发）
    if (input.dodgePressed && this.dodgeTimer <= 0 && this.state !== "attack") {
      this.dodgeTimer = DODGE_FRAMES;
      this.invuln = DODGE_FRAMES + 4;
      this.state = "dodge";
    }

    if (this.dodgeTimer > 0) {
      const dir = input.left ? -1 : input.right ? 1 : this.facing;
      this.x += dir * DODGE_SPEED;
      moving = true;
    } else {
      // 普通移动
      if (input.left) {
        this.x -= MOVE_SPEED;
        this.facing = -1;
        moving = true;
      } else if (input.right) {
        this.x += MOVE_SPEED;
        this.facing = 1;
        moving = true;
      }
      // 防御
      if (input.block && this.state !== "attack") {
        this.blockTimer = BLOCK_ACTIVE;
        this.state = "block";
      } else if (this.state === "block" && !input.block) {
        this.state = "idle";
      }
      // 攻击（边沿触发）
      if (
        input.attackPressed &&
        this.attackCooldown <= 0 &&
        this.state !== "block" &&
        bossAlive
      ) {
        this.state = "attack";
        this.attackFrame = 10;
        this.attackCooldown = ATTACK_COOLDOWN;
        this.tryAttack();
      }
    }

    // 边界
    this.x = Math.max(20, Math.min(arenaW - 20, this.x));

    // 状态切换
    if (this.attackFrame <= 0 && this.dodgeTimer <= 0) {
      if (this.blockTimer > 0) {
        this.state = "block";
      } else if (moving) {
        this.state = "walk";
        this.walkPhase = (this.walkPhase + 0.2) % 4;
      } else {
        this.state = "idle";
      }
    }
  }

  private tryAttack() {
    // 武器损耗 + 攻击判定
    const atk = computeAttack(this.equipments);
    const result = onWeaponAttack(this.equipments);
    this.equipments = result.equipment;
    if (result.fragmentsDropped) {
      const mat = this.equipments.find((e) => e)?.material ?? "iron";
      // 仅当破碎时迸溅
      if (result.brokenCount > 0) {
        const brokenMat = mat;
        this.particles.emitBreak(this.x + this.facing * 12, this.y - 20, brokenMat, 18);
      }
    }
    // 命中判定：判定在调用方通过 onAttackHit 完成
    this.onAttackHit({ x: this.x + this.facing * ATTACK_REACH, y: this.y - 18 }, atk);
  }

  /** 受击：由 Boss 攻击结算调用 */
  takeHit(damage: number): { blocked: boolean; guardBroken: boolean } {
    if (!this.alive || this.invuln > 0) {
      return { blocked: false, guardBroken: false };
    }
    const blocking = this.state === "block" && this.blockTimer > 0;
    const defense = computeDefense(this.equipments);
    const reduced = Math.max(1, damage - Math.floor(defense * 0.5));

    if (blocking) {
      // 格挡：伤害减半，护甲损耗正常
      const result = onPlayerHit(this.equipments);
      this.equipments = result.equipment;
      const halfDmg = Math.max(1, Math.floor(reduced * 0.4));
      this.hp = Math.max(0, this.hp - halfDmg);
      this.invuln = INVULN_AFTER_HIT;
      this.hitFlash = 6;
      this.state = "hurt";
      // 持续格挡下若被打空血则视为破防
      if (this.hp > 0 && result.brokenCount === 0) {
        this.particles.emitHit(this.x, this.y - 20, "iron", 4);
      }
      return { blocked: true, guardBroken: false };
    }

    // 普通受击
    const result = onPlayerHit(this.equipments);
    this.equipments = result.equipment;
    this.hp = Math.max(0, this.hp - reduced);
    this.invuln = INVULN_AFTER_HIT;
    this.hitFlash = 8;
    this.state = "hurt";
    if (result.brokenCount > 0) {
      const brokenMat = "iron";
      this.particles.emitBreak(this.x, this.y - 20, brokenMat, 14);
    } else {
      this.particles.emitHit(this.x, this.y - 20, "iron", 5);
    }
    // HP 过低时进入破防状态：所有装备额外 -3
    if (this.hp > 0 && this.hp <= this.hpMax * 0.25) {
      const gb = onGuardBreak(this.equipments);
      this.equipments = gb.equipment;
      this.particles.emitGuardBreak(this.x, this.y - 20, "iron", 8);
      return { blocked: false, guardBroken: true };
    }
    return { blocked: false, guardBroken: false };
  }

  /** 渲染：像素小人 + 装备像素图标 */
  render(ctx: CanvasRenderingContext2D) {
    const x = Math.floor(this.x);
    const y = Math.floor(this.y);
    if (!this.alive) {
      // 倒地：横躺
      ctx.fillStyle = this.color;
      ctx.fillRect(x - 14, y - 6, 28, 6);
      ctx.fillStyle = "#1c1c28";
      ctx.fillRect(x - 14, y - 6, 28, 1);
      return;
    }

    const flash = this.hitFlash > 0 && this.hitFlash % 4 < 2;
    const dodgeAlpha = this.dodgeTimer > 0 ? 0.55 : 1;
    ctx.globalAlpha = dodgeAlpha;

    // 阴影
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(x - 8, y, 16, 2);

    // 身体（色块化像素人）
    const body = flash ? "#ffffff" : this.color;
    const accent = flash ? "#ffffff" : this.accent;
    // 头
    ctx.fillStyle = body;
    ctx.fillRect(x - 4, y - 30, 8, 8);
    // 眼睛
    ctx.fillStyle = "#070709";
    ctx.fillRect(x - 3 + (this.facing > 0 ? 3 : 0), y - 27, 1, 2);
    ctx.fillRect(x - 1 + (this.facing > 0 ? 3 : 0), y - 27, 1, 2);
    // 身体
    ctx.fillStyle = body;
    ctx.fillRect(x - 6, y - 22, 12, 14);
    // 装备护甲纹理
    ctx.fillStyle = accent;
    ctx.fillRect(x - 6, y - 22, 12, 3);
    // 腿
    ctx.fillStyle = "#1c1c28";
    const legOffset = this.state === "walk" ? Math.floor(this.walkPhase) % 2 === 0 ? 1 : -1 : 0;
    ctx.fillRect(x - 5, y - 8, 4, 8);
    ctx.fillRect(x + 1, y - 8, 4, 8);
    if (this.state === "walk") {
      ctx.fillRect(x - 5 + legOffset, y - 8, 4, 8);
    }

    // 武器：根据装备像素设计绘制
    const weapon = this.equipments.find((e) => e && e.slot === "weapon");
    if (weapon) {
      const wx = this.facing > 0 ? x + 6 : x - 14;
      const wy = y - 22;
      drawPixelDesign(ctx, weapon.design, wx, wy, 1.5);
    }

    // 攻击挥砍弧
    if (this.state === "attack" && this.attackFrame > 4) {
      ctx.strokeStyle = this.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const arcX = x + this.facing * 18;
      ctx.arc(arcX, y - 18, 14, this.facing > 0 ? -Math.PI / 2 : Math.PI / 2, this.facing > 0 ? Math.PI / 3 : -Math.PI / 3, this.facing < 0);
      ctx.stroke();
    }

    // 格挡盾
    if (this.state === "block") {
      ctx.fillStyle = "rgba(58,214,194,0.45)";
      const sx = this.facing > 0 ? x + 8 : x - 16;
      ctx.fillRect(sx, y - 28, 8, 22);
      ctx.strokeStyle = "#3ad6c2";
      ctx.lineWidth = 1;
      ctx.strokeRect(sx, y - 28, 8, 22);
    }

    // 闪避拖影
    if (this.dodgeTimer > 0) {
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = this.accent;
      ctx.fillRect(x - this.facing * 8 - 4, y - 30, 8, 22);
    }
    ctx.globalAlpha = 1;
  }
}

export const PLAYER_DIMS = { w: PLAYER_W, h: PLAYER_H, attackReach: ATTACK_REACH };
