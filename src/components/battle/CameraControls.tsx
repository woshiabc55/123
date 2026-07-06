import { useGameStore } from "@/store/useGameStore";
import { CAMERA_VIEWS } from "@/game/data/stage";
import { cn } from "@/lib/utils";
import { Grid3x3, Box, ZoomIn, Orbit, RotateCw, RotateCcw, Aperture } from "lucide-react";
import type { CameraView } from "@/game/types";
import IconBadge from "@/components/IconBadge";

const ICONS: Record<string, typeof Grid3x3> = {
  tactical: Grid3x3,
  isometric: Box,
  closeup: ZoomIn,
  free: Orbit,
};

// ===== 多视角镜头控制 =====
export default function CameraControls() {
  const cameraView = useGameStore((s) => s.cameraView);
  const setCameraView = useGameStore((s) => s.setCameraView);
  const cameraRotation = useGameStore((s) => s.cameraRotation);
  const setCameraRotation = useGameStore((s) => s.setCameraRotation);

  return (
    <div className="glass-panel clip-corner w-44 p-3 flex flex-col gap-2 fade-in-up" style={{ animationDuration: "0.4s" }}>
      <div className="panel-header justify-between">
        <div className="flex items-center gap-2">
          <IconBadge icon={Aperture} color="#00d4ff" size="sm" shape="clip" />
          <span className="section-title">CAMERA</span>
        </div>
        <span className="t-mono text-[9px] text-white/40">4 CH</span>
      </div>

      {/* u12：视角按钮组 —— 圆形按钮 + 连接线 */}
      <div className="relative grid grid-cols-2 gap-1.5">
        {CAMERA_VIEWS.map((view, idx) => {
          const Icon = ICONS[view.id];
          const active = cameraView === view.id;
          return (
            <button
              key={view.id}
              onClick={() => setCameraView(view.id as CameraView)}
              className={cn(
                "relative flex flex-col items-center gap-1 p-2 clip-corner-sm transition-all duration-200 group",
                active
                  ? "bg-neon-cyan/20 ring-1 ring-neon-cyan text-neon-cyan shadow-glow"
                  : "bg-white/[0.03] text-white/50 hover:bg-neon-cyan/10 hover:text-neon-cyan hover-lift"
              )}
              style={{ animation: `fadeInUp 0.3s ease-out ${idx * 0.05}s both` }}
            >
              {/* u12：圆形图标容器 */}
              <div
                className={cn(
                  "relative w-8 h-8 rounded-full flex items-center justify-center transition-all",
                  active ? "bg-neon-cyan/20" : "bg-white/5 group-hover:bg-neon-cyan/10"
                )}
                style={active ? { boxShadow: "0 0 12px rgba(0,212,255,0.5), inset 0 0 0 1px rgba(0,212,255,0.6)" } : undefined}
              >
                <Icon className="w-4 h-4" />
                {/* u12：激活态外环 */}
                {active && (
                  <span className="absolute -inset-1 rounded-full border border-neon-cyan/40 animate-spin-slow" />
                )}
              </div>
              <span className="t-display text-[8px] tracking-wider">{view.labelEn}</span>
              <span className="text-[8px] opacity-70">{view.label}</span>
            </button>
          );
        })}
      </div>

      {/* u12：自由旋转控制 —— 圆形按钮 + 中心度数 */}
      <div
        className={cn(
          "relative flex flex-col gap-1.5 pt-2 border-t border-neon-cyan/15 transition-opacity",
          cameraView === "free" ? "opacity-100" : "opacity-40 pointer-events-none"
        )}
      >
        <span className="t-mono text-[9px] text-neon-cyan/60 text-center tracking-widest">ROTATION</span>
        <div className="relative flex items-center justify-center gap-2">
          <button
            onClick={() => setCameraRotation(cameraRotation - Math.PI / 6)}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-white/[0.04] hover:bg-neon-cyan/15 text-white/60 hover:text-neon-cyan transition-all hover-lift"
            style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {/* u12：中心度数胶囊 */}
          <div
            className="relative px-2 py-1 rounded-full glass-inset"
            style={{ minWidth: 48 }}
          >
            <span className="t-mono text-[10px] text-neon-cyan text-center block">
              {Math.round(((cameraRotation * 180) / Math.PI) % 360)}°
            </span>
          </div>
          <button
            onClick={() => setCameraRotation(cameraRotation + Math.PI / 6)}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-white/[0.04] hover:bg-neon-cyan/15 text-white/60 hover:text-neon-cyan transition-all hover-lift"
            style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }}
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="t-mono text-[8px] text-white/30 text-center">
          滚轮缩放 · 拖拽旋转
        </div>
      </div>
    </div>
  );
}
