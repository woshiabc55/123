import type { SkillConfig, OperatorConfig } from "@/game/types";
import { PALETTE } from "@/game/palette";
import { cn } from "@/lib/utils";

interface SkillCardProps {
  skill: SkillConfig;
  operator: OperatorConfig;
  index: number;
  onPreview?: (skill: SkillConfig) => void;
}

const TYPE_LABELS: Record<SkillConfig["type"], string> = {
  auto: "自动",
  manual: "手动",
  awakening: "觉醒",
};

const RANGE_LABELS: Record<SkillConfig["range"], string> = {
  self: "自身",
  cross: "十字",
  aoe: "范围",
  line: "直线",
  fan: "扇形",
};

// 技能卡片：序号 badge + 名称 + 描述 + 数值标签
export default function SkillCard({ skill, operator, index, onPreview }: SkillCardProps) {
  const palette = PALETTE[skill.palette];
  const isAwakening = skill.type === "awakening";
  const isHeal = skill.damage < 0;

  return (
    <div
      onClick={() => onPreview?.(skill)}
      className={cn(
        "relative glass-panel clip-corner cursor-pointer overflow-hidden tech-corners border-sweep hover-lift glow-follow",
        "transition-all duration-300 hover:shadow-glow",
        isAwakening && "shadow-glow-gold"
      )}
      style={isAwakening ? { borderColor: "rgba(255,209,102,0.5)" } : undefined}
    >
      {/* 顶部操作者副色发丝线 */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${operator.accent}, transparent)` }}
      />

      {/* 左侧色条 */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1.5"
        style={{
          background: `linear-gradient(180deg, ${palette.hex}, ${palette.glow})`,
          boxShadow: `0 0 12px ${palette.hex}`,
        }}
      />

      {/* 觉醒水印 */}
      {isAwakening && (
        <div className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 rotate-90 select-none">
          <span className="font-display text-2xl font-black tracking-[0.3em] text-neon-gold/10">
            AWAKENING
          </span>
        </div>
      )}

      <div className="relative p-4 pl-5">
        {/* 顶部：序号 + 名称 */}
        <div className="flex items-center gap-3">
          {/* u21：序号徽章升级 —— 渐变底 + 内外发光 + 角点 */}
          <div
            className="relative clip-hex flex items-center justify-center font-display text-xs font-bold"
            style={{
              width: 32,
              height: 32,
              background: `linear-gradient(135deg, ${palette.hex}40, ${palette.hex}15)`,
              color: palette.hex,
              boxShadow: `0 0 14px ${palette.hex}50, inset 0 0 0 1px ${palette.hex}`,
              textShadow: `0 0 6px ${palette.hex}80`,
            }}
          >
            S{index + 1}
            <span
              className="absolute top-0 left-0.5 w-0.5 h-0.5"
              style={{ background: palette.hex }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="truncate font-display text-lg font-bold text-white">{skill.name}</div>
            <div className="truncate font-display text-[10px] tracking-widest text-white/40">
              {skill.nameEn}
            </div>
          </div>
        </div>

        {/* 描述 */}
        <p className="mt-2 text-xs leading-relaxed text-white/55 line-clamp-2">{skill.description}</p>

        {/* 底部标签 */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px]">
          <span
            className={cn(
              "clip-corner-sm px-2 py-0.5 font-tech tracking-wide",
              isAwakening ? "bg-neon-gold/20 text-neon-gold" : "bg-white/5 text-white/60"
            )}
          >
            {TYPE_LABELS[skill.type]}
          </span>
          <span className="clip-corner-sm bg-white/5 px-2 py-0.5 font-tech text-white/60">
            {RANGE_LABELS[skill.range]}
          </span>
          <span className="clip-corner-sm bg-white/5 px-2 py-0.5 font-mono text-white/60">
            SP {skill.cost}
          </span>
          <span
            className={cn(
              "clip-corner-sm px-2 py-0.5 font-mono",
              isHeal ? "bg-neon-jade/15 text-neon-jade" : "bg-neon-magenta/15 text-neon-magenta"
            )}
          >
            {isHeal ? `治疗 ${Math.abs(skill.damage)}` : `伤害 ${skill.damage}`}
          </span>
        </div>
      </div>
    </div>
  );
}
