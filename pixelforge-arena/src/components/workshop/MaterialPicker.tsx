import type { Material } from "@/types/game";
import { MATERIALS, MATERIAL_ORDER } from "@/data/materials";

interface Props {
  value: Material;
  onChange: (m: Material) => void;
}

export default function MaterialPicker({ value, onChange }: Props) {
  return (
    <div>
      <span className="pixel-label">材质 · MATERIAL</span>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {MATERIAL_ORDER.map((m) => {
          const cfg = MATERIALS[m];
          const active = value === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => onChange(m)}
              className={`pixel-panel p-3 text-left transition-all ${
                active ? "scale-[1.02]" : "opacity-70 hover:opacity-100"
              }`}
              style={
                active
                  ? { boxShadow: `0 0 0 2px ${cfg.color}, 4px 4px 0 0 rgba(0,0,0,0.6)` }
                  : undefined
              }
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-4 w-4 border-2"
                  style={{ background: cfg.color, borderColor: cfg.border }}
                />
                <span className="font-pixel text-[9px] text-ink-edge">
                  {cfg.cn}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1 text-[9px] font-pixel text-steel-glow">
                <Stat label="耐" value={`×${cfg.durabilityMul}`} />
                <Stat label="攻" value={`×${cfg.attackMul}`} />
                <Stat label="防" value={`×${cfg.defenseMul}`} />
              </div>
              <p className="term-text mt-2 text-xs leading-tight text-steel">
                {cfg.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-steel">{label}</span>
      <span className="text-forge-glow">{value}</span>
    </div>
  );
}
