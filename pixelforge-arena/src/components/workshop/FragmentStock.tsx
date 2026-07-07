import type { FragmentBag } from "@/types/game";
import { useGameStore } from "@/store/gameStore";

const SLOTS: { key: keyof FragmentBag; label: string; cn: string; color: string }[] = [
  { key: "iron", label: "IRON", cn: "铁", color: "#8b5e3c" },
  { key: "steel", label: "STEEL", cn: "钢", color: "#6b7280" },
  { key: "mithril", label: "MITHRIL", cn: "秘银", color: "#3ad6c2" },
];

export default function FragmentStock() {
  const fragments = useGameStore((s) => s.fragments);
  return (
    <div className="pixel-panel p-4">
      <span className="pixel-label">像素碎片库存 · FRAGMENTS</span>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {SLOTS.map((s) => (
          <div
            key={s.key}
            className="pixel-panel p-3 flex flex-col items-center gap-1"
            style={{ boxShadow: `inset 0 0 0 2px ${s.color}33` }}
          >
            {/* 像素方块图标 */}
            <div className="grid grid-cols-3 gap-[1px]">
              {Array.from({ length: 9 }).map((_, i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5"
                  style={{ background: s.color, opacity: i % 2 ? 0.9 : 0.5 }}
                />
              ))}
            </div>
            <span className="font-pixel text-[8px] text-steel-glow">
              {s.label}
            </span>
            <span className="font-pixel text-sm text-ink-edge">
              {fragments[s.key]}
            </span>
            <span className="term-text text-[10px] text-steel">{s.cn}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
