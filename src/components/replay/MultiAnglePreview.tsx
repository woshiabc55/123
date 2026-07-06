import { Grid, Box, ZoomIn, Orbit } from "lucide-react";
import type { OperatorConfig } from "@/game/types";
import { cn } from "@/lib/utils";
import IconBadge from "@/components/IconBadge";

interface MultiAnglePreviewProps {
  operators: OperatorConfig[];
  currentTime: number;
  activeAngle: number; // 0-3
  onSelectAngle: (i: number) => void;
}

// 4 个机位定义：标签 + 图标 + CSS 视角变换
interface CamDef {
  id: string;
  label: string;
  icon: typeof Grid;
  transform: string;
}

const CAMS: CamDef[] = [
  { id: "CAM-01", label: "战术俯视", icon: Grid, transform: "none" },
  { id: "CAM-02", label: "等距侧视", icon: Box, transform: "rotateX(55deg) rotateZ(45deg)" },
  { id: "CAM-03", label: "近景特写", icon: ZoomIn, transform: "scale(1.8)" },
  { id: "CAM-04", label: "自由旋转", icon: Orbit, transform: "rotate(15deg)" },
];

// 单个机位格子内的"战场缩略图"：网格 + 干员/敌方移动点
function CamThumb({ operators, currentTime, transform }: { operators: OperatorConfig[]; currentTime: number; transform: string }) {
  return (
    <div className="absolute inset-0" style={{ transform, transformOrigin: "center", perspective: "300px" }}>
      {/* 网格底纹 */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,212,255,0.45) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.45) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />
      {/* 干员移动点 */}
      {operators.slice(0, 4).map((op, idx) => {
        const phase = (idx / 4) * Math.PI * 2;
        const x = 50 + Math.sin(currentTime * 0.4 + phase) * 30;
        const y = 50 + Math.cos(currentTime * 0.3 + phase) * 22;
        return (
          <div
            key={op.id}
            className="absolute h-2 w-2 rounded-full"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              background: op.color,
              boxShadow: `0 0 6px ${op.color}`,
              transition: "left 0.1s linear, top 0.1s linear",
            }}
          />
        );
      })}
      {/* 敌方移动点 */}
      {Array.from({ length: 4 }).map((_, idx) => {
        const phase = (idx / 4) * Math.PI * 2 + 1;
        const x = 50 + Math.sin(currentTime * 0.5 + phase) * 35;
        const y = 50 + Math.cos(currentTime * 0.45 + phase) * 25;
        return (
          <div
            key={`e-${idx}`}
            className="absolute h-1.5 w-1.5 rounded-full bg-neon-magenta"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              boxShadow: "0 0 6px #ff2e63",
              transition: "left 0.1s linear, top 0.1s linear",
            }}
          />
        );
      })}
    </div>
  );
}

// 2x2 机位预览：每个格子可点击切换为主播放视角
export default function MultiAnglePreview({
  operators,
  currentTime,
  activeAngle,
  onSelectAngle,
}: MultiAnglePreviewProps) {
  return (
    <div className="grid h-full grid-cols-2 grid-rows-2 gap-2">
      {CAMS.map((cam, i) => {
        const Icon = cam.icon;
        const isActive = i === activeAngle;
        return (
          <button
            key={cam.id}
            onClick={() => onSelectAngle(i)}
            className={cn(
              "glass-panel clip-corner-sm relative h-[140px] overflow-hidden transition-all tech-corners border-sweep hover-lift",
              isActive ? "shadow-glow" : "hover:border-neon-cyan/40"
            )}
            style={isActive ? { borderColor: "rgba(0,212,255,0.65)" } : undefined}
          >
            {/* u28：顶部标签栏 + IconBadge */}
            <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-2 py-1">
              <div className="flex items-center gap-1.5">
                <IconBadge
                  icon={Icon}
                  color={isActive ? "#00d4ff" : "#888888"}
                  size="sm"
                  shape="clip"
                  glow={isActive}
                />
                <span className="font-display text-[10px] tracking-widest text-white/75">{cam.id}</span>
              </div>
              {isActive && (
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-neon-magenta" />
                  <span className="font-mono text-[9px] text-neon-magenta">LIVE</span>
                </div>
              )}
            </div>
            {/* 底部视角名 */}
            <div className="absolute bottom-1 left-2 z-10 font-tech text-[10px] text-white/55">{cam.label}</div>
            {/* 战场缩略图 */}
            <CamThumb operators={operators} currentTime={currentTime} transform={cam.transform} />
            {/* 扫描线 */}
            <div className="scanline-overlay" />
          </button>
        );
      })}
    </div>
  );
}
