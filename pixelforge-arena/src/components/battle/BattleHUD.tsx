import type { BossConfig, Equipment, PlayerId } from "@/types/game";
import { MATERIALS } from "@/data/materials";
import { useMemoizedIcon } from "@/utils/equipmentIcon";
import type { PlayerSnapshot } from "./Player";
import type { BossEntity } from "@/engine/bossAI";

interface Props {
  p1: PlayerSnapshot;
  p2: PlayerSnapshot;
  boss: BossEntity;
  bossCfg: BossConfig;
  p1Equips: (Equipment | null)[];
  p2Equips: (Equipment | null)[];
  tick: number;
}

export function BattleHUD({
  p1,
  p2,
  boss,
  bossCfg,
  p1Equips,
  p2Equips,
}: Props) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 text-ink-edge">
      {/* 顶部：Boss 血条 */}
      <div className="mx-auto w-[60%] max-w-[640px]">
        <div className="flex items-center justify-between">
          <span className="font-pixel text-[10px] text-danger">
            {bossCfg.name}
          </span>
          <span className="font-pixel text-[9px] text-steel-glow">
            {boss.hp}/{boss.hpMax}
          </span>
        </div>
        <div className="h-3 mt-1 bg-ink-deep border-2 border-ink-edge overflow-hidden">
          <div
            className="h-full transition-all duration-150"
            style={{
              width: `${Math.max(0, (boss.hp / boss.hpMax) * 100)}%`,
              background:
                "linear-gradient(90deg,#ff3b5c 0%,#ff7a18 100%)",
            }}
          />
        </div>
        <div className="mt-1 flex justify-center gap-2">
          <StatePill label={boss.state} />
        </div>
      </div>

      {/* 底部：双玩家 HUD */}
      <div className="flex items-end justify-between gap-3">
        <PlayerHUD
          snapshot={p1}
          equips={p1Equips}
          accent="#ff7a18"
          glow="#ffb347"
          label="P1 战士"
          align="left"
        />
        <PlayerHUD
          snapshot={p2}
          equips={p2Equips}
          accent="#3ad6c2"
          glow="#7cf2e4"
          label="P2 游侠"
          align="right"
        />
      </div>
    </div>
  );
}

function StatePill({ label }: { label: string }) {
  const colors: Record<string, string> = {
    windup: "text-danger animate-blink",
    strike: "text-forge",
    recover: "text-steel-glow",
    stagger: "text-mithril-glow",
    approach: "text-steel",
    idle: "text-steel",
    dead: "text-pixelgreen",
  };
  return (
    <span className={`font-pixel text-[8px] ${colors[label] ?? "text-steel"}`}>
      [{label}]
    </span>
  );
}

function PlayerHUD({
  snapshot,
  equips,
  accent,
  glow,
  label,
  align,
}: {
  snapshot: PlayerSnapshot;
  equips: (Equipment | null)[];
  accent: string;
  glow: string;
  label: string;
  align: "left" | "right";
}) {
  const dead = !snapshot.alive;
  const pct = (snapshot.hp / snapshot.hpMax) * 100;
  const alignClass = align === "left" ? "items-start text-left" : "items-end text-right";
  return (
    <div
      className={`flex flex-col gap-1 ${alignClass} ${
        dead ? "opacity-50 grayscale" : ""
      }`}
    >
      <span
        className="font-pixel text-[9px]"
        style={{ color: glow }}
      >
        {label} {dead && "· DOWN"}
      </span>
      {/* HP */}
      <div className="w-44 h-3 bg-ink-deep border-2 border-ink-edge overflow-hidden">
        <div
          className="h-full transition-all duration-150"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg,${accent} 0%,${glow} 100%)`,
          }}
        />
      </div>
      {/* 状态条 */}
      <div className="flex gap-1 font-pixel text-[7px]">
        {snapshot.state === "attack" && (
          <span className="text-forge animate-blink">ATK</span>
        )}
        {snapshot.state === "block" && (
          <span className="text-mithril-glow">BLK</span>
        )}
        {snapshot.state === "dodge" && (
          <span className="text-pixelgreen">DDG</span>
        )}
        {snapshot.state === "hurt" && (
          <span className="text-danger">HURT</span>
        )}
        {snapshot.invuln > 0 && (
          <span className="text-steel-glow">IFRAMES</span>
        )}
      </div>
      {/* 装备耐久 */}
      <div className={`flex gap-1 ${align === "right" ? "flex-row-reverse" : ""}`}>
        {equips.map((e, i) => (
          <EquipDurabilityIcon key={i} eq={e} accent={accent} />
        ))}
      </div>
    </div>
  );
}

function EquipDurabilityIcon({
  eq,
  accent,
}: {
  eq: Equipment | null;
  accent: string;
}) {
  const icon = useMemoizedIcon(eq);
  if (!eq) {
    return (
      <div className="flex flex-col items-center gap-0.5">
        <div className="h-6 w-6 border border-ink-edge bg-ink-deep/60" />
        <div className="h-1 w-6 bg-ink-deep border border-ink-edge" />
      </div>
    );
  }
  const pct = (eq.durability / eq.stats.durabilityMax) * 100;
  const low = pct <= 30;
  const broken = pct <= 0;
  const cfg = MATERIALS[eq.material];
  return (
    <div
      className={`flex flex-col items-center gap-0.5 ${broken ? "animate-shake" : ""}`}
    >
      <div
        className="h-6 w-6 border bg-ink-deep flex items-center justify-center overflow-hidden"
        style={{ borderColor: cfg.color }}
      >
        {icon && (
          <img src={icon} alt={eq.name} className="pixelated h-5 w-5" />
        )}
      </div>
      <div
        className="h-1 w-6 bg-ink-deep border border-ink-edge overflow-hidden"
      >
        <div
          className="h-full transition-all"
          style={{
            width: `${pct}%`,
            background: broken
              ? "#ff3b5c"
              : low
              ? "linear-gradient(90deg,#ff3b5c,#ff7a18)"
              : `linear-gradient(90deg,${accent},${cfg.glow})`,
          }}
        />
      </div>
    </div>
  );
}
