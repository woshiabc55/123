import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowLeft, Maximize, Volume2, Radio, Film } from "lucide-react";
import { Link } from "react-router-dom";
import { OPERATORS, getOperatorById } from "@/game/data/operators";
import type { OperatorConfig } from "@/game/types";
import ReplayTimeline, { type ReplayEvent } from "@/components/replay/ReplayTimeline";
import MultiAnglePreview from "@/components/replay/MultiAnglePreview";
import EventLog from "@/components/replay/EventLog";
import IconBadge from "@/components/IconBadge";
import { cn } from "@/lib/utils";

// 回放总时长（秒）
const DURATION = 120;

// ===== Mock 战报事件（覆盖部署/技能/波次/击杀/目标） =====
const EVENTS: ReplayEvent[] = [
  { time: 2, label: "烬羽部署于 A2 高地", type: "deploy", color: "#ff2e63", operatorId: "op_emberveil" },
  { time: 8, label: "霜霰部署于 B1 制高点", type: "deploy", color: "#00d4ff", operatorId: "op_glacier" },
  { time: 14, label: "第一波敌群接近防线", type: "wave", color: "#8b5cf6" },
  { time: 19, label: "岚隼部署于 C3 狙击位", type: "deploy", color: "#22d3a6", operatorId: "op_sentinel" },
  { time: 26, label: "炽羽散射 · 焚羽漫天", type: "skill", color: "#ff2e63", operatorId: "op_emberveil", skillName: "炽羽散射", skillTagline: "焚羽漫天 · 灰烬覆地" },
  { time: 33, label: "击杀源石虫 ×6", type: "kill", color: "#ff2e63" },
  { time: 41, label: "第二波重装敌群入场", type: "wave", color: "#8b5cf6" },
  { time: 47, label: "磐岳部署于 D2 阻击位", type: "deploy", color: "#ffd166", operatorId: "op_bastion" },
  { time: 54, label: "永冻领域 · 万物静止", type: "skill", color: "#00d4ff", operatorId: "op_glacier", skillName: "永冻领域", skillTagline: "永冻封域 · 万物静止" },
  { time: 62, label: "击杀重装卫士 ×2", type: "kill", color: "#ff2e63" },
  { time: 71, label: "影翎部署于 E1 突击位", type: "deploy", color: "#8b5cf6", operatorId: "op_specter" },
  { time: 78, label: "千机箭雨 · 雨落无遗", type: "skill", color: "#22d3a6", operatorId: "op_sentinel", skillName: "千机箭雨", skillTagline: "千机齐发 · 雨落无遗" },
  { time: 85, label: "第三波精英敌群入场", type: "wave", color: "#8b5cf6" },
  { time: 93, label: "永夜降临·觉醒 · 万物归暗", type: "skill", color: "#8b5cf6", operatorId: "op_specter", skillName: "永夜降临·觉醒", skillTagline: "永夜降临 · 万物归暗" },
  { time: 102, label: "击杀精英斥候 ×3", type: "kill", color: "#ff2e63" },
  { time: 110, label: "夺取核心信标", type: "objective", color: "#ffd166" },
  { time: 117, label: "任务完成 · 战斗结算", type: "objective", color: "#22d3a6" },
];

