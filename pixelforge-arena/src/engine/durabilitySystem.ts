import type { Equipment, Material } from "@/types/game";
import { MATERIALS } from "@/data/materials";

/**
 * 耐久度规则：
 * - 玩家普通攻击：自身武器 -1
 * - 玩家受击：护甲 -2（无护甲扣血）
 * - 玩家破防：所有装备 -3
 * - 耐久归零：破碎，掉落 50% 锻造成本的碎片
 */

export interface DurabilityEvent {
  type: "weaponUse" | "armorHit" | "guardBreak" | "broken";
  player: "p1" | "p2";
  slot?: "weapon" | "armor" | "accessory";
  material?: Material;
  fragmentsDropped?: { iron: number; steel: number; mithril: number };
}

export interface DurabilityResult {
  equipment: (Equipment | null)[];
  events: DurabilityEvent[];
  fragmentsDropped: { iron: number; steel: number; mithril: number };
  brokenCount: number;
}

function emptyFragments() {
  return { iron: 0, steel: 0, mithril: 0 };
}

/** 玩家攻击时调用：武器 -1 */
export function onWeaponAttack(eqs: (Equipment | null)[]): DurabilityResult {
  const events: DurabilityEvent[] = [];
  const fragments = emptyFragments();
  let broken = 0;
  const next = eqs.map((e) => {
    if (!e || e.slot !== "weapon") return e;
    const durability = Math.max(0, e.durability - 1);
    if (durability <= 0) {
      const drop = Math.floor(MATERIALS[e.material].forgeCost * 0.5);
      fragments[e.material] += drop;
      broken += 1;
      events.push({
        type: "broken",
        player: "p1",
        slot: "weapon",
        material: e.material,
        fragmentsDropped: { ...emptyFragments(), [e.material]: drop },
      });
      return null;
    }
    return { ...e, durability };
  });
  if (broken === 0) {
    events.push({ type: "weaponUse", player: "p1", slot: "weapon" });
  }
  return { equipment: next, events, fragmentsDropped: fragments, brokenCount: broken };
}

/** 玩家受击：护甲 -2，无护甲返回伤害穿透 */
export function onPlayerHit(eqs: (Equipment | null)[]): {
  equipment: (Equipment | null)[];
  events: DurabilityEvent[];
  fragmentsDropped: { iron: number; steel: number; mithril: number };
  brokenCount: number;
  damagePassthrough: number;
} {
  const events: DurabilityEvent[] = [];
  const fragments = emptyFragments();
  let broken = 0;
  let armor = eqs.find((e) => e && e.slot === "armor");
  const next = eqs.map((e) => {
    if (!e || e.slot !== "armor") return e;
    const durability = Math.max(0, e.durability - 2);
    if (durability <= 0) {
      const drop = Math.floor(MATERIALS[e.material].forgeCost * 0.5);
      fragments[e.material] += drop;
      broken += 1;
      events.push({
        type: "broken",
        player: "p1",
        slot: "armor",
        material: e.material,
        fragmentsDropped: { ...emptyFragments(), [e.material]: drop },
      });
      return null;
    }
    return { ...e, durability };
  });
  if (!armor) {
    events.push({ type: "armorHit", player: "p1", slot: "armor" });
  }
  return {
    equipment: next,
    events,
    fragmentsDropped: fragments,
    brokenCount: broken,
    damagePassthrough: armor ? 0 : 1,
  };
}

/** 破防：所有装备 -3 */
export function onGuardBreak(eqs: (Equipment | null)[]): DurabilityResult {
  const events: DurabilityEvent[] = [];
  const fragments = emptyFragments();
  let broken = 0;
  const next = eqs.map((e) => {
    if (!e) return e;
    const durability = Math.max(0, e.durability - 3);
    if (durability <= 0) {
      const drop = Math.floor(MATERIALS[e.material].forgeCost * 0.5);
      fragments[e.material] += drop;
      broken += 1;
      events.push({
        type: "broken",
        player: "p1",
        slot: e.slot,
        material: e.material,
        fragmentsDropped: { ...emptyFragments(), [e.material]: drop },
      });
      return null;
    }
    return { ...e, durability };
  });
  if (broken === 0) {
    events.push({ type: "guardBreak", player: "p1" });
  }
  return { equipment: next, events, fragmentsDropped: fragments, brokenCount: broken };
}

/** 计算玩家总防御（装备防御之和） */
export function computeDefense(eqs: (Equipment | null)[]): number {
  return eqs.reduce((sum, e) => sum + (e ? e.stats.defense : 0), 0);
}

/** 计算玩家总攻击 */
export function computeAttack(eqs: (Equipment | null)[]): number {
  const weapon = eqs.find((e) => e && e.slot === "weapon");
  return weapon ? weapon.stats.attack : 1;
}
