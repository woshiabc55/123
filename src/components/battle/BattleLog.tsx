import { useGameStore } from "@/store/useGameStore";
import { cn } from "@/lib/utils";
import { Terminal } from "lucide-react";
import type { BattleLogEntry } from "@/store/useGameStore";
import IconBadge from "@/components/IconBadge";

// u13：战报日志美化 —— 时间轴 + 类型色彩 + 入场动画
const TYPE_STYLE: Record<BattleLogEntry["type"], { color: string; tag: string }> = {
  deploy: { color: "#00d4ff", tag: "DEP" },
  skill: { color: "#ffd166", tag: "SKL" },
  wave: { color: "#ff2e63", tag: "WAV" },
  kill: { color: "#22d3a6", tag: "KIL" },
  objective: { color: "#8b5cf6", tag: "OBJ" },
  system: { color: "#ffffff", tag: "SYS" },
};

export default function BattleLog() {
  const log = useGameStore((s) => s.battleLog);
  return (
    <div className="glass-panel clip-corner w-72 p-2.5 flex flex-col gap-1.5 max-h-[260px] overflow-hidden fade-in-up" style={{ animationDuration: "0.4s" }}>
      <div className="panel-header">
        <IconBadge icon={Terminal} color="#00d4ff" size="sm" shape="clip" />
        <span className="section-title">BATTLE LOG</span>
        {/* u13：活动指示器 */}
        <span className="relative flex w-1.5 h-1.5 ml-1">
          <span className="absolute inset-0 rounded-full bg-neon-jade animate-ping opacity-75" />
          <span className="relative w-1.5 h-1.5 rounded-full bg-neon-jade" />
        </span>
        <span className="ml-auto t-mono text-[9px] text-white/30">{log.length}</span>
      </div>
      <div className="flex-1 overflow-y-auto flex flex-col gap-0.5 pr-1 relative">
        {/* u13：左侧时间轴竖线 */}
        <div className="absolute left-[34px] top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-neon-cyan/15 to-transparent pointer-events-none" />

        {log.length === 0 && (
          <div className="t-mono text-[10px] text-white/30 py-4 text-center">
            // 等待战斗事件...
          </div>
        )}
        {log.map((entry, idx) => {
          const style = TYPE_STYLE[entry.type];
          const t = new Date(entry.time);
          const time = `${String(t.getMinutes()).padStart(2, "0")}:${String(t.getSeconds()).padStart(2, "0")}`;
          return (
            <div
              key={entry.id}
              className="relative flex items-start gap-1.5 text-[10px] leading-tight t-mono group"
              style={{ animation: `logSlideIn 0.3s var(--ease-out-expo) ${Math.min(idx, 3) * 0.04}s both` }}
            >
              <span className="text-white/30 shrink-0 w-8">{time}</span>
              {/* u13：时间轴节点 */}
              <span
                className="relative z-10 shrink-0 w-2 h-2 rounded-full mt-0.5"
                style={{
                  background: style.color,
                  boxShadow: `0 0 6px ${style.color}`,
                }}
              />
              <span
                className="shrink-0 font-bold px-1 rounded-sm"
                style={{ background: style.color + "22", color: style.color, border: `1px solid ${style.color}33` }}
              >
                {style.tag}
              </span>
              <span className="text-white/70 break-all group-hover:text-white/95 transition-colors">
                {entry.text}
              </span>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes logSlideIn {
          from { opacity: 0; transform: translateX(-8px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
