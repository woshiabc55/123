import type { Equipment, PlayerId } from "@/types/game";
import { MATERIALS } from "@/data/materials";
import { designToDataURL, isDesignEmpty } from "@/utils/pixel";
import { useGameStore } from "@/store/gameStore";
import { audio } from "@/engine/audio";
import { Wrench } from "lucide-react";
import { useMemo } from "react";

interface Props {
  player: PlayerId;
  title: string;
  accent: string;
}

const SLOT_LABELS = ["武器", "护甲", "饰品"] as const;
const SLOT_KEYS: ("weapon" | "armor" | "accessory")[] = [
  "weapon",
  "armor",
  "accessory",
];

export default function EquipmentSlots({ player, title, accent }: Props) {
  const loadout = useGameStore((s) => s.loadouts[player]);
  const equipments = useGameStore((s) => s.equipments);
  const unequip = useGameStore((s) => s.unequipFromPlayer);
  const repair = useGameStore((s) => s.repairEquipment);
  const fragments = useGameStore((s) => s.fragments);

  const icons = useMemo(
    () =>
      loadout.equipments.map((e) =>
        e ? designToDataURL(e.design, 6) : ""
      ),
    [loadout]
  );

  return (
    <div className="pixel-panel p-4">
      <div className="flex items-center justify-between">
        <span
          className="font-pixel text-[10px]"
          style={{ color: accent }}
        >
          {title}
        </span>
        <span className="pixel-label">HP {loadout.hp}/{loadout.hpMax}</span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {SLOT_LABELS.map((label, i) => {
          const eq = loadout.equipments[i];
          const slotKey = SLOT_KEYS[i];
          const list = equipments.filter((e) => e.slot === slotKey);
          const repairCost = eq
            ? Math.ceil((eq.stats.durabilityMax - eq.durability) / 6)
            : 0;
          const canRepair =
            eq && repairCost > 0 && fragments[eq.material] >= repairCost;
          return (
            <div
              key={label}
              className="pixel-panel p-2 flex flex-col items-center gap-1"
              style={
                eq
                  ? {
                      boxShadow: `0 0 0 2px ${MATERIALS[eq.material].color}, 2px 2px 0 0 rgba(0,0,0,0.6)`,
                    }
                  : undefined
              }
            >
              <span className="pixel-label text-steel">{label}</span>
              <div className="h-12 w-12 border-2 border-ink-edge bg-ink-deep flex items-center justify-center">
                {eq && icons[i] ? (
                  <img
                    src={icons[i]}
                    alt={eq.name}
                    className="pixelated h-10 w-10"
                  />
                ) : (
                  <span className="term-text text-2xl text-ink-edge">—</span>
                )}
              </div>
              {eq ? (
                <>
                  <span className="font-pixel text-[8px] text-ink-edge truncate w-full text-center">
                    {eq.name}
                  </span>
                  <DurBar
                    cur={eq.durability}
                    max={eq.stats.durabilityMax}
                  />
                  <div className="flex w-full gap-1">
                    <select
                      value={eq.id}
                      onChange={(e) => {
                        const next = list.find((x) => x.id === e.target.value);
                        if (next) {
                          audio.play("menuSelect");
                          useGameStore
                            .getState()
                            .equipToPlayer(player, i, next);
                        }
                      }}
                      className="flex-1 bg-ink-deep border border-ink-edge px-1 py-1 term-text text-xs text-ink-edge"
                    >
                      {list.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        audio.play("block");
                        unequip(player, i);
                      }}
                      className="pixel-btn px-1 py-0 text-[8px]"
                      title="卸下"
                    >
                      ✕
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={!canRepair}
                    onClick={() => {
                      audio.play("menuSelect");
                      repair(player, i);
                    }}
                    className="pixel-btn pixel-btn--mithril w-full py-1 text-[8px] disabled:opacity-40"
                  >
                    <Wrench className="mr-1 inline h-3 w-3" strokeWidth={3} />
                    修复 {repairCost > 0 ? `(${repairCost})` : "满"}
                  </button>
                </>
              ) : (
                <>
                  <span className="term-text text-xs text-steel">空槽</span>
                  {list.length > 0 ? (
                    <select
                      value=""
                      onChange={(e) => {
                        const next = list.find((x) => x.id === e.target.value);
                        if (next) {
                          audio.play("menuSelect");
                          useGameStore
                            .getState()
                            .equipToPlayer(player, i, next);
                        }
                      }}
                      className="w-full bg-ink-deep border border-ink-edge px-1 py-1 term-text text-xs text-ink-edge"
                    >
                      <option value="">— 装备 —</option>
                      {list.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name} · {e.material}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="term-text text-[10px] text-steel-glow">
                      请先设计
                    </span>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DurBar({ cur, max }: { cur: number; max: number }) {
  const pct = max > 0 ? (cur / max) * 100 : 0;
  const low = pct <= 30;
  return (
    <div className={`durability-bar w-full ${low ? "is-low" : ""}`}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

void isDesignEmpty;
