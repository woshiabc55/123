import { useState, useEffect, useMemo } from "react";
import { OPERATORS } from "@/game/data/operators";
import { CLASS_COLORS, CLASS_LABELS } from "@/game/palette";
import { useGameStore } from "@/store/useGameStore";
import { cn } from "@/lib/utils";
import { Hexagon, ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import IconBadge from "@/components/IconBadge";

// ===== 部署面板：干员编队选择（v17 可折叠，移动端自适应） =====
export default function DeployPanel() {
  const selectedOperator = useGameStore((s) => s.selectedOperator);
  const selectOperatorForDeploy = useGameStore((s) => s.selectOperatorForDeploy);
  const deployPoints = useGameStore((s) => s.deployPoints);
  // u41 修复：选取稳定引用，避免在 selector 中 .map() 产生新数组导致无限重渲染
  const deployedOperators = useGameStore((s) => s.deployedOperators);
  const deployedIds = useMemo(
    () => deployedOperators.map((o) => o.config.id),
    [deployedOperators]
  );

  // v17：移动端默认折叠
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setCollapsed(true);
    }
  }, []);

  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="glass-panel clip-corner-sm flex flex-col items-center gap-1 px-2 py-3 hover:bg-neon-cyan/10 transition-colors"
        title="展开部署面板"
        aria-label="展开部署面板"
      >
        <PanelLeftOpen className="w-4 h-4 text-neon-cyan" />
        <span className="font-display text-[9px] tracking-widest text-neon-cyan">DEPLOY</span>
        <span className="font-mono text-[10px] text-neon-gold font-bold">{deployPoints}</span>
      </button>
    );
  }

  return (
    <div
      className="glass-panel clip-corner tech-corners border-sweep w-64 max-w-[calc(100vw-24px)] p-3 flex flex-col gap-2 max-h-full overflow-hidden fade-in-up"
      style={{ animationDuration: "0.4s" }}
    >
      {/* 标题 */}
      <div className="panel-header justify-between">
        <div className="flex items-center gap-2">
          <IconBadge icon={Hexagon} color="#00d4ff" size="sm" shape="clip" />
          <span className="section-title">DEPLOY</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="font-mono text-[10px] text-white/40">COST</span>
          <span className="font-display font-bold text-sm text-neon-gold">{deployPoints}</span>
          <button
            onClick={() => setCollapsed(true)}
            className="ml-1 p-0.5 rounded hover:bg-white/10 transition-colors"
            title="折叠面板"
            aria-label="折叠部署面板"
          >
            <PanelLeftClose className="w-3.5 h-3.5 text-white/50" />
          </button>
        </div>
      </div>

      {/* 干员列表 */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 pr-1">
        {OPERATORS.map((op, idx) => {
          const deployed = deployedIds.includes(op.id);
          const selected = selectedOperator?.id === op.id;
          const affordable = deployPoints >= 2;
          // v22：键盘快捷键提示（Q W E R T Y）
          const hotkey = ["Q", "W", "E", "R", "T", "Y"][idx];
          return (
            <button
              key={op.id}
              disabled={deployed || !affordable}
              onClick={() => selectOperatorForDeploy(selected ? null : op)}
              className={cn(
                "group relative flex items-center gap-2 p-2 clip-corner-sm transition-all duration-200 text-left overflow-hidden",
                selected
                  ? "bg-neon-cyan/20 ring-1 ring-neon-cyan shadow-glow"
                  : deployed
                  ? "bg-white/[0.02] opacity-40 cursor-not-allowed"
                  : affordable
                  ? "bg-white/[0.03] hover:bg-neon-cyan/10 hover:ring-1 hover:ring-neon-cyan/40 hover-lift"
                  : "bg-white/[0.02] opacity-40 cursor-not-allowed"
              )}
              style={{ animation: `fadeInUp 0.4s ease-out ${idx * 0.05}s both` }}
            >
              {/* u10：选中态左侧光带 */}
              {selected && (
                <span className="absolute left-0 top-0 bottom-0 w-[3px] overflow-hidden">
                  <span className="absolute inset-0 bg-neon-cyan" />
                  <span className="absolute inset-0 bg-gradient-to-b from-transparent via-white to-transparent deploy-selected-flow" />
                </span>
              )}
              {/* u10：选中态底部光带 */}
              {selected && (
                <span className="absolute bottom-0 left-2 right-2 h-px bg-gradient-to-r from-transparent via-neon-cyan to-transparent" />
              )}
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
                {/* v22：快捷键角标（u20 统一 .kbd 样式） */}
                <span
                  className="absolute bottom-0 right-0 kbd"
                  style={selected ? { color: "#00d4ff", borderColor: "rgba(0,212,255,0.5)" } : undefined}
                >
                  {hotkey}
                </span>
              </div>
              {/* 信息 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-xs text-white truncate">{op.codename}</span>
                  <span
                    className="tag shrink-0"
                    style={{ background: CLASS_COLORS[op.class] + "30", color: CLASS_COLORS[op.class], borderColor: CLASS_COLORS[op.class] + "40" }}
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
                <span className="absolute top-1 right-1 tag" style={{ background: "rgba(34,211,166,0.18)", color: "#22d3a6", borderColor: "rgba(34,211,166,0.4)" }}>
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

      <style>{`
        @keyframes deploySelectedFlow {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        .deploy-selected-flow {
          animation: deploySelectedFlow 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
