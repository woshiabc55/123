import type { EquipmentStats, Material } from "@/types/game";
import {
  STAT_MAX,
  STAT_MIN,
  STAT_POINT_BUDGET,
  MATERIALS,
  totalStatCost,
} from "@/data/materials";
import { clamp } from "@/utils/pixel";

interface Props {
  stats: EquipmentStats;
  material: Material;
  onChange: (next: EquipmentStats) => void;
}

const FIELDS: { key: keyof EquipmentStats; label: string; cn: string }[] = [
  { key: "attack", label: "ATK", cn: "攻击" },
  { key: "defense", label: "DEF", cn: "防御" },
  { key: "durabilityMax", label: "DUR", cn: "耐久" },
  { key: "weight", label: "WGT", cn: "重量" },
];

export default function StatSliders({ stats, material, onChange }: Props) {
  const total = totalStatCost(stats);
  const overBudget = total > STAT_POINT_BUDGET;
  const cfg = MATERIALS[material];

  const set = (key: keyof EquipmentStats, value: number) => {
    onChange({ ...stats, [key]: clamp(value, STAT_MIN, STAT_MAX) });
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="pixel-label">属性分配 · STATS</span>
        <div className="flex items-center gap-2">
          <span className="font-pixel text-[9px] text-steel-glow">点数</span>
          <div className="h-3 w-24 bg-ink-deep border border-ink-edge">
            <div
              className="h-full transition-all"
              style={{
                width: `${Math.min(100, (total / STAT_POINT_BUDGET) * 100)}%`,
                background: overBudget
                  ? "linear-gradient(90deg,#ff3b5c,#ff7a18)"
                  : "linear-gradient(90deg,#3ad6c2,#7cff6b)",
              }}
            />
          </div>
          <span
            className={`font-pixel text-[10px] ${
              overBudget ? "text-danger animate-blink" : "text-pixelgreen"
            }`}
          >
            {total}/{STAT_POINT_BUDGET}
          </span>
        </div>
      </div>

      <div className="mt-3 space-y-3">
        {FIELDS.map((f) => {
          const value = stats[f.key];
          const preview =
            f.key === "durabilityMax"
              ? Math.round(value * cfg.durabilityMul)
              : f.key === "attack"
              ? Math.round(value * cfg.attackMul)
              : f.key === "defense"
              ? Math.round(value * cfg.defenseMul)
              : value;
          return (
            <div key={f.key} className="flex items-center gap-3">
              <div className="flex w-24 flex-col">
                <span className="font-pixel text-[9px] text-forge-glow">
                  {f.label}
                </span>
                <span className="term-text text-xs text-steel">
                  {f.cn}
                </span>
              </div>
              <input
                type="range"
                min={STAT_MIN}
                max={STAT_MAX}
                value={value}
                onChange={(e) => set(f.key, Number(e.target.value))}
                className="flex-1"
              />
              <div className="flex w-14 items-end justify-end gap-1 font-pixel text-[10px]">
                <span className="text-ink-edge">{value}</span>
                {f.key !== "weight" && (
                  <span className="text-mithril-glow">→{preview}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="term-text mt-3 text-xs text-steel">
        材质乘数后的实际值以 <span className="text-mithril-glow">→</span> 标记
      </p>
    </div>
  );
}
