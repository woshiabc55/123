import { useEffect, useState } from "react";
import { Trophy, Skull, Swords, Crown, ShieldCheck, Star } from "lucide-react";
import IconBadge from "@/components/IconBadge";
import { useGameStore } from "@/store/useGameStore";

// v20：成就统计面板 —— 持久化累计战绩 + 单局成就
const STORAGE_KEY = "arkcmd.achievements";

interface AchievementStats {
  victories: number;
  defeats: number;
  bossKills: number;
  totalKills: number;
  perfectDefense: number; // 防御目标满血通关
  battlesFought: number;
}

const DEFAULT_STATS: AchievementStats = {
  victories: 0,
  defeats: 0,
  bossKills: 0,
  totalKills: 0,
  perfectDefense: 0,
  battlesFought: 0,
};

function loadStats(): AchievementStats {
  if (typeof localStorage === "undefined") return DEFAULT_STATS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATS;
  }
}

function saveStats(s: AchievementStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // 忽略写入失败
  }
}

// 成就定义（基于累计数据解锁）
const ACHIEVEMENTS = [
  {
    id: "first_blood",
    name: "初战告捷",
    desc: "完成首场胜利",
    icon: Trophy,
    color: "#ffd166",
    check: (s: AchievementStats) => s.victories >= 1,
  },
  {
    id: "boss_slayer",
    name: "弑神者",
    desc: "击破首位 BOSS",
    icon: Crown,
    color: "#ff2e63",
    check: (s: AchievementStats) => s.bossKills >= 1,
  },
  {
    id: "centurion",
    name: "百战之将",
    desc: "累计击杀 20 名敌人",
    icon: Skull,
    color: "#8b5cf6",
    check: (s: AchievementStats) => s.totalKills >= 20,
  },
  {
    id: "flawless",
    name: "完美防御",
    desc: "防御目标满血通关",
    icon: ShieldCheck,
    color: "#22d3a6",
    check: (s: AchievementStats) => s.perfectDefense >= 1,
  },
  {
    id: "veteran",
    name: "身经百战",
    desc: "参与 5 场战斗",
    icon: Swords,
    color: "#00d4ff",
    check: (s: AchievementStats) => s.battlesFought >= 5,
  },
  {
    id: "champion",
    name: "战术大师",
    desc: "取得 3 场胜利",
    icon: Star,
    color: "#ffd166",
    check: (s: AchievementStats) => s.victories >= 3,
  },
];

export default function AchievementsPanel() {
  const [stats, setStats] = useState<AchievementStats>(DEFAULT_STATS);
  const battleEnded = useGameStore((s) => s.battleEnded);
  const battleLog = useGameStore((s) => s.battleLog);
  const objectiveHp = useGameStore((s) => s.objectiveHp);
  const objectiveMaxHp = useGameStore((s) => s.objectiveMaxHp);

  // 首次加载读取
  useEffect(() => {
    setStats(loadStats());
  }, []);

  // 战斗结束时累计统计
  useEffect(() => {
    if (!battleEnded) return;
    const prev = loadStats();
    const kills = battleLog.filter((l) => l.type === "kill").length;
    const bossKilled = battleLog.some((l) => l.type === "kill" && l.text.includes("BOSS"));
    const next: AchievementStats = {
      victories: prev.victories + (battleEnded === "victory" ? 1 : 0),
      defeats: prev.defeats + (battleEnded === "defeat" ? 1 : 0),
      bossKills: prev.bossKills + (bossKilled ? 1 : 0),
      totalKills: prev.totalKills + kills,
      perfectDefense:
        prev.perfectDefense +
        (battleEnded === "victory" && objectiveHp >= objectiveMaxHp ? 1 : 0),
      battlesFought: prev.battlesFought + 1,
    };
    saveStats(next);
    setStats(next);
  }, [battleEnded, battleLog, objectiveHp, objectiveMaxHp]);

  const unlockedCount = ACHIEVEMENTS.filter((a) => a.check(stats)).length;
  const winRate = stats.battlesFought > 0 ? Math.round((stats.victories / stats.battlesFought) * 100) : 0;

  return (
    <section className="mt-12">
      <div className="flex items-center gap-3 mb-4">
        <IconBadge icon={Trophy} color="#ffd166" size="sm" shape="circle" />
        <h2 className="t-display font-bold text-xl text-white tracking-wider">指挥官战绩</h2>
        <span className="t-mono text-[10px] text-white/40 tracking-widest">
          COMMANDER STATS
        </span>
        <span className="ml-auto t-mono text-xs text-neon-gold">
          {unlockedCount} / {ACHIEVEMENTS.length} 成就
        </span>
      </div>

      <div className="grid md:grid-cols-[1fr_1.2fr] gap-4">
        {/* 左：累计数据 */}
        <div className="glass-panel clip-corner p-5">
          <div className="grid grid-cols-3 gap-3">
            <StatBlock label="战斗场次" value={stats.battlesFought} color="#00d4ff" />
            <StatBlock label="胜利" value={stats.victories} color="#22d3a6" />
            <StatBlock label="失败" value={stats.defeats} color="#ff2e63" />
            <StatBlock label="胜率" value={`${winRate}%`} color="#ffd166" />
            <StatBlock label="累计击杀" value={stats.totalKills} color="#8b5cf6" />
            <StatBlock label="BOSS 击破" value={stats.bossKills} color="#ff2e63" />
          </div>
          <div className="mt-4 pt-3 border-t border-neon-cyan/10 font-mono text-[10px] text-white/30">
            数据本地持久化 · 完成战斗后自动更新
          </div>
        </div>

        {/* 右：成就网格 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = a.check(stats);
            const Icon = a.icon;
            return (
              <div
                key={a.id}
                className="relative clip-corner-sm p-3 overflow-hidden transition-all"
                style={{
                  background: unlocked ? `${a.color}15` : "rgba(255,255,255,0.02)",
                  border: `1px solid ${unlocked ? a.color + "55" : "rgba(255,255,255,0.06)"}`,
                  opacity: unlocked ? 1 : 0.5,
                }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon
                    size={16}
                    style={{
                      color: unlocked ? a.color : "#666",
                      filter: unlocked ? `drop-shadow(0 0 4px ${a.color})` : "none",
                    }}
                  />
                  <span
                    className="font-display text-xs font-bold"
                    style={{ color: unlocked ? a.color : "#888" }}
                  >
                    {a.name}
                  </span>
                </div>
                <p className="text-[10px] text-white/50 leading-snug">{a.desc}</p>
                {unlocked && (
                  <div
                    className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
                    style={{ background: a.color, boxShadow: `0 0 6px ${a.color}` }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function StatBlock({
  label,
  value,
  color,
}: {
  label: string;
  value: number | string;
  color: string;
}) {
  return (
    <div
      className="clip-corner-sm px-3 py-2"
      style={{ background: `${color}10`, border: `1px solid ${color}33` }}
    >
      <div className="font-mono text-[9px] text-white/40 tracking-widest">{label}</div>
      <div className="font-display font-black text-xl" style={{ color }}>
        {value}
      </div>
    </div>
  );
}
