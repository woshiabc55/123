// 像素锻造竞技场 · 核心类型定义

export type Material = "iron" | "steel" | "mithril";

export type EquipmentSlot = "weapon" | "armor" | "accessory";

export type PlayerId = "p1" | "p2";

/** 8x8 像素设计，颜色码二维数组；空字符串表示透明 */
export type PixelGrid = string[][];

export interface PixelDesign {
  grid: PixelGrid;
  size: 8;
}

export interface EquipmentStats {
  attack: number;
  defense: number;
  durabilityMax: number;
  weight: number;
}

export interface Equipment {
  id: string;
  slot: EquipmentSlot;
  name: string;
  material: Material;
  design: PixelDesign;
  stats: EquipmentStats;
  durability: number;
}

export interface FragmentBag {
  iron: number;
  steel: number;
  mithril: number;
}

export interface PlayerLoadout {
  hp: number;
  hpMax: number;
  equipments: (Equipment | null)[]; // 长度 3: weapon / armor / accessory
}

export interface PixelParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: 1 | 2;
  color: string;
  life: number;
  maxLife: number;
  material: Material;
  state: "fly" | "bounce" | "attract";
  target?: PlayerId;
}

export interface BossConfig {
  id: string;
  name: string;
  hpMax: number;
  attack: number;
  speed: number;
  attackIntervalMs: number;
  color: string;
  accent: string;
  patternCount: number;
}

export interface BattleResultEquipment {
  slot: EquipmentSlot;
  name: string;
  material: Material;
  design: PixelDesign;
  durabilityBefore: number;
  durabilityAfter: number;
  durabilityMax: number;
  broken: boolean;
}

export interface BattleResult {
  victory: boolean;
  bossName: string;
  durationFrames: number;
  players: {
    p1: BattleResultEquipment[];
    p2: BattleResultEquipment[];
  };
  recoveredFragments: FragmentBag;
}

export const EMPTY_GRID: PixelGrid = Array.from({ length: 8 }, () =>
  Array.from({ length: 8 }, () => "")
);

export function createEmptyDesign(): PixelDesign {
  return { grid: EMPTY_GRID.map((row) => [...row]), size: 8 };
}
