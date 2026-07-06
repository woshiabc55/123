import { useState } from "react";
import type { ReactNode } from "react";
import { Star, Heart, Sword, Shield, Sparkles, Wind, Target } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { OPERATORS } from "@/game/data/operators";
import { CLASS_COLORS, CLASS_LABELS } from "@/game/palette";
import type { SkillConfig, OperatorConfig } from "@/game/types";
import OperatorPortrait from "@/components/OperatorPortrait";
import SkillCard from "@/components/SkillCard";
import SkillPreview from "@/components/SkillPreview";
import RadarChart from "@/components/RadarChart";
import IconBadge from "@/components/IconBadge";
import { cn } from "@/lib/utils";

// 干员档案页：顶部选择器 + 三栏布局（信息 / 立绘 / 技能）
export default function Archive() {
  const [selectedId, setSelectedId] = useState(OPERATORS[0].id);
  const [previewing, setPreviewing] = useState<SkillConfig | null>(null);

  const operator = OPERATORS.find((o) => o.id === selectedId) ?? OPERATORS[0];
  const classColor = CLASS_COLORS[operator.class];

  return (
    <div className="app-bg relative h-full w-full overflow-y-auto">
      {/* 漂移网格层 */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,212,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.05) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          animation: "gridDrift 30s linear infinite",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-5">
        {/* 顶部条 */}
        <div className="glass-panel clip-corner flex items-center justify-between gap-4 px-5 py-3">
          <div>
            <h1 className="font-display text-2xl font-black tracking-widest text-gradient-cyan">
              DRYAD ARCHIVE
            </h1>
            <p className="font-display text-xs tracking-[0.4em] text-white/40">干员档案</p>
          </div>

          {/* 干员选择器（u8：稀有度边框 + 悬浮光带） */}
          <div className="flex gap-2 overflow-x-auto py-1" style={{ maxWidth: "60%" }}>
            {OPERATORS.map((op) => {
              const active = op.id === selectedId;
              const rarityClass =
                op.rarity >= 6 ? "rarity-gold" : op.rarity >= 5 ? "rarity-magenta" : "rarity-cyan";
              return (
                <button
                  key={op.id}
                  onClick={() => setSelectedId(op.id)}
                  title={op.codename}
                  className={cn(
                    "relative shrink-0 clip-corner-sm transition-all duration-300 hover-lift",
                    active ? "scale-110 " + rarityClass : "opacity-60 hover:opacity-100"
                  )}
                  style={{ width: 44, height: 44 }}
                >
                  <div
                    className="relative flex h-full w-full items-center justify-center font-display text-xs font-bold overflow-hidden"
                    style={{
                      background: `radial-gradient(circle, ${op.color}30, #0a0e1a)`,
                      color: op.color,
                      border: `1px solid ${active ? op.color : "rgba(255,255,255,0.1)"}`,
                    }}
                  >
                    {op.codename.charAt(0)}
                    {/* u8：悬浮顶部光带 */}
                    <span
                      className="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: `linear-gradient(90deg, transparent, ${op.color}, transparent)` }}
                    />
                    {/* u8：稀有度星点 */}
                    {op.rarity >= 6 && (
                      <span className="absolute bottom-0.5 right-0.5 w-1 h-1 rounded-full bg-neon-gold shadow-glow-gold" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 三栏布局 */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[25%_40%_35%]">
          {/* 左栏：信息 */}
          <div
            className="glass-panel clip-corner p-5"
            style={{ animation: "fadeInUp 0.6s ease-out both" }}
          >
            <div className="font-display text-[10px] tracking-[0.3em] text-white/40">
              {operator.codenameEn}
            </div>
            <h2
              className="font-display text-4xl font-black text-white"
              style={{ textShadow: `0 0 20px ${operator.color}60` }}
            >
              {operator.codename}
            </h2>

            {/* 稀有度 */}
            <div className="mt-1 flex items-center gap-0.5">
              {Array.from({ length: operator.rarity }, (_, i) => (
                <Star key={i} size={14} className="fill-neon-gold text-neon-gold" />
              ))}
            </div>

            {/* 职业阵营 */}
            <div className="mt-3 space-y-1.5 text-xs">
              <Row label="职业">
                <span
                  className="clip-corner-sm px-2 py-0.5 font-tech"
                  style={{
                    background: `${classColor}22`,
                    color: classColor,
                    border: `1px solid ${classColor}55`,
                  }}
                >
                  {CLASS_LABELS[operator.class]}
                </span>
              </Row>
              <Row label="阵营">
                <span className="text-white/70">{operator.faction}</span>
              </Row>
              <Row label="头衔">
                <span className="text-white/70">{operator.title}</span>
              </Row>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-white/55">{operator.bio}</p>

            {/* v14：数值属性条 */}
            <StatBars operator={operator} />

            {/* 雷达图 */}
            <div className="mt-3 flex justify-center">
              <RadarChart stats={operator.stats} color={operator.color} size={220} />
            </div>
          </div>

          {/* 中栏：立绘（u14：发光底座 + 数据流光带） */}
          <div
            className="relative flex flex-col items-center justify-center"
            style={{ animation: "fadeInUp 0.6s ease-out 0.1s both" }}
          >
            {/* u14：立绘背后光晕 */}
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full pointer-events-none -z-10"
              style={{
                background: `radial-gradient(circle, ${operator.color}20 0%, transparent 70%)`,
                filter: "blur(20px)",
              }}
            />
            <OperatorPortrait operator={operator} size={360} />
            <div className="mt-3 w-full glass-panel clip-corner-sm px-3 py-2 relative overflow-hidden">
              {/* u14：数据流顶部光带 */}
              <div
                className="absolute top-0 left-0 right-0 h-px"
                style={{ background: `linear-gradient(90deg, transparent, ${operator.color}, transparent)` }}
              />
              <div className="data-stream overflow-hidden whitespace-nowrap">
                {`> OP_${operator.codenameEn} :: STATUS=STANDBY :: HP ${operator.stats.hp} :: ATK ${operator.stats.atk} :: SYNC 100% :: READY`}
              </div>
            </div>
          </div>

          {/* 右栏：技能 */}
          <div
            className="space-y-3"
            style={{ animation: "fadeInUp 0.6s ease-out 0.2s both" }}
          >
            <div className="px-1 font-display text-xs tracking-[0.3em] text-white/40">
              SKILLS / 技能
            </div>
            {operator.skills.map((sk, i) => (
              <SkillCard
                key={sk.id}
                skill={sk}
                operator={operator}
                index={i}
                onPreview={(s) => setPreviewing(s)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 技能预览弹窗 */}
      {previewing && (
        <SkillPreview
          skill={previewing}
          operator={operator}
          onClose={() => setPreviewing(null)}
        />
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes gridDrift {
          from { background-position: 0 0; }
          to { background-position: 48px 48px; }
        }
      `}</style>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 font-tech text-white/35">{label}</span>
      {children}
    </div>
  );
}

// v14：数值属性条 —— 横向条形可视化，直观对比六维
const STAT_META: {
  key: keyof OperatorConfig["stats"];
  label: string;
  icon: LucideIcon;
  max: number;
}[] = [
  { key: "hp", label: "生命", icon: Heart, max: 2500 },
  { key: "atk", label: "攻击", icon: Sword, max: 800 },
  { key: "def", label: "防御", icon: Shield, max: 500 },
  { key: "res", label: "法抗", icon: Sparkles, max: 80 },
  { key: "spd", label: "攻速", icon: Wind, max: 100 },
  { key: "crit", label: "暴击", icon: Target, max: 50 },
];

function StatBars({ operator }: { operator: OperatorConfig }) {
  return (
    <div className="mt-4 space-y-2">
      <div className="font-display text-[10px] tracking-[0.3em] text-white/40">
        ATTRIBUTES / 属性
      </div>
      {STAT_META.map((meta, idx) => {
        const val = operator.stats[meta.key];
        const ratio = Math.min(1, val / meta.max);
        return (
          <div key={meta.key} className="flex items-center gap-2 group">
            {/* u30：属性图标用 IconBadge 统一 */}
            <IconBadge icon={meta.icon} color={operator.color} size="sm" shape="clip" glow={false} className="shrink-0 group-hover:scale-110 transition-transform" />
            <span className="w-8 font-tech text-[10px] text-white/50">{meta.label}</span>
            {/* u30：属性条 + 流光叠层 */}
            <div className="relative flex-1 h-2 rounded-full bg-white/5 overflow-hidden glass-inset">
              <div
                className="absolute inset-y-0 left-0 rounded-full overflow-hidden"
                style={{
                  width: `${ratio * 100}%`,
                  background: `linear-gradient(90deg, ${operator.color}aa, ${operator.accent})`,
                  boxShadow: `0 0 8px ${operator.color}80`,
                  animation: "statGrow 0.6s ease-out both",
                  animationDelay: `${idx * 0.06}s`,
                }}
              >
                {/* u30：进度条流光 */}
                <div
                  className="absolute inset-0 stat-bar-flow"
                  style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)" }}
                />
              </div>
            </div>
            <span
              className="w-12 text-right font-mono text-[11px] font-bold"
              style={{ color: operator.color, textShadow: `0 0 6px ${operator.color}60` }}
            >
              {val}
            </span>
          </div>
        );
      })}
      <style>{`
        @keyframes statGrow {
          from { width: 0 !important; }
        }
        @keyframes statBarFlow {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .stat-bar-flow { animation: statBarFlow 2.5s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
