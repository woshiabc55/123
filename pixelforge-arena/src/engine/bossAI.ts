import type { BossConfig } from "@/types/game";
import { rand01, randRange } from "@/utils/pixel";

export type BossState =
  | "idle"
  | "approach"
  | "windup"
  | "strike"
  | "recover"
  | "stagger"
  | "dead";

export interface BossEntity {
  x: number;
  y: number;
  hp: number;
  hpMax: number;
  state: BossState;
  stateTimer: number; // 帧数
  attackCooldown: number; // 帧数
  facing: 1 | -1;
  targetPlayer: 0 | 1; // 0=p1, 1=p2
  hitFlash: number;
}

const STATE_DURATIONS = {
  windup: 24,
  strike: 10,
  recover: 28,
  stagger: 30,
} as const;

const ATTACK_RANGE = 60;
const ATTACK_DAMAGE_BASE = 10;

/** 创建 Boss 实体 */
export function createBoss(cfg: BossConfig, x: number, y: number): BossEntity {
  return {
    x,
    y,
    hp: cfg.hpMax,
    hpMax: cfg.hpMax,
    state: "approach",
    stateTimer: 0,
    attackCooldown: Math.floor(cfg.attackIntervalMs / 16),
    facing: -1,
    targetPlayer: 0,
    hitFlash: 0,
  };
}

/**
 * Boss AI 更新：周期性状态机
 * - approach：朝目标玩家移动
 * - windup：蓄力（红光闪烁）
 * - strike：挥击（在范围内造成伤害）
 * - recover：硬直
 * - stagger：被重击打断
 */
export function updateBoss(
  boss: BossEntity,
  cfg: BossConfig,
  players: { x: number; y: number; alive: boolean }[],
  onStrike: (target: 0 | 1, damage: number) => void,
  groundY: number
): void {
  if (boss.state === "dead") return;
  if (boss.hitFlash > 0) boss.hitFlash -= 1;
  boss.stateTimer += 1;

  // 选择目标：优先活的最近
  const aliveIdx = players
    .map((p, i) => ({ p, i }))
    .filter((o) => o.p.alive);
  if (aliveIdx.length === 0) {
    boss.state = "idle";
    return;
  }
  const target = aliveIdx.reduce((best, cur) => {
    const db = Math.abs(players[best.i].x - boss.x);
    const dc = Math.abs(players[cur.i].x - boss.x);
    return dc < db ? cur : best;
  }, aliveIdx[0]);
  boss.targetPlayer = target.i as 0 | 1;
  const tp = players[boss.targetPlayer];
  boss.facing = tp.x < boss.x ? -1 : 1;

  switch (boss.state) {
    case "idle":
      if (boss.attackCooldown <= 0) boss.state = "approach";
      else boss.attackCooldown -= 1;
      break;
    case "approach": {
      const dx = tp.x - boss.x;
      const dist = Math.abs(dx);
      if (dist < ATTACK_RANGE && boss.attackCooldown <= 0) {
        boss.state = "windup";
        boss.stateTimer = 0;
      } else {
        const dir = dx > 0 ? 1 : -1;
        boss.x += dir * cfg.speed;
        boss.x = Math.max(40, Math.min(920, boss.x));
      }
      if (boss.attackCooldown > 0) boss.attackCooldown -= 1;
      break;
    }
    case "windup":
      if (boss.stateTimer >= STATE_DURATIONS.windup) {
        boss.state = "strike";
        boss.stateTimer = 0;
      }
      break;
    case "strike": {
      // 在 strike 第一帧就结算伤害（避免重复）
      if (boss.stateTimer === 1) {
        const dist = Math.abs(tp.x - boss.x);
        if (dist < ATTACK_RANGE + 10) {
          const dmg = ATTACK_DAMAGE_BASE + cfg.attack + Math.floor(randRange(0, 4));
          onStrike(boss.targetPlayer, dmg);
        }
      }
      if (boss.stateTimer >= STATE_DURATIONS.strike) {
        boss.state = "recover";
        boss.stateTimer = 0;
      }
      break;
    }
    case "recover":
      if (boss.stateTimer >= STATE_DURATIONS.recover) {
        boss.state = "approach";
        boss.stateTimer = 0;
        boss.attackCooldown = Math.floor(cfg.attackIntervalMs / 16) + Math.floor(randRange(0, 30));
      }
      break;
    case "stagger":
      if (boss.stateTimer >= STATE_DURATIONS.stagger) {
        boss.state = "approach";
        boss.stateTimer = 0;
      }
      break;
    default:
      break;
  }

  // 简单垂直约束
  boss.y = groundY;
}

/** 玩家对 Boss 造成伤害 */
export function damageBoss(boss: BossEntity, amount: number): boolean {
  if (boss.state === "dead") return false;
  boss.hp = Math.max(0, boss.hp - amount);
  boss.hitFlash = 6;
  // 有 20% 概率被打断进入 stagger（仅在 windup/strike 之外）
  if (
    boss.state !== "stagger" &&
    boss.state !== "windup" &&
    boss.state !== "strike" &&
    rand01() < 0.2
  ) {
    boss.state = "stagger";
    boss.stateTimer = 0;
  }
  if (boss.hp <= 0) {
    boss.state = "dead";
    return true;
  }
  return false;
}
