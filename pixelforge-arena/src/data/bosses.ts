import type { BossConfig } from "@/types/game";

/** Boss 序列：每击败一个解锁更强，掉落更稀有的碎片 */
export const BOSSES: BossConfig[] = [
  {
    id: "scrap-golem",
    name: "废铁魔像",
    hpMax: 240,
    attack: 8,
    speed: 1.1,
    attackIntervalMs: 1400,
    color: "#8b5e3c",
    accent: "#c08a5e",
    patternCount: 2,
  },
  {
    id: "rust-warden",
    name: "锈钢守卫",
    hpMax: 360,
    attack: 12,
    speed: 1.3,
    attackIntervalMs: 1200,
    color: "#6b7280",
    accent: "#9ca3af",
    patternCount: 3,
  },
  {
    id: "mithril-tyrant",
    name: "秘银暴君",
    hpMax: 540,
    attack: 16,
    speed: 1.6,
    attackIntervalMs: 1000,
    color: "#3ad6c2",
    accent: "#7cf2e4",
    patternCount: 4,
  },
];

export function getBossByIndex(index: number): BossConfig {
  return BOSSES[Math.min(index, BOSSES.length - 1)] ?? BOSSES[0];
}
