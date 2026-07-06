import { useGameStore } from "@/store/useGameStore";
import { cn } from "@/lib/utils";
import { Terminal } from "lucide-react";
import type { BattleLogEntry } from "@/store/useGameStore";

// ===== 战斗日志面板 =====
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
    <div className="glass-panel clip-corner w-72 p-2.5 flex flex-col gap-1.5 max-h-[260px] overflow-hidden">
      <div className="flex items-center gap-2 border-b border-neon-cyan/15 pb-1.5">
        <Terminal className="w-3.5 h-3.5 text-neon-cyan" />
        <span className="font-display font-bold text-[10px] tracking-[0.2em] text-neon-cyan">
          BATTLE LOG
        </span>
        <span className="ml-auto font-mono text-[9px] text-white/30">{log.length}</span>
      </div>
      <div className="flex-1 overflow-y-auto flex flex-col gap-1 pr-1">
        {log.length === 0 && (
          <div className="text-[10px] font-mono text-white/30 py-4 text-center">
            // 等待战斗事件...
          </div>
        )}
        {log.map((entry) => {
          const style = TYPE_STYLE[entry.type];
          const t = new Date(entry.time);
          const time = `${String(t.getMinutes()).padStart(2, "0")}:${String(t.getSeconds()).padStart(2, "0")}`;
          return (
            <div
              key={entry.id}
              className="flex items-start gap-1.5 text-[10px] leading-tight font-mono"
            >
              <span className="text-white/30 shrink-0">{time}</span>
              <span
                className={cn("shrink-0 font-bold px-1 rounded-sm")}
                style={{ background: style.color + "20", color: style.color }}
              >
                {style.tag}
              </span>
              <span className="text-white/70 break-all">{entry.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
