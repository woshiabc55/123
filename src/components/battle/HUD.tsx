import { useGameStore } from "@/store/useGameStore";
import { cn } from "@/lib/utils";
import { Coins, Waves, Skull, Shield, Pause, Play, FastForward, RotateCcw } from "lucide-react";

// ===== 顶部 HUD：资源 / 波次 / 敌情 / 控制 =====
export default function HUD() {
  const deployPoints = useGameStore((s) => s.deployPoints);
  const currentWave = useGameStore((s) => s.currentWave);
  const totalWaves = useGameStore((s) => s.totalWaves);
  const enemies = useGameStore((s) => s.enemies);
  const waveInProgress = useGameStore((s) => s.waveInProgress);
  const objectiveHp = useGameStore((s) => s.objectiveHp);
  const objectiveMaxHp = useGameStore((s) => s.objectiveMaxHp);
  const prepTimer = useGameStore((s) => s.prepTimer);
  const battlePaused = useGameStore((s) => s.battlePaused);
  const battleSpeed = useGameStore((s) => s.battleSpeed);
  const battleEnded = useGameStore((s) => s.battleEnded);

  const togglePause = useGameStore((s) => s.togglePause);
  const setSpeed = useGameStore((s) => s.setSpeed);

  return (
    <div className="glass-panel clip-corner flex items-center gap-3 sm:gap-5 px-3 sm:px-5 py-2 sm:py-2.5 flex-wrap">
      {/* 部署点数 */}
      <Stat icon={<Coins className="w-3.5 h-3.5" />} label="DEPLOY" value={deployPoints} color="#ffd166" />
      <Divider className="hidden sm:block" />

      {/* 波次 */}
      <Stat
        icon={<Waves className="w-3.5 h-3.5" />}
        label="WAVE"
        value={`${currentWave}/${totalWaves}`}
        color={waveInProgress ? "#ff2e63" : "#00d4ff"}
        pulse={waveInProgress}
      />
      <Divider className="hidden sm:block" />

      {/* 敌情 */}
      <Stat
        icon={<Skull className="w-3.5 h-3.5" />}
        label="ENEMY"
        value={enemies.length}
        color="#ff2e63"
      />
      <Divider className="hidden sm:block" />

      {/* 防御目标（v2-03：显示真实剩余生命） */}
      <Stat
        icon={<Shield className="w-3.5 h-3.5" />}
        label="OBJ"
        value={`${objectiveHp}/${objectiveMaxHp}`}
        color={objectiveHp <= 3 ? "#ff2e63" : "#22d3a6"}
        pulse={objectiveHp <= 3}
      />

      {/* 中央状态条 */}
      <div className="flex-1 mx-3 flex items-center justify-center">
        <div className="flex items-center gap-2">
          {battleEnded === "victory" && (
            <span className="font-display font-bold text-sm text-neon-jade tracking-[0.3em] animate-pulse-glow">
              ★ VICTORY ★
            </span>
          )}
          {battleEnded === "defeat" && (
            <span className="font-display font-bold text-sm text-neon-magenta tracking-[0.3em] animate-pulse-glow">
              ✕ DEFEAT ✕
            </span>
          )}
          {!battleEnded && battlePaused && (
            <span className="font-display font-bold text-sm text-neon-gold tracking-[0.3em]">
              ‖ PAUSED
            </span>
          )}
          {!battleEnded && !battlePaused && prepTimer > 0 && (
            <span className="font-display font-bold text-sm text-neon-cyan tracking-[0.3em] animate-pulse">
              ⏱ PREP · {Math.ceil(prepTimer)}s
            </span>
          )}
          {!battleEnded && !battlePaused && prepTimer <= 0 && (
            <span className="font-mono text-[10px] text-neon-cyan/70 tracking-widest">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-neon-jade mr-2 animate-pulse" />
              COMBAT ACTIVE
            </span>
          )}
        </div>
      </div>

      <Divider />

      {/* 暂停 / 倍速 */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={togglePause}
          disabled={!!battleEnded}
          className={cn(
            "w-8 h-8 flex items-center justify-center clip-corner-sm transition-all",
            battlePaused
              ? "bg-neon-jade/20 text-neon-jade ring-1 ring-neon-jade"
              : "bg-white/[0.04] text-white/60 hover:bg-neon-cyan/15 hover:text-neon-cyan",
            battleEnded && "opacity-40 cursor-not-allowed"
          )}
        >
          {battlePaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>

        <div className="flex items-center gap-0.5 bg-white/[0.04] clip-corner-sm p-0.5">
          {[1, 2, 3].map((sp) => (
            <button
              key={sp}
              onClick={() => setSpeed(sp)}
              className={cn(
                "px-2 py-1 text-[10px] font-mono font-bold clip-corner-sm transition-all",
                battleSpeed === sp
                  ? "bg-neon-cyan/30 text-neon-cyan"
                  : "text-white/40 hover:text-neon-cyan"
              )}
            >
              {sp}×
            </button>
          ))}
        </div>

        <button
          onClick={() => window.location.reload()}
          className="w-8 h-8 flex items-center justify-center clip-corner-sm bg-white/[0.04] text-white/60 hover:bg-neon-magenta/15 hover:text-neon-magenta transition-all"
          title="重启战斗"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <FastForward className="w-3 h-3 text-neon-cyan/40 ml-1" />
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  color,
  pulse,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
  pulse?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={cn("w-7 h-7 flex items-center justify-center clip-corner-sm", pulse && "animate-pulse")}
        style={{ background: color + "20", color, boxShadow: `0 0 8px ${color}40` }}
      >
        {icon}
      </div>
      <div className="leading-none">
        <div className="font-mono text-[8px] text-white/40 tracking-widest">{label}</div>
        <div className="font-display font-bold text-sm" style={{ color }}>
          {value}
        </div>
      </div>
    </div>
  );
}

function Divider({ className }: { className?: string }) {
  return <div className={cn("h-7 w-px bg-neon-cyan/15", className)} />;
}
