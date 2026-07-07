import type { BattleResult } from "@/types/game";
import { MATERIALS } from "@/data/materials";
import { getEquipmentIcon } from "@/utils/equipmentIcon";

interface Props {
  result: BattleResult;
}

const SLOT_LABELS: Record<string, string> = {
  weapon: "武器",
  armor: "护甲",
  accessory: "饰品",
};

export default function ResultReport({ result }: Props) {
  return (
    <div className="pixel-panel p-4">
      <div className="flex items-center justify-between">
        <span className="pixel-label">装备损耗报告</span>
        <span className="term-text text-sm text-steel-glow">
          时长 {Math.floor(result.durationFrames / 60)}s
        </span>
      </div>

      <div className="mt-4 space-y-4">
        <PlayerReport title="玩家 1 · 战士" list={result.players.p1} accent="#ff7a18" />
        <PlayerReport title="玩家 2 · 游侠" list={result.players.p2} accent="#3ad6c2" />
      </div>
    </div>
  );
}

function PlayerReport({
  title,
  list,
  accent,
}: {
  title: string;
  list: import("@/types/game").BattleResultEquipment[];
  accent: string;
}) {
  const totalLoss = list.reduce(
    (sum, e) => sum + (e.durabilityBefore - e.durabilityAfter),
    0
  );
  const brokenCount = list.filter((e) => e.broken).length;
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="font-pixel text-[10px]" style={{ color: accent }}>
          {title}
        </span>
        <div className="flex items-center gap-3 font-pixel text-[8px]">
          <span className="text-danger">损耗 {totalLoss}</span>
          <span className="text-forge">破碎 {brokenCount}</span>
        </div>
      </div>
      <div className="space-y-2">
        {list.map((eq, i) => (
          <EquipRow key={i} eq={eq} />
        ))}
      </div>
    </div>
  );
}

function EquipRow({ eq }: { eq: import("@/types/game").BattleResultEquipment }) {
  const cfg = MATERIALS[eq.material];
  const pct = eq.durabilityMax > 0 ? (eq.durabilityAfter / eq.durabilityMax) * 100 : 0;
  const loss = eq.durabilityBefore - eq.durabilityAfter;
  const beforePct =
    eq.durabilityMax > 0 ? (eq.durabilityBefore / eq.durabilityMax) * 100 : 0;
  // 构造一个临时 Equipment 用于图标缓存
  const icon = getEquipmentIcon(
    eq.durabilityMax > 0
      ? {
          id: `result-${eq.name}-${eq.material}`,
          slot: eq.slot,
          name: eq.name,
          material: eq.material,
          design: eq.design,
          stats: {
            attack: 0,
            defense: 0,
            durabilityMax: eq.durabilityMax,
            weight: 0,
          },
          durability: eq.durabilityAfter,
        }
      : null,
    4
  );

  return (
    <div
      className="pixel-panel p-2 flex items-center gap-3"
      style={{ boxShadow: `inset 0 0 0 1px ${cfg.color}55` }}
    >
      <div
        className="h-8 w-8 border bg-ink-deep flex items-center justify-center"
        style={{ borderColor: cfg.color }}
      >
        {icon && <img src={icon} alt={eq.name} className="pixelated h-7 w-7" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="font-pixel text-[8px] text-ink-edge truncate">
            {eq.name}
          </span>
          <span className="font-pixel text-[8px] text-steel-glow">
            {SLOT_LABELS[eq.slot]}
          </span>
        </div>
        <div className="mt-1 relative h-3 bg-ink-deep border border-ink-edge overflow-hidden">
          {/* 战前耐久（橙） */}
          <div
            className="absolute inset-y-0 left-0 bg-forge/40"
            style={{ width: `${beforePct}%` }}
          />
          {/* 战后耐久（实色） */}
          <div
            className="absolute inset-y-0 left-0 transition-all"
            style={{
              width: `${pct}%`,
              background: eq.broken
                ? "#ff3b5c"
                : pct <= 30
                ? "linear-gradient(90deg,#ff3b5c,#ff7a18)"
                : `linear-gradient(90deg,${cfg.color},${cfg.glow})`,
            }}
          />
        </div>
      </div>
      <div className="text-right">
        <div className="font-pixel text-[8px] text-danger">
          -{loss}
        </div>
        <div className="font-pixel text-[8px] text-steel-glow">
          {eq.durabilityAfter}/{eq.durabilityMax}
        </div>
        {eq.broken && (
          <span className="font-pixel text-[7px] text-danger animate-blink">
            BROKEN
          </span>
        )}
      </div>
    </div>
  );
}
