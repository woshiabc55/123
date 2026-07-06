import { Maximize2, Minimize2, PanelRightClose, PanelRightOpen, Atom } from "lucide-react";
import { useEffect } from "react";
import { usePlayerStore } from "@/store/usePlayerStore";
import { cn } from "@/lib/utils";

export default function TopBar() {
  const panelOpen = usePlayerStore((s) => s.panelOpen);
  const togglePanel = usePlayerStore((s) => s.togglePanel);
  const fullscreen = usePlayerStore((s) => s.fullscreen);
  const setFullscreen = usePlayerStore((s) => s.setFullscreen);
  const mode = usePlayerStore((s) => s.mode);

  useEffect(() => {
    const onFsChange = () => {
      setFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, [setFullscreen]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void document.documentElement.requestFullscreen();
    }
  };

  return (
    <div className="pointer-events-auto flex items-center justify-between px-6 py-4">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-neon-cyan/40 bg-neon-cyan/5">
          <Atom
            size={20}
            className="text-neon-cyan animate-spin-slow"
            style={{ animationDuration: "20s" }}
          />
          <div className="absolute inset-0 rounded-lg shadow-glow opacity-50" />
        </div>
        <div>
          <div className="font-display text-base font-bold tracking-[0.2em] text-white">
            PARTICULA
          </div>
          <div className="font-mono text-[9px] uppercase tracking-widest text-white/40">
            粒子音乐播放器 · v1.0
          </div>
        </div>
      </div>

      {/* 模式标签 */}
      <div
        className={cn(
          "rounded-full border px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest",
          mode === "audio"
            ? "border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan"
            : "border-neon-magenta/40 bg-neon-magenta/10 text-neon-magenta"
        )}
      >
        {mode === "audio" ? "AUDIO MODE" : "VIDEO MODE"}
      </div>

      {/* 操作 */}
      <div className="flex items-center gap-2">
        <button
          onClick={togglePanel}
          className="rounded-md border border-white/10 bg-white/5 p-2 text-white/60 transition-all hover:border-neon-cyan/50 hover:text-neon-cyan"
          title={panelOpen ? "隐藏面板" : "显示面板"}
        >
          {panelOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
        </button>
        <button
          onClick={toggleFullscreen}
          className="rounded-md border border-white/10 bg-white/5 p-2 text-white/60 transition-all hover:border-neon-cyan/50 hover:text-neon-cyan"
          title="全屏"
        >
          {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
      </div>
    </div>
  );
}
