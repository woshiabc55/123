import { Plus, Zap, Waves, Skull, Target, Activity } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReplayEvent } from "./ReplayTimeline";
import { getOperatorById } from "@/game/data/operators";
import { cn } from "@/lib/utils";
import IconBadge from "@/components/IconBadge";

interface EventLogProps {
  events: ReplayEvent[];
  currentTime: number;
}

// 事件类型 → 图标
const EVENT_ICON: Record<ReplayEvent["type"], LucideIcon> = {
  deploy: Plus,
  skill: Zap,
  wave: Waves,
  kill: Skull,
  objective: Target,
};

// 事件类型 → 中文标签
const TYPE_LABEL: Record<ReplayEvent["type"], string> = {
  deploy: "部署",
  skill: "技能",
  wave: "波次",
  kill: "击杀",
  objective: "目标",
};

// 秒 → mm:ss
const fmt = (t: number) => {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

// v15：事件日志面板 —— 类型色条 + 干员头像 + LIVE 标记
export default function EventLog({ events, currentTime }: EventLogProps) {
  // 仅展示 time <= currentTime 的事件，并按时间倒序（最新在顶部）
  const visible = events
    .filter((e) => e.time <= currentTime)
    .slice()
    .sort((a, b) => b.time - a.time);

  // 按类型聚合计数
  const typeCounts = visible.reduce<Record<string, number>>((acc, e) => {
    acc[e.type] = (acc[e.type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="glass-panel clip-corner flex h-full flex-col overflow-hidden">
      {/* u26：标题栏统一 panel-header */}
      <div className="panel-header px-3 py-2">
        <IconBadge icon={Activity} color="#00d4ff" size="sm" shape="clip" glow={false} />
        <span className="section-title">EVENT LOG</span>
        <span className="font-tech text-[10px] text-white/40">/ 事件日志</span>
        <span className="ml-auto h-1.5 w-1.5 animate-pulse-glow rounded-full bg-neon-cyan" />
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
          const op = e.operatorId ? getOperatorById(e.operatorId) : undefined;
          return (
            <div
              key={i}
              className={cn(
                "relative clip-corner-sm flex items-start gap-2 pl-3 pr-2 py-1.5 transition-all overflow-hidden hover-lift",
                isLive ? "animate-pulse-glow" : "bg-white/[0.03] hover:bg-white/[0.06]"
              )}
              style={{
                background: isLive ? `${e.color}1a` : undefined,
                boxShadow: isLive ? `0 0 12px ${e.color}40` : undefined,
                animation: `eventLogIn 0.3s ease-out ${Math.min(i, 4) * 0.04}s both`,
              }}
            >
              {/* 左侧类型色条 */}
              <div
                className="absolute left-0 top-0 bottom-0 w-1"
                style={{
                  background: e.color,
                  boxShadow: `0 0 6px ${e.color}`,
                }}
              />

              {/* u26：干员头像方块 / 图标用统一容器 */}
              {op ? (
                <div
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded font-display text-[10px] font-bold"
                  style={{
                    background: `linear-gradient(135deg, ${op.color}30, ${op.color}10)`,
                    color: op.color,
                    border: `1px solid ${op.color}66`,
                  }}
                >
                  {op.codename.charAt(0)}
                </div>
              ) : (
                <div
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded"
                  style={{
                    background: `${e.color}18`,
                    color: e.color,
                    border: `1px solid ${e.color}44`,
                  }}
                >
                  <Icon size={12} />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block rounded px-1 font-tech text-[9px] uppercase tracking-wide"
                    style={{ background: `${e.color}22`, color: e.color }}
                  >
                    {TYPE_LABEL[e.type]}
                  </span>
                  {isLive && (
                    <span
                      className="flex items-center gap-0.5 font-mono text-[8px] font-bold"
                      style={{ color: e.color }}
                    >
                      <span
                        className="h-1 w-1 rounded-full"
                        style={{ background: e.color, animation: "livePulse 0.8s ease-in-out infinite" }}
                      />
                      LIVE
                    </span>
                  )}
                  <span className="ml-auto font-mono text-[9px] text-white/40">
                    {fmt(e.time)}
                  </span>
                </div>
                <div className="mt-0.5 break-words text-[11px] leading-snug text-white/80">
                  {e.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 底部类型计数 */}
      <div className="border-t border-neon-cyan/15 px-3 py-1.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[9px]">
          {(Object.keys(TYPE_LABEL) as ReplayEvent["type"][]).map((t) => {
            const count = typeCounts[t] ?? 0;
            if (count === 0) return null;
            return (
              <span key={t} className="text-white/40">
                <span className="text-white/60">{TYPE_LABEL[t]}</span>
                <span className="ml-0.5 text-neon-cyan">{count}</span>
              </span>
            );
          })}
          <span className="ml-auto text-white/40">
            <span className="text-neon-cyan">{visible.length}</span>
            <span className="ml-0.5">/ {events.length}</span>
          </span>
        </div>
      </div>

      <style>{`
        @keyframes livePulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.4); }
        }
        @keyframes eventLogIn {
          from { opacity: 0; transform: translateX(-6px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
