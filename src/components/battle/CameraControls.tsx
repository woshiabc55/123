import { useGameStore } from "@/store/useGameStore";
import { CAMERA_VIEWS } from "@/game/data/stage";
import { cn } from "@/lib/utils";
import { Grid3x3, Box, ZoomIn, Orbit, RotateCw, RotateCcw } from "lucide-react";
import type { CameraView } from "@/game/types";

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
    <div className="glass-panel clip-corner w-44 p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between border-b border-neon-cyan/15 pb-2">
        <span className="font-display font-bold text-[10px] tracking-[0.2em] text-neon-cyan">
          CAMERA
        </span>
        <span className="font-mono text-[9px] text-white/40">4 CH</span>
      </div>

      {/* 视角按钮组 */}
      <div className="grid grid-cols-2 gap-1.5">
        {CAMERA_VIEWS.map((view) => {
          const Icon = ICONS[view.id];
          const active = cameraView === view.id;
          return (
            <button
              key={view.id}
              onClick={() => setCameraView(view.id as CameraView)}
              className={cn(
                "flex flex-col items-center gap-1 p-2 clip-corner-sm transition-all duration-200",
                active
                  ? "bg-neon-cyan/20 ring-1 ring-neon-cyan text-neon-cyan shadow-glow"
                  : "bg-white/[0.03] text-white/50 hover:bg-neon-cyan/10 hover:text-neon-cyan"
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="font-display text-[8px] tracking-wider">{view.labelEn}</span>
              <span className="text-[8px] opacity-70">{view.label}</span>
            </button>
          );
        })}
      </div>

      {/* 自由旋转控制 */}
      <div
        className={cn(
          "flex flex-col gap-1.5 pt-2 border-t border-neon-cyan/15 transition-opacity",
          cameraView === "free" ? "opacity-100" : "opacity-40 pointer-events-none"
        )}
      >
        <span className="text-[9px] font-mono text-neon-cyan/60 text-center">ROTATION</span>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setCameraRotation(cameraRotation - Math.PI / 6)}
            className="w-8 h-8 flex items-center justify-center clip-corner-sm bg-white/[0.04] hover:bg-neon-cyan/15 text-white/60 hover:text-neon-cyan transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-[10px] text-neon-cyan w-12 text-center">
            {Math.round(((cameraRotation * 180) / Math.PI) % 360)}°
          </span>
          <button
            onClick={() => setCameraRotation(cameraRotation + Math.PI / 6)}
            className="w-8 h-8 flex items-center justify-center clip-corner-sm bg-white/[0.04] hover:bg-neon-cyan/15 text-white/60 hover:text-neon-cyan transition"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="text-[8px] font-mono text-white/30 text-center">
          滚轮缩放 · 拖拽旋转
        </div>
      </div>
    </div>
  );
}