// 秒 → mm:ss
const fmt = (t: number) => {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const ANGLE_LABELS = ["战术俯视", "等距侧视", "近景特写", "自由旋转"];
const ANGLE_TRANSFORMS = ["none", "rotateX(55deg) rotateZ(45deg)", "scale(1.6)", "rotate(12deg)"];

// ===== 主播放舞台：战场背景 + 干员/敌方移动点 + 技能演出 =====
interface MainStageProps {
  operators: OperatorConfig[];
  currentTime: number;
  activeSkill?: ReplayEvent;
  activeAngle: number;
}

function MainStage({ operators, currentTime, activeSkill, activeAngle }: MainStageProps) {
  // 技能演出粒子（基于命中技能周期性爆发）
  const particles = useMemo(() => {
    if (!activeSkill) return [];
    return Array.from({ length: 24 }, (_, i) => ({
      key: `${activeSkill.time}-${i}`,
      angle: (i / 24) * Math.PI * 2 + Math.random() * 0.3,
      dist: 80 + Math.random() * 100,
      size: 3 + Math.random() * 4,
    }));
  }, [activeSkill]);

  const skillColor = activeSkill?.color ?? "#00d4ff";
  const skillOperator = activeSkill?.operatorId ? getOperatorById(activeSkill.operatorId) : undefined;

  return (
    <div className="absolute inset-0 overflow-hidden bg-abyss-900">
      {/* 战场网格底纹 */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,212,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.2) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div className="absolute inset-0 bg-radial-fade opacity-50" />
      <div className="scanline-overlay" />

      {/* 战场视角容器（随当前机位变换） */}
      <div
        className="absolute inset-0 transition-transform duration-500 ease-out"
        style={{ transform: ANGLE_TRANSFORMS[activeAngle], transformOrigin: "center", perspective: "600px" }}
      >
        {/* 干员移动点（带光环 + 代号） */}
        {operators.map((op, idx) => {
          const phase = (idx / operators.length) * Math.PI * 2;
          const x = 50 + Math.sin(currentTime * 0.3 + phase) * 28;
          const y = 50 + Math.cos(currentTime * 0.22 + phase) * 20;
          return (
            <div
              key={op.id}
              className="absolute"
              style={{ left: `${x}%`, top: `${y}%`, transition: "left 0.1s linear, top 0.1s linear" }}
            >
              <div className="relative -translate-x-1/2 -translate-y-1/2">
                <div className="h-3 w-3 rounded-full" style={{ background: op.color, boxShadow: `0 0 12px ${op.color}` }} />
                <div className="absolute inset-0 animate-ping rounded-full" style={{ background: op.color, opacity: 0.4 }} />
                <div className="absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap font-mono text-[8px]" style={{ color: op.color }}>
                  {op.codename}
                </div>
              </div>
            </div>
          );
        })}
        {/* 敌方移动点 */}
        {Array.from({ length: 6 }).map((_, idx) => {
          const phase = (idx / 6) * Math.PI * 2 + 1.5;
          const x = 50 + Math.sin(currentTime * 0.45 + phase) * 38;
          const y = 50 + Math.cos(currentTime * 0.38 + phase) * 28;
          return (
            <div
              key={`enemy-${idx}`}
              className="absolute h-2 w-2 rounded-full bg-neon-magenta"
              style={{ left: `${x}%`, top: `${y}%`, boxShadow: "0 0 8px #ff2e63", transition: "left 0.1s linear, top 0.1s linear" }}
            />
          );
        })}
      </div>

      {/* 左上：机位标签 */}
      <div className="absolute left-3 top-3 z-10 flex items-center gap-2 glass-panel clip-corner-sm px-3 py-1.5 tech-corners">
        <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-neon-cyan" />
        <span className="font-display text-xs tracking-widest text-white/80">CAM-0{activeAngle + 1}</span>
        <span className="font-tech text-[10px] text-white/50">{ANGLE_LABELS[activeAngle]}</span>
      </div>

      {/* 右上：当前时间 */}
      <div className="absolute right-3 top-3 z-10 glass-panel clip-corner-sm px-3 py-1.5 text-right">
        <div className="font-mono text-sm text-neon-cyan" style={{ textShadow: "0 0 8px rgba(0,212,255,0.5)" }}>{fmt(currentTime)}</div>
        <div className="font-mono text-[9px] text-white/40">/ {fmt(DURATION)}</div>
      </div>

      {/* 左下：战斗信息 —— u27 glass-inset + IconBadge */}
      <div className="absolute bottom-3 left-3 z-10 flex flex-col gap-1.5">
        <div className="glass-inset clip-corner-sm px-3 py-1.5 flex items-center gap-2">
          <IconBadge icon={Film} color="#00d4ff" size="sm" shape="clip" glow={false} />
          <div className="font-mono text-[10px] text-white/50">
            <span className="text-white/40">STAGE</span> <span className="text-neon-cyan">残烬走廊-01</span>
          </div>
        </div>
        <div className="glass-inset clip-corner-sm px-3 py-1.5 flex items-center gap-2">
          <IconBadge icon={Radio} color="#ff2e63" size="sm" shape="clip" glow={false} />
          <div className="font-mono text-[10px] text-white/50">
            <span className="text-neon-cyan">{operators.length}</span> OPS <span className="text-white/30">|</span> <span className="text-neon-magenta">6</span> ENEMIES
          </div>
        </div>
      </div>

      {/* 中央技能演出 */}
      {activeSkill && (
        <div
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
          style={{ animation: "replaySkillBurst 2s ease-out forwards" }}
        >
          {/* 全屏光晕 */}
          <div className="absolute inset-0" style={{ background: `radial-gradient(circle, ${skillColor}30 0%, transparent 70%)` }} />
          {/* 粒子爆发 */}
          {particles.map((p) => (
            <div
              key={p.key}
              className="absolute rounded-full"
              style={
                {
                  left: "50%",
                  top: "50%",
                  width: p.size,
                  height: p.size,
                  background: skillColor,
                  boxShadow: `0 0 10px ${skillColor}`,
                  animation: "replayParticle 1.6s ease-out forwards",
                  "--tx": `${Math.cos(p.angle) * p.dist}px`,
                  "--ty": `${Math.sin(p.angle) * p.dist}px`,
                } as CSSProperties
              }
            />
          ))}
          {/* 演出文字 */}
          <div className="relative text-center">
            {skillOperator && (
              <div className="mb-2 font-display text-xs tracking-[0.3em]" style={{ color: skillColor, opacity: 0.85 }}>
                {skillOperator.codenameEn}
              </div>
            )}
            <h2
              className="font-display text-5xl font-black"
              style={{ color: skillColor, textShadow: `0 0 24px ${skillColor}, 0 0 48px ${skillColor}80` }}
            >
              {activeSkill.skillName}
            </h2>
            <p className="mt-3 font-tech text-lg italic" style={{ color: `${skillColor}cc` }}>
              「{activeSkill.skillTagline}」
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== 战报回放主页面 =====
export default function Replay() {
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [activeAngle, setActiveAngle] = useState(0);

  // 播放推进：每 100ms 推进 0.1 * speed 秒，到 duration 停止
  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setCurrentTime((c) => {
        const next = c + 0.1 * speed;
        if (next >= DURATION) {
          setPlaying(false);
          return DURATION;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(t);
  }, [playing, speed]);

  // 参与回放的干员（去重，保持 OPERATORS 顺序）
  const operators = useMemo<OperatorConfig[]>(() => {
    const ids = new Set(EVENTS.map((e) => e.operatorId).filter(Boolean) as string[]);
    return OPERATORS.filter((op) => ids.has(op.id));
  }, []);

  // 当前命中技能事件（命中后 2 秒内显示演出）
  const activeSkill = useMemo(
    () =>
      EVENTS.find(
        (e) => e.type === "skill" && e.time <= currentTime && currentTime - e.time < 2
      ),
    [currentTime]
  );

  return (
    <div className="app-bg relative h-full w-full overflow-hidden text-white">
      {/* 主内容区（右侧预留 296px 给悬浮事件日志） */}
      <div className="relative z-10 h-full pr-[296px]">
        {/* 顶部横条 */}
        <header className="glass-panel clip-corner-sm relative mx-3 mt-3 flex items-center gap-4 px-4 py-2 [animation:replayFadeDown_0.5s_ease-out_both]">
          <Link
            to="/battle"
            className="btn btn-ghost btn-sm clip-corner-sm"
          >
            <ArrowLeft size={16} />
            <span>返回</span>
          </Link>
          <div className="h-6 w-px bg-neon-cyan/30" />
          <div>
            <h1 className="text-gradient-cyan font-display text-xl font-black tracking-wider">BATTLE REPLAY</h1>
            <div className="-mt-1 font-tech text-[11px] text-white/50">/ 战报回放</div>
          </div>
          <div className="h-6 w-px bg-neon-cyan/30" />
          <div className="flex items-center gap-2">
            <span className="t-label text-neon-cyan/70">STAGE</span>
            <span className="font-display text-sm text-white">残烬走廊 · STAGE-01</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="t-mono text-[10px] text-white/40">REC</span>
            <span className="h-2 w-2 animate-pulse-glow rounded-full bg-neon-magenta" />
            <button className="ml-1 btn btn-ghost btn-sm clip-corner-sm" aria-label="音量">
              <Volume2 size={14} />
            </button>
            <button className="btn btn-ghost btn-sm clip-corner-sm" aria-label="全屏">
              <Maximize size={14} />
            </button>
          </div>
        </header>

        {/* 主体：主播放 + 机位 + 时间轴 */}
        <div className="flex flex-col gap-3 px-3 py-3" style={{ height: "calc(100% - 64px)" }}>
          {/* 主播放区 */}
          <section className="glass-panel clip-corner relative overflow-hidden [animation:replayFade_0.6s_ease-out_both]" style={{ flex: "55 1 0%" }}>
            <MainStage operators={operators} currentTime={currentTime} activeSkill={activeSkill} activeAngle={activeAngle} />
          </section>
          {/* 机位预览 */}
          <section className="[animation:replayFade_0.7s_ease-out_both]" style={{ flex: "22 1 0%", animationDelay: "0.08s" }}>
            <MultiAnglePreview operators={operators} currentTime={currentTime} activeAngle={activeAngle} onSelectAngle={setActiveAngle} />
          </section>
          {/* 时间轴 */}
          <section className={cn("[animation:replayFade_0.8s_ease-out_both]")} style={{ flex: "23 1 0%", animationDelay: "0.16s" }}>
            <ReplayTimeline
              events={EVENTS}
              duration={DURATION}
              currentTime={currentTime}
              onSeek={setCurrentTime}
              playing={playing}
              onTogglePlay={() => setPlaying((p) => !p)}
              speed={speed}
              onSpeedChange={setSpeed}
            />
          </section>
        </div>
      </div>

      {/* 右侧悬浮事件日志（absolute 定位，从顶到底） */}
      <aside className="absolute bottom-3 right-3 top-3 z-20 w-[280px] [animation:replayFadeRight_0.6s_ease-out_both]">
        <EventLog events={EVENTS} currentTime={currentTime} />
      </aside>

      {/* 入场 + 技能演出关键帧 */}
      <style>{`
        @keyframes replayFade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes replayFadeDown { from { opacity: 0; transform: translateY(-12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes replayFadeRight { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes replaySkillBurst {
          0% { opacity: 0; transform: scale(0.6); }
          20% { opacity: 1; transform: scale(1.1); }
          80% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(1.05); }
        }
        @keyframes replayParticle {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
          70% { opacity: 1; }
          100% { transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
