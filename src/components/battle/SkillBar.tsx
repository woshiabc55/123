import { useGameStore } from "@/store/useGameStore";
import { cn } from "@/lib/utils";
import { PALETTE } from "@/game/palette";
import { Zap, Sparkles } from "lucide-react";

// ===== 技能栏：已部署干员的技能触发 =====
interface SkillBarProps {
  onTriggerSkill: (operatorId: string, skillIndex: number) => void;
}

export default function SkillBar({ onTriggerSkill }: SkillBarProps) {
  const deployed = useGameStore((s) => s.deployedOperators);
  const cinematicActive = useGameStore((s) => s.cinematicActive);
  const battlePaused = useGameStore((s) => s.battlePaused);
  const battleEnded = useGameStore((s) => s.battleEnded);

  const disabled = cinematicActive || battlePaused || !!battleEnded;

  return (
    <div className="glass-panel clip-corner px-4 py-3 flex items-end gap-3 max-w-full">
      <div className="flex flex-col items-center pr-3 border-r border-neon-cyan/15 self-stretch justify-center">
        <Sparkles className="w-4 h-4 text-neon-gold mb-1" />
        <span className="font-display font-bold text-[10px] tracking-[0.2em] text-neon-gold">
          SKILL
        </span>
      </div>

      {deployed.length === 0 && (
        <div className="text-[11px] text-white/30 font-mono py-2 px-4">
          // 尚未部署干员 — 部署后可触发技能
        </div>
      )}

      <div className="flex items-end gap-3 overflow-x-auto">
        {deployed.map((op) => {
          const skill = op.config.skills[1]; // 主技能槽（S2）
          const palette = PALETTE[skill.palette];
          const ready = op.skillReady;
          return (
            <div key={op.config.id} className="flex flex-col items-center gap-1 shrink-0">
              {/* 干员名 */}
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-white/70 font-semibold">{op.config.codename}</span>
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: op.config.color, boxShadow: `0 0 6px ${op.config.color}` }}
                />
              </div>
              {/* 技能按钮 */}
              <button
                disabled={!ready || disabled}
                onClick={() => onTriggerSkill(op.config.id, 1)}
                className={cn(
                  "group relative w-16 h-16 clip-hex flex flex-col items-center justify-center transition-all duration-300",
                  ready && !disabled
                    ? "cursor-pointer animate-pulse-glow"
                    : "cursor-not-allowed"
                )}
                style={{
                  background: ready
                    ? `linear-gradient(135deg, ${palette.hex}40, ${palette.glow}30)`
                    : "rgba(255,255,255,0.03)",
                  boxShadow: ready
                    ? `0 0 16px ${palette.hex}80, inset 0 0 12px ${palette.hex}40`
                    : "inset 0 0 0 1px rgba(255,255,255,0.08)",
                }}
              >
                <span
                  className="font-display font-black text-lg leading-none"
                  style={{ color: ready ? palette.hex : "rgba(255,255,255,0.25)" }}
                >
                  {op.config.codename[0]}
                </span>
                <span
                  className="font-mono text-[8px] mt-0.5"
                  style={{ color: ready ? palette.hex : "rgba(255,255,255,0.3)" }}
                >
                  S2
                </span>
                {/* 能量环 */}
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r="29"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="2"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="29"
                    fill="none"
                    stroke={ready ? palette.hex : "#00d4ff"}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={`${(op.energy / 100) * 182} 182`}
                    style={{ transition: "stroke-dasharray 0.2s linear", filter: ready ? `drop-shadow(0 0 4px ${palette.hex})` : "none" }}
                  />
                </svg>
                {ready && (
                  <span className="absolute -top-1 -right-1 text-[8px] font-mono font-bold text-abyss-900 bg-neon-gold px-1 rounded-sm shadow-glow-gold">
                    READY
                  </span>
                )}
              </button>
              {/* 技能名 */}
              <div className="text-[9px] text-white/50 max-w-[72px] text-center truncate">
                {skill.name}
              </div>
              {/* 能量值 */}
              <div className={cn("font-mono text-[9px]", ready ? "text-neon-gold" : "text-neon-cyan/60")}>
                {Math.floor(op.energy)}%
              </div>
            </div>
          );
        })}
      </div>

      {/* 觉醒技能提示 */}
      {deployed.some((o) => o.skillReady) && (
        <div className="ml-2 flex items-center gap-1.5 px-3 py-2 clip-corner-sm bg-neon-gold/10 border border-neon-gold/30">
          <Zap className="w-3.5 h-3.5 text-neon-gold animate-pulse" />
          <span className="text-[10px] text-neon-gold font-semibold">技能就绪 · 点击释放</span>
        </div>
      )}
    </div>
  );
}
