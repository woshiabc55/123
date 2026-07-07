import type { Material } from "@/types/game";

export interface MaterialConfig {
  id: Material;
  label: string;
  cn: string;
  color: string;
  glow: string;
  border: string;
  durabilityMul: number;
  attackMul: number;
  defenseMul: number;
  forgeCost: number;
  fragmentColor: string;
  description: string;
}

export const MATERIALS: Record<Material, MaterialConfig> = {
  iron: {
    id: "iron",
    label: "IRON",
    cn: "铁",
    color: "#8b5e3c",
    glow: "#c08a5e",
    border: "#5a3d28",
    durabilityMul: 1.0,
    attackMul: 1.0,
    defenseMul: 1.0,
    forgeCost: 5,
    fragmentColor: "#8b5e3c",
    description: "易得却易碎。新手首选的入门材质。",
  },
  steel: {
    id: "steel",
    label: "STEEL",
    cn: "钢",
    color: "#6b7280",
    glow: "#9ca3af",
    border: "#3f4651",
    durabilityMul: 1.4,
    attackMul: 1.1,
    defenseMul: 1.2,
    forgeCost: 5,
    fragmentColor: "#6b7280",
    description: "锻造工艺成熟，攻防均衡且耐久较高。",
  },
  mithril: {
    id: "mithril",
    label: "MITHRIL",
    cn: "秘银",
    color: "#3ad6c2",
    glow: "#7cf2e4",
    border: "#1e8a7c",
    durabilityMul: 2.0,
    attackMul: 1.3,
    defenseMul: 1.4,
    forgeCost: 5,
    fragmentColor: "#3ad6c2",
    description: "稀世神料，耐久与攻防远胜凡铁。",
  },
};

export const MATERIAL_ORDER: Material[] = ["iron", "steel", "mithril"];

/** 调色板：16 色，按色相分布便于绘制像素装备 */
export const PALETTE: string[] = [
  "", // 透明（橡皮擦）
  "#070709",
  "#1c1c28",
  "#3a3a4a",
  "#6b7280",
  "#9ca3af",
  "#e8e8f0",
  "#ffffff",
  "#8b5e3c",
  "#c08a5e",
  "#ffd54a",
  "#ff7a18",
  "#ff3b5c",
  "#7cff6b",
  "#3ad6c2",
  "#7cf2e4",
];

/** 属性分配总点数上限（不含材质加成） */
export const STAT_POINT_BUDGET = 20;
export const STAT_MIN = 1;
export const STAT_MAX = 12;

/** 玩家基础血量 */
export const PLAYER_BASE_HP = 120;

/** 锻造时根据材质与属性计算耐久上限 */
export function computeDurabilityMax(
  base: number,
  material: Material
): number {
  return Math.round(base * MATERIALS[material].durabilityMul);
}

/** 总点数计算（用于平衡校验） */
export function totalStatCost(stats: {
  attack: number;
  defense: number;
  durabilityMax: number;
  weight: number;
}): number {
  return stats.attack + stats.defense + stats.durabilityMax + stats.weight;
}
