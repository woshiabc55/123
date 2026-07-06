import { useMemo } from "react";
import type { OperatorConfig, OperatorClass } from "@/game/types";
import { cn } from "@/lib/utils";
import { Swords, Crosshair, Wand2, Plus, Shield, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface OperatorPortraitProps {
  operator: OperatorConfig;
  size?: number;
  animated?: boolean;
}

// 程序化生成干员立绘：六边形框 + 剪影 + 能量光带 + 粒子环
export default function OperatorPortrait({
  operator,
  size = 280,
  animated = true,
}: OperatorPortraitProps) {
  const { color, accent, codenameEn, rarity } = operator;

  // 粒子环位置（按索引稳定分布，与 operator 无关）
  const particles = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2 + 0.3;
        const radius = 32 + (i % 3) * 5;
        return {
          x: 50 + Math.cos(angle) * radius,
          y: 50 + Math.sin(angle) * radius,
          size: 3 + (i % 3),
          delay: (i * 0.4) % 3,
        };
      }),
    []
  );

  const rarityColor = rarity === 6 ? "#ffd166" : rarity === 5 ? "#ff2e63" : "#00d4ff";

  return (
    <div
      className="relative hex-frame"
      style={{ width: size, height: size, isolation: "isolate" }}
    >
      {/* u25：外圈旋转能量环（虚线刻度） */}
      {animated && (
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            inset: "-6%",
            border: `1px dashed ${color}30`,
            animation: "portraitRingSpin 18s linear infinite",
          }}
        />
      )}
      {/* u25：稀有度星标角标 */}
      <div
        className="absolute top-[2%] right-[6%] z-20 flex items-center gap-0.5 px-1.5 py-0.5 clip-corner-sm"
        style={{
          background: `${rarityColor}22`,
          border: `1px solid ${rarityColor}66`,
          boxShadow: `0 0 8px ${rarityColor}40`,
        }}
      >
        <span className="font-display text-[9px] font-bold" style={{ color: rarityColor }}>
          {rarity}★
        </span>
      </div>

      {/* 粒子环（外层，不裁剪） */}
      {particles.map((p, i) => (
        <div
          key={i}
          className={cn("absolute rounded-full z-10", animated && "animate-float")}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: color,
            boxShadow: `0 0 8px ${color}`,
            opacity: 0.75,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}

      {/* 六边形立绘主体 */}
      <div
        className="absolute inset-0 clip-hex overflow-hidden"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${color}40 0%, ${color}12 38%, #05070f 78%)`,
        }}
      >
        {/* 顶部稀有度色带 */}
        <div
          className="absolute top-0 left-0 right-0 h-1.5"
          style={{ background: `linear-gradient(90deg, transparent, ${rarityColor}, transparent)` }}
        />

        {/* u25：扫描线 */}
        {animated && (
          <div
            className="absolute left-0 right-0 h-12 pointer-events-none portrait-scan"
            style={{
              background: `linear-gradient(180deg, transparent, ${color}18, transparent)`,
            }}
          />
        )}

        {/* 人物剪影：肩 + 头 */}
        <div
          className="absolute left-1/2 -translate-x-1/2"
          style={{
            bottom: "16%",
            width: "72%",
            height: "64%",
            animation: animated ? "breath 4s ease-in-out infinite" : undefined,
          }}
        >
          {/* 肩膀 */}
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2"
            style={{
              width: "100%",
              height: "58%",
              background: "linear-gradient(180deg, #0f1626 0%, #05070f 100%)",
              borderRadius: "55% 55% 18% 18% / 75% 75% 25% 25%",
              boxShadow: `0 0 30px ${color}40, inset 0 0 24px ${accent}30`,
            }}
          />
          {/* 头部 */}
          <div
            className="absolute left-1/2 -translate-x-1/2"
            style={{
              top: "0%",
              width: "40%",
              height: "42%",
              background: "linear-gradient(180deg, #0f1626 0%, #0a0e1a 100%)",
              borderRadius: "50%",
              boxShadow: `0 0 22px ${color}55, inset 0 -6px 14px ${accent}40`,
            }}
          />
          {/* 能量光带（流动） */}
          <div
            className="absolute left-0 right-0"
            style={{
              top: "45%",
              height: 2,
              background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
              boxShadow: `0 0 12px ${accent}`,
              animation: animated ? "energyFlow 3.5s ease-in-out infinite" : undefined,
            }}
          />

          {/* ★ 职业装备特征（v2-02） */}
          <ClassGear opClass={operator.class} color={accent} />
        </div>

        {/* 底部反光 */}
        <div
          className="absolute bottom-0 left-0 right-0 h-1/4"
          style={{ background: `linear-gradient(0deg, ${color}30 0%, transparent 100%)` }}
        />

        {/* 底部代号英文（描边大字） */}
        <div
          className="absolute bottom-2 left-0 right-0 text-center font-display font-bold tracking-widest"
          style={{
            fontSize: size * 0.075,
            color: "transparent",
            WebkitTextStroke: `1px ${color}aa`,
            textShadow: `0 0 12px ${color}80`,
          }}
        >
          {codenameEn}
        </div>
      </div>

      <style>{`
        @keyframes breath {
          0%, 100% { transform: translateX(-50%) scale(1); }
          50% { transform: translateX(-50%) scale(1.025); }
        }
        @keyframes energyFlow {
          0% { top: 20%; opacity: 0; }
          25% { opacity: 1; }
          75% { opacity: 1; }
          100% { top: 80%; opacity: 0; }
        }
        @keyframes portraitRingSpin { to { transform: rotate(360deg); } }
        @keyframes portraitScan {
          0% { top: -20%; }
          100% { top: 100%; }
        }
        .portrait-scan { animation: portraitScan 4s ease-in-out infinite; }
      `}</style>
    </div>
  );
}

// ===== 职业装备图标层（v2-02） =====
const CLASS_ICON: Record<OperatorClass, LucideIcon> = {
  guard: Swords,
  sniper: Crosshair,
  caster: Wand2,
  medic: Plus,
  defender: Shield,
  support: Sparkles,
};

function ClassGear({ opClass, color }: { opClass: OperatorClass; color: string }) {
  const Icon = CLASS_ICON[opClass];
  return (
    <div
      className="absolute"
      style={{
        right: "6%",
        top: "30%",
        width: "22%",
        height: "22%",
        color,
        filter: `drop-shadow(0 0 6px ${color})`,
      }}
    >
      <Icon className="w-full h-full" strokeWidth={1.5} />
    </div>
  );
}
