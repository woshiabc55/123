import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, XCircle, RotateCcw, Home, Skull, Shield, Zap, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { STAGE } from "@/game/data/stage";
import IconBadge from "@/components/IconBadge";

// v13：战斗结算页 —— 胜利/失败全屏覆盖，含战报统计
export default function BattleResult() {
  const navigate = useNavigate();
  const battleEnded = useGameStore((s) => s.battleEnded);
  const battleLog = useGameStore((s) => s.battleLog);
  const currentWave = useGameStore((s) => s.currentWave);
  const totalWaves = useGameStore((s) => s.totalWaves);
  const objectiveHp = useGameStore((s) => s.objectiveHp);
  const objectiveMaxHp = useGameStore((s) => s.objectiveMaxHp);
  const deployPoints = useGameStore((s) => s.deployPoints);
  const reset = useGameStore((s) => s.reset);

  const stats = useMemo(() => {
    const kills = battleLog.filter((l) => l.type === "kill").length;
    const bossKilled = battleLog.some((l) => l.type === "kill" && l.text.includes("BOSS"));
    return {
      kills,
      bossKilled,
      wavesCleared: battleEnded === "victory" ? totalWaves : Math.max(0, currentWave - 1),
    };
  }, [battleLog, battleEnded, currentWave, totalWaves]);

  if (!battleEnded) return null;

  const isVictory = battleEnded === "victory";
  const themeColor = isVictory ? "#ffd166" : "#ff2e63";
  const deployUsed = STAGE.deployPoints - deployPoints;

  const handleRestart = () => {
    reset();
    // 通过重置 + 重新挂载来重启战斗：触发页面 unmount/remount
    window.location.reload();
  };

  const handleHome = () => {
    reset();
    navigate("/");
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/70 fade-in-up">
      {/* 背景径向光晕 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 40%, ${themeColor}22 0%, transparent 60%)`,
        }}
      />

      {/* 结算卡片 */}
      <div
        className="relative w-[min(520px,calc(100%-32px))] glass-panel clip-corner p-6 z-10 tech-corners"
        style={{ boxShadow: `0 0 60px ${themeColor}40, inset 0 0 30px ${themeColor}10` }}
      >
        {/* 顶部色带 + 流光 */}
        <div className="absolute top-0 left-0 right-0 h-1 overflow-hidden" style={{ background: `linear-gradient(90deg, transparent, ${themeColor}, transparent)` }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent result-band-flow" />
        </div>

        {/* 标题区 */}
        <div className="flex flex-col items-center mb-5">
          {/* u23：标题图标用 IconBadge 统一样式 + 旋转外环 */}
          <div className="relative mb-3">
            <IconBadge
              icon={isVictory ? Trophy : XCircle}
              color={themeColor}
              size="lg"
              shape="circle"
              glow
            />
            <span
              className="absolute -inset-2 rounded-full border pointer-events-none"
              style={{ borderColor: `${themeColor}40`, animation: "resultRingSpin 8s linear infinite" }}
            />
          </div>
          <div
            className="font-display font-bold text-3xl tracking-widest"
            style={{ color: themeColor, textShadow: `0 0 16px ${themeColor}80` }}
          >
            {isVictory ? "作战胜利" : "作战失败"}
          </div>
          <div className="font-mono text-[10px] text-white/40 tracking-[0.3em] mt-1">
            {isVictory ? "OPERATION COMPLETE" : "OBJECTIVE LOST"}
          </div>
        </div>

        {/* 战报统计 */}
        <div className="grid grid-cols-2 gap-2 mb-5">
          <StatCard
            icon={Trophy}
            label="波次进度"
            value={`${stats.wavesCleared} / ${totalWaves}`}
            color="#00d4ff"
            delay={0}
          />
          <StatCard
            icon={Skull}
            label="歼灭数"
            value={`${stats.kills}`}
            color="#ff2e63"
            delay={0.08}
          />
          <StatCard
            icon={Shield}
            label="防御剩余"
            value={`${objectiveHp} / ${objectiveMaxHp}`}
            color="#ffd166"
            warning={objectiveHp < objectiveMaxHp * 0.4}
            delay={0.16}
          />
          <StatCard
            icon={Zap}
            label="部署消耗"
            value={`${deployUsed} DP`}
            color="#22d3a6"
            delay={0.24}
          />
        </div>

        {/* BOSS 击破徽章 */}
        {stats.bossKilled && (
          <div
            className="mb-4 px-3 py-2 clip-corner-sm flex items-center gap-2"
            style={{
              background: "rgba(255,209,102,0.1)",
              border: "1px solid rgba(255,209,102,0.4)",
            }}
          >
            <CheckCircle2 size={16} color="#ffd166" />
            <span className="font-display text-sm text-neon-gold">BOSS 击破成就解锁</span>
          </div>
        )}

        {/* 关卡信息 */}
        <div className="mb-5 text-center">
          <div className="font-mono text-[9px] text-white/40 tracking-widest">STAGE</div>
          <div className="font-display font-bold text-sm text-neon-cyan">{STAGE.name}</div>
          <div className="font-mono text-[9px] text-white/30">{STAGE.codename}</div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-2">
          <button
            onClick={handleHome}
            className="btn btn-ghost btn-md clip-corner-sm flex-1"
          >
            <Home size={16} />
            <span>返回主页</span>
          </button>
          <button
            onClick={handleRestart}
            className="btn btn-shine clip-corner-sm flex-1"
            style={{
              background: `${themeColor}22`,
              border: `1px solid ${themeColor}`,
              color: themeColor,
              boxShadow: `0 0 16px ${themeColor}40`,
            }}
          >
            <RotateCcw size={16} />
            <span>再次作战</span>
          </button>
        </div>

        <style>{`
          @keyframes resultBandFlow { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
          .result-band-flow { animation: resultBandFlow 2.5s ease-in-out infinite; }
          @keyframes resultRingSpin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  warning,
  delay,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  color: string;
  warning?: boolean;
  delay: number;
}) {
  const c = warning ? "#ff2e63" : color;
  return (
    <div
      className="relative px-3 py-2 clip-corner-sm flex items-center justify-between hover-lift"
      style={{
        background: `${c}0a`,
        border: `1px solid ${c}33`,
        boxShadow: `inset 0 0 0 1px ${c}10`,
        animation: `resultCardIn 0.5s ease-out ${delay}s both`,
      }}
    >
      <div className="flex items-center gap-2">
        <IconBadge icon={icon} color={c} size="sm" shape="clip" glow={false} />
        <span className="t-mono text-[10px] text-white/50 tracking-wider">{label}</span>
      </div>
      <span className="t-display font-bold text-sm" style={{ color: c, textShadow: `0 0 8px ${c}60` }}>
        {value}
      </span>
      <style>{`
        @keyframes resultCardIn {
          from { opacity: 0; transform: translateY(8px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}
