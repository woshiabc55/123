import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { X } from "lucide-react";
import type { SkillConfig, OperatorConfig } from "@/game/types";
import { PALETTE } from "@/game/palette";
import OperatorPortrait from "./OperatorPortrait";
import { cn } from "@/lib/utils";

interface SkillPreviewProps {
  skill: SkillConfig;
  operator: OperatorConfig;
  onClose: () => void;
}

const RANGE_LABELS: Record<SkillConfig["range"], string> = {
  self: "自身",
  cross: "十字",
  aoe: "范围",
  line: "直线",
  fan: "扇形",
};

interface Particle {
  key: string;
  angle: number;
  dist: number;
  size: number;
}

// 技能特效预览：全屏弹窗 + 立绘 + 周期性粒子爆发
export default function SkillPreview({ skill, operator, onClose }: SkillPreviewProps) {
  const palette = PALETTE[skill.palette];
  const isHeal = skill.damage < 0;
  const [bursts, setBursts] = useState<number[]>([]);
  const idRef = useRef(0);

  // 周期性触发粒子爆发（约 3 秒一次）
  useEffect(() => {
    const spawn = () => {
      const id = idRef.current++;
      setBursts((b) => [...b, id]);
      window.setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 1400);
    };
    spawn();
    const t = window.setInterval(spawn, 3000);
    return () => window.clearInterval(t);
  }, []);

  // ESC 关闭
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const particles: Particle[] = bursts.flatMap((bid) =>
    Array.from({ length: 22 }, (_, i) => ({
      key: `${bid}-${i}`,
      angle: (i / 22) * Math.PI * 2 + Math.random() * 0.4,
      dist: 60 + Math.random() * 80,
      size: 3 + Math.random() * 4,
    }))
  );

  const stats = [
    { label: "消耗", value: skill.cost, color: "text-neon-cyan" },
    { label: "持续", value: `${skill.duration}f`, color: "text-white/70" },
    { label: "范围", value: RANGE_LABELS[skill.range], color: "text-white/70" },
    {
      label: isHeal ? "治疗" : "伤害",
      value: Math.abs(skill.damage),
      color: isHeal ? "text-neon-jade" : "text-neon-magenta",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 overlay-fade-in"
      onClick={onClose}
    >
      {/* u16：覆盖层径向光晕 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${palette.hex}15 0%, transparent 60%)`,
        }}
      />
      <div
        className="relative w-full max-w-3xl glass-panel-elev clip-corner overflow-hidden"
        style={{ animation: "skillPopIn 0.4s cubic-bezier(0.22,1.2,0.4,1) both" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* u16：顶部色带 + 流光 */}
        <div className="relative h-1 overflow-hidden" style={{ background: `linear-gradient(90deg, ${palette.hex}, ${palette.glow})` }}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent skill-band-flow" />
        </div>

        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 rounded-full bg-white/5 p-1.5 text-white/70 transition hover:bg-white/15 hover:text-white hover:rotate-90"
          style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1)" }}
          aria-label="关闭"
        >
          <X size={18} />
        </button>

        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-[200px_1fr]">
          {/* 左：立绘 */}
          <div className="flex items-center justify-center">
            <OperatorPortrait operator={operator} size={200} />
          </div>

          {/* 右：详情 */}
          <div className="min-w-0">
            <div className="t-eyebrow">{skill.nameEn}</div>
            <h2
              className="t-display-xl text-3xl"
              style={{ color: palette.hex, textShadow: `0 0 16px ${palette.hex}80` }}
            >
              {skill.name}
            </h2>
            <p className="mt-1 text-xs italic text-white/50">「{skill.tagline}」</p>

            {/* 特效预览画布 */}
            <div
              className="relative mt-3 h-[180px] overflow-hidden clip-corner-sm glass-inset"
              style={{ boxShadow: `inset 0 0 40px ${palette.hex}30` }}
            >
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(0,212,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.2) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />
              <div className="scanline-overlay" />
              {particles.map((p) => (
                <div
                  key={p.key}
                  className="absolute rounded-full"
                  style={{
                    left: "50%",
                    top: "50%",
                    width: p.size,
                    height: p.size,
                    background: palette.hex,
                    boxShadow: `0 0 8px ${palette.hex}`,
                    animation: "particleBurst 1.4s ease-out forwards",
                    "--tx": `${Math.cos(p.angle) * p.dist}px`,
                    "--ty": `${Math.sin(p.angle) * p.dist}px`,
                  } as CSSProperties}
                />
              ))}
              <div className="absolute bottom-2 left-2 data-stream">SPECIAL FX PREVIEW</div>
            </div>

            {/* u16：数值卡片 */}
            <div className="mt-3 grid grid-cols-4 gap-2">
              {stats.map((s) => (
                <div key={s.label} className="glass-panel clip-corner-sm p-2 text-center hover-lift">
                  <div className="t-label text-white/40">{s.label}</div>
                  <div className={cn("t-mono text-sm font-bold mt-0.5", s.color)}>{s.value}</div>
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-white/60">{skill.description}</p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes overlayFadeIn {
          from { opacity: 0; backdrop-filter: blur(0); }
          to { opacity: 1; backdrop-filter: blur(12px); }
        }
        .overlay-fade-in {
          animation: overlayFadeIn 0.3s ease-out both;
        }
        @keyframes skillBandFlow {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .skill-band-flow {
          animation: skillBandFlow 3s ease-in-out infinite;
        }
        @keyframes skillPopIn {
          from { opacity: 0; transform: scale(0.85) translateY(20px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes particleBurst {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
          70% { opacity: 1; }
          100% { transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
