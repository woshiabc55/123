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
    <div className="glass-panel clip-corner px-4 py-3 flex items-end gap-3 max-w-full fade-in-up" style={{ animationDuration: "0.4s" }}>
      <div className="flex flex-col items-center pr-3 border-r border-neon-cyan/15 self-stretch justify-center">
        <Sparkles className="w-4 h-4 text-neon-gold mb-1" />
        <span className="t-display font-bold text-[10px] tracking-[0.2em] text-neon-gold">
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
              {/* u11：技能按钮 —— 充能特效 + 多层光晕 */}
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
                {/* u11：充能进度填充层 */}
                {!ready && (
                  <div
                    className="absolute inset-0 clip-hex origin-bottom"
                    style={{
                      background: `linear-gradient(0deg, ${palette.hex}25, transparent)`,
                      transform: `scaleY(${op.energy / 100})`,
                      transition: "transform 0.2s linear",
                    }}
                  />
                )}
                <span
                  className="relative font-display font-black text-lg leading-none"
                  style={{ color: ready ? palette.hex : "rgba(255,255,255,0.25)" }}
                >
                  {op.config.codename[0]}
                </span>
                <span
                  className="relative font-mono text-[8px] mt-0.5"
                  style={{ color: ready ? palette.hex : "rgba(255,255,255,0.3)" }}
                >
                  S2
                </span>
                {/* u11：能量环 —— 双层（背景+进度）+ 刻度 */}
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r="29"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="2"
                  />
                  {/* u11：刻度标记 */}
                  {Array.from({ length: 12 }).map((_, i) => {
                    const ang = (i / 12) * Math.PI * 2;
                    const x1 = 32 + Math.cos(ang) * 27;
                    const y1 = 32 + Math.sin(ang) * 27;
                    const x2 = 32 + Math.cos(ang) * 25;
                    const y2 = 32 + Math.sin(ang) * 25;
                    return (
                      <line
                        key={i}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="1"
                      />
                    );
                  })}
                  <circle
                    cx="32"
                    cy="32"
                    r="29"
                    fill="none"
                    stroke={ready ? palette.hex : "#00d4ff"}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={`${(op.energy / 100) * 182} 182`}
                    style={{ transition: "stroke-dasharray 0.2s linear", filter: ready ? `drop-shadow(0 0 6px ${palette.hex})` : `drop-shadow(0 0 3px ${palette.hex}80)` }}
                  />
                </svg>
                {ready && (
                  <span className="absolute -top-1 -right-1 text-[8px] font-mono font-bold text-abyss-900 bg-neon-gold px-1 rounded-sm shadow-glow-gold ready-badge">
                    READY
                  </span>
                )}
                {/* u11：就绪态外环旋转 */}
                {ready && (
                  <span className="absolute -inset-1 clip-hex border border-neon-gold/40 animate-spin-slow pointer-events-none" />
                )}
              </button>
              {/* 技能名 */}
              <div className="text-[9px] text-white/50 max-w-[72px] text-center truncate">
                {skill.name}
              </div>
              {/* u11：能量值条 */}
              <div className="flex items-center gap-1">
                <div className="w-10 h-1 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${op.energy}%`,
                      background: ready
                        ? "linear-gradient(90deg, #ffd166, #ff9d00)"
                        : `linear-gradient(90deg, ${palette.hex}, ${palette.glow})`,
                      boxShadow: ready ? "0 0 6px #ffd166" : `0 0 4px ${palette.hex}`,
                    }}
                  />
                </div>
                <span className={cn("t-mono text-[9px]", ready ? "text-neon-gold" : "text-neon-cyan/60")}>
                  {Math.floor(op.energy)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 觉醒技能提示 */}
      {deployed.some((o) => o.skillReady) && (
        <div className="ml-2 flex items-center gap-1.5 px-3 py-2 clip-corner-sm bg-neon-gold/10 border border-neon-gold/30 ready-pulse">
          <Zap className="w-3.5 h-3.5 text-neon-gold animate-pulse" />
          <span className="text-[10px] text-neon-gold font-semibold">技能就绪 · 点击释放</span>
        </div>
      )}

      <style>{`
        @keyframes readyBadgePop {
          0% { transform: scale(0); }
          60% { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
        .ready-badge {
          animation: readyBadgePop 0.4s var(--ease-spring) both;
        }
      `}</style>
    </div>
  );
}
