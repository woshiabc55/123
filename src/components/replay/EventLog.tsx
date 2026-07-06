import { Plus, Zap, Waves, Skull, Target } from "lucide-react";
import type { ReplayEvent } from "./ReplayTimeline";
import { cn } from "@/lib/utils";

interface EventLogProps {
  events: ReplayEvent[];
  currentTime: number;
}

// 事件类型 → 图标
const EVENT_ICON = {
  deploy: Plus,
  skill: Zap,
  wave: Waves,
  kill: Skull,
  objective: Target,
} as const;

// 事件类型 → 中文标签
const TYPE_LABEL = {
  deploy: "部署",
  skill: "技能",
  wave: "波次",
  kill: "击杀",
  objective: "目标",
} as const;

// 秒 → mm:ss
const fmt = (t: number) => {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

// 事件日志面板：展示已触发事件，最新置顶，当前秒附近高亮闪烁
export default function EventLog({ events, currentTime }: EventLogProps) {
  // 仅展示 time <= currentTime 的事件，并按时间倒序（最新在顶部）
  const visible = events
    .filter((e) => e.time <= currentTime)
    .slice()
    .sort((a, b) => b.time - a.time);

  return (
    <div className="glass-panel clip-corner flex h-full flex-col overflow-hidden">
      {/* 标题栏 */}
      <div className="flex items-center gap-2 border-b border-neon-cyan/15 px-3 py-2">
        <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-neon-cyan" />
        <h3 className="font-display text-xs tracking-[0.2em] text-white/80">EVENT LOG</h3>
        <span className="font-tech text-[10px] text-white/40">/ 事件日志</span>
      </div>

      {/* 列表 */}
      <div className="flex-1 space-y-1.5 overflow-y-auto p-2">
        {visible.length === 0 && (
          <div className="py-10 text-center font-tech text-[11px] text-white/30">
            等待事件触发...
          </div>
        )}
        {visible.map((e, i) => {
          const Icon = EVENT_ICON[e.type];
          // 当前时间附近（1.5 秒内）的事件高亮闪烁
          const isLive = Math.abs(currentTime - e.time) < 1.5;
          return (
            <div
              key={i}
              className={cn(
                "clip-corner-sm flex items-start gap-2 px-2 py-1.5 transition-all",
                isLive ? "animate-pulse-glow bg-neon-cyan/15" : "bg-white/[0.03] hover:bg-white/[0.06]"
              )}
              style={isLive ? { boxShadow: `0 0 12px ${e.color}40` } : undefined}
            >
              <span className="w-9 shrink-0 pt-0.5 font-mono text-[10px] text-neon-cyan">
                {fmt(e.time)}
              </span>
              <Icon size={14} className="mt-0.5 shrink-0" style={{ color: e.color }} />
              <div className="min-w-0 flex-1">
                <span
                  className="inline-block rounded px-1 font-tech text-[9px] uppercase tracking-wide"
                  style={{ background: `${e.color}22`, color: e.color }}
                >
                  {TYPE_LABEL[e.type]}
                </span>
                <div className="mt-0.5 break-words text-[11px] leading-snug text-white/80">
                  {e.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 底部计数 */}
      <div className="flex justify-between border-t border-neon-cyan/15 px-3 py-1.5 font-mono text-[10px] text-white/40">
        <span>RECORDS</span>
        <span className="text-neon-cyan">
          {visible.length} / {events.length}
        </span>
      </div>
    </div>
  );
}
