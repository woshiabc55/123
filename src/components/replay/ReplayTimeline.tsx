import { useState } from "react";
import { Play, Pause, Plus, Zap, Waves, Skull, Target } from "lucide-react";
import { cn } from "@/lib/utils";

// ===== 回放事件类型定义（共享给其他 replay 组件） =====
export interface ReplayEvent {
  time: number; // 触发时间（秒）
  label: string; // 描述
  type: "deploy" | "skill" | "wave" | "kill" | "objective";
  color: string; // 标记色（CSS）
  operatorId?: string; // 关联干员
  skillName?: string; // 技能演出名（type=skill 时使用）
  skillTagline?: string; // 技能演出标语
}

interface ReplayTimelineProps {
  events: ReplayEvent[];
  duration: number;
  currentTime: number;
  onSeek: (t: number) => void;
  playing: boolean;
  onTogglePlay: () => void;
  speed: number;
  onSpeedChange: (s: number) => void;
}

// 事件类型 → 图标
const EVENT_ICON = {
  deploy: Plus,
  skill: Zap,
  wave: Waves,
  kill: Skull,
  objective: Target,
} as const;

const SPEEDS = [0.5, 1, 2, 4];

// 秒 → mm:ss
const fmt = (t: number) => {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

// 横向时间轴：轨道 + 刻度 + 事件标记 + 拖动播放头 + 控制条
export default function ReplayTimeline({
  events,
  duration,
  currentTime,
  onSeek,
  playing,
  onTogglePlay,
  speed,
  onSpeedChange,
}: ReplayTimelineProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const pct = Math.min(100, Math.max(0, (currentTime / duration) * 100));
  const ticks = Array.from({ length: Math.floor(duration / 10) + 1 }, (_, i) => i * 10);

  return (
    <div className="glass-panel clip-corner tech-corners relative h-[140px] flex flex-col px-4 py-3 fade-in-up" style={{ animationDuration: "0.4s" }}>
      {/* u15：时间轴轨道区域 —— 凹陷底 + 流光进度 */}
      <div className="relative mt-1 mb-2 h-7">
        {/* u15：凹陷轨道底 */}
        <div
          className="absolute top-1/2 left-0 right-0 h-2 -translate-y-1/2 rounded-full overflow-hidden glass-inset"
        />
        {/* u15：轨道色彩底纹 */}
        <div
          className="absolute top-1/2 left-0 right-0 h-1.5 -translate-y-1/2 rounded-full opacity-30"
          style={{ background: "linear-gradient(90deg, #00d4ff 0%, #8b5cf6 50%, #ff2e63 100%)" }}
        />
        {/* u15：已播放进度 —— 流光叠层 */}
        <div
          className="absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-full overflow-hidden"
          style={{ width: `${pct}%` }}
        >
          <div
            className="h-full"
            style={{ background: "linear-gradient(90deg, #00d4ff, #2e7fff)" }}
          />
          {/* u15：进度光带流动 */}
          <div
            className="absolute inset-0 replay-progress-flow"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)",
            }}
          />
        </div>
        {/* 刻度 */}
        {ticks.map((t) => {
          const tp = (t / duration) * 100;
          const passed = t <= currentTime;
          return (
            <div key={t} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${tp}%` }}>
              <div
                className="w-px h-2.5"
                style={{ background: passed ? "rgba(0,212,255,0.6)" : "rgba(255,255,255,0.2)" }}
              />
              <div
                className="absolute top-3 left-1/2 -translate-x-1/2 t-mono text-[9px]"
                style={{ color: passed ? "rgba(0,212,255,0.7)" : "rgba(255,255,255,0.35)" }}
              >
                {fmt(t)}
              </div>
            </div>
          );
        })}
        {/* 事件标记 */}
        {events.map((e, i) => {
          const ep = (e.time / duration) * 100;
          const Icon = EVENT_ICON[e.type];
          const passed = e.time <= currentTime;
          return (
            <div
              key={i}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 group"
              style={{ left: `${ep}%` }}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            >
              <div
                className={cn(
                  "clip-diamond flex h-3.5 w-3.5 items-center justify-center transition-transform group-hover:scale-150",
                  !passed && "opacity-50"
                )}
                style={{ background: e.color, boxShadow: `0 0 8px ${e.color}` }}
              >
                <Icon size={8} className="text-black/80" />
              </div>
              {hoverIdx === i && (
                <div className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap glass-panel-elev clip-corner-sm px-2 py-1 text-[10px] fade-in-up" style={{ animationDuration: "0.2s" }}>
                  <span className="t-mono text-neon-cyan">{fmt(e.time)}</span>
                  <span className="ml-1.5 text-white/85">{e.label}</span>
                </div>
              )}
            </div>
          );
        })}
        {/* 播放头 */}
        <div className="absolute top-0 bottom-0 z-10 -translate-x-1/2" style={{ left: `${pct}%` }}>
          <div className="clip-diamond mx-auto h-3.5 w-3.5" style={{ background: "#fff", boxShadow: "0 0 10px #fff, 0 0 18px #00d4ff" }} />
          <div className="mx-auto h-full w-0.5 bg-white/80" style={{ boxShadow: "0 0 6px #00d4ff" }} />
        </div>
        {/* 透明拖拽层（提供 seek + 键盘可达性） */}
        <input
          type="range"
          min={0}
          max={duration}
          step={0.1}
          value={currentTime}
          onChange={(e) => onSeek(parseFloat(e.target.value))}
          aria-label="播放进度"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>

      {/* u15：控制条 */}
      <div className="mt-auto flex items-center gap-3">
        <button
          onClick={onTogglePlay}
          aria-label={playing ? "暂停" : "播放"}
          className="clip-corner-sm flex h-9 w-9 items-center justify-center bg-neon-cyan/15 text-neon-cyan transition hover:bg-neon-cyan/30 hover-lift"
          style={{ boxShadow: "inset 0 0 0 1px rgba(0,212,255,0.3), 0 0 12px rgba(0,212,255,0.2)" }}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <div className="t-mono text-sm tnum">
          <span className="text-neon-cyan" style={{ textShadow: "0 0 8px rgba(0,212,255,0.5)" }}>{fmt(currentTime)}</span>
          <span className="mx-1 text-white/35">/</span>
          <span className="text-white/50">{fmt(duration)}</span>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <span className="mr-1 t-label text-white/40">SPEED</span>
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              className={cn(
                "clip-corner-sm px-2 py-1 t-mono text-[11px] transition",
                speed === s
                  ? "bg-neon-magenta/30 text-neon-magenta shadow-glow-magenta"
                  : "bg-white/5 text-white/55 hover:bg-white/10 hover:text-neon-cyan"
              )}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes replayProgressFlow {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .replay-progress-flow {
          animation: replayProgressFlow 2s linear infinite;
        }
      `}</style>
    </div>
  );
}
