import { OPERATORS } from "@/game/data/operators";
import { CLASS_COLORS, CLASS_LABELS } from "@/game/palette";
import { useGameStore } from "@/store/useGameStore";
import { cn } from "@/lib/utils";
import { Hexagon, ChevronRight } from "lucide-react";

// ===== 部署面板：干员编队选择 =====
export default function DeployPanel() {
  const selectedOperator = useGameStore((s) => s.selectedOperator);
  const selectOperatorForDeploy = useGameStore((s) => s.selectOperatorForDeploy);
  const deployPoints = useGameStore((s) => s.deployPoints);
  const deployedIds = useGameStore((s) => s.deployedOperators.map((o) => o.config.id));

  return (
    <div className="glass-panel clip-corner w-64 p-3 flex flex-col gap-2 max-h-full overflow-hidden">
      {/* 标题 */}
      <div className="flex items-center justify-between border-b border-neon-cyan/15 pb-2">
        <div className="flex items-center gap-2">
          <Hexagon className="w-3.5 h-3.5 text-neon-cyan" />
          <span className="font-display font-bold text-xs tracking-[0.2em] text-neon-cyan">
            DEPLOY
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="font-mono text-[10px] text-white/40">COST</span>
          <span className="font-display font-bold text-sm text-neon-gold">{deployPoints}</span>
        </div>
      </div>

      {/* 干员列表 */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 pr-1">
        {OPERATORS.map((op) => {
          const deployed = deployedIds.includes(op.id);
          const selected = selectedOperator?.id === op.id;
          const affordable = deployPoints >= 2;
          return (
            <button
              key={op.id}
              disabled={deployed || !affordable}
              onClick={() => selectOperatorForDeploy(selected ? null : op)}
              className={cn(
                "group relative flex items-center gap-2 p-2 clip-corner-sm transition-all duration-200 text-left",
                selected
                  ? "bg-neon-cyan/20 ring-1 ring-neon-cyan shadow-glow"
                  : deployed
                  ? "bg-white/[0.02] opacity-40 cursor-not-allowed"
                  : affordable
                  ? "bg-white/[0.03] hover:bg-neon-cyan/10 hover:ring-1 hover:ring-neon-cyan/40"
                  : "bg-white/[0.02] opacity-40 cursor-not-allowed"
              )}
            >
              {/* 头像 */}
              <div
                className="relative w-10 h-10 shrink-0 clip-corner-sm flex items-center justify-center overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${op.color}40, ${op.accent}20)` }}
              >
                <span className="font-display font-black text-base" style={{ color: op.color }}>
                  {op.codename[0]}
                </span>
                <div
                  className="absolute inset-0 border clip-corner-sm"
                  style={{ borderColor: op.color + "60" }}
                />
              </div>
              {/* 信息 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-xs text-white truncate">{op.codename}</span>
                  <span
                    className="font-mono text-[8px] px-1 rounded shrink-0"
                    style={{ background: CLASS_COLORS[op.class] + "30", color: CLASS_COLORS[op.class] }}
                  >
                    {CLASS_LABELS[op.class]}
                  </span>
                </div>
                <div className="text-[9px] text-white/40 truncate font-mono">{op.codenameEn}</div>
              </div>
              {/* 星级 */}
              <div className="flex flex-col items-end shrink-0">
                <span className="text-[9px]" style={{ color: op.color }}>
                  {"★".repeat(op.rarity > 5 ? 6 : 5)}
                </span>
                <span className="text-[8px] text-white/30 font-mono">COST 2</span>
              </div>
              {selected && (
                <ChevronRight className="absolute -right-1 top-1/2 -translate-y-1/2 w-4 h-4 text-neon-cyan animate-pulse" />
              )}
              {deployed && (
                <span className="absolute top-1 right-1 text-[8px] font-mono text-neon-jade bg-abyss-900/80 px-1 rounded">
                  DEPLOYED
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 底部提示 */}
      <div className="border-t border-neon-cyan/15 pt-2 text-[9px] font-mono text-neon-cyan/50 leading-relaxed">
        {selectedOperator ? (
          <span className="text-neon-cyan">▶ 点击网格部署「{selectedOperator.codename}」</span>
        ) : (
          <span>选择干员 → 点击可部署格</span>
        )}
      </div>
    </div>
  );
}
