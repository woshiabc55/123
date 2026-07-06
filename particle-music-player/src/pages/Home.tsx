import { useEffect, useRef } from "react";
import { usePlayerStore } from "@/store/usePlayerStore";
import { useMouseParallax } from "@/hooks/useMouseParallax";
import { useAudioAnalyzer } from "@/hooks/useAudioAnalyzer";
import { useVideoElement } from "@/hooks/useVideoElement";
import Scene from "@/three/Scene";
import SceneErrorBoundary from "@/components/SceneErrorBoundary";
import TopBar from "@/components/TopBar";
import PlayerPanel from "@/components/PlayerPanel";
import ControlPanel from "@/components/ControlPanel";

export default function Home() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioUrl = usePlayerStore((s) => s.audioUrl);
  const setCurrentTime = usePlayerStore((s) => s.setCurrentTime);
  const setDuration = usePlayerStore((s) => s.setDuration);
  const setIsPlaying = usePlayerStore((s) => s.setIsPlaying);
  const panelOpen = usePlayerStore((s) => s.panelOpen);
  const mode = usePlayerStore((s) => s.mode);

  useMouseParallax();
  useAudioAnalyzer({ audioRef });
  const { videoRef } = useVideoElement();

  // 音频元素事件绑定
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onMeta = () => setDuration(audio.duration || 0);
    const onTime = () => setCurrentTime(audio.currentTime);
    const onEnd = () => setIsPlaying(false);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnd);
    return () => {
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnd);
    };
  }, [setDuration, setCurrentTime, setIsPlaying]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-void">
      {/* 3D 场景 */}
      <div className="absolute inset-0">
        <SceneErrorBoundary>
          <Scene videoEl={videoRef.current} />
        </SceneErrorBoundary>
      </div>

      {/* 网格背景叠加 */}
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-30" />

      {/* 扫描线 */}
      <div className="scanline" />

      {/* 噪点 */}
      <div className="noise-overlay" />

      {/* 顶部栏 */}
      <div className="absolute left-0 right-0 top-0 z-30">
        <TopBar />
      </div>

      {/* 左侧播放器面板 */}
      {panelOpen && (
        <div className="absolute left-6 top-1/2 z-20 -translate-y-1/2">
          <PlayerPanel audioRef={audioRef} />
        </div>
      )}

      {/* 右侧控制台 */}
      {panelOpen && (
        <div className="absolute right-6 top-1/2 z-20 -translate-y-1/2">
          <ControlPanel />
        </div>
      )}

      {/* 底部信息 */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 -translate-x-1/2">
        <div className="glass-panel rounded-full px-5 py-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
            {mode === "video"
              ? "视频帧实时采样为 3D 粒子云 · 亮度驱动 Z 轴浮雕"
              : "音频 FFT 频谱实时驱动粒子位移与色彩"}
          </span>
        </div>
      </div>

      {/* 隐藏音频元素 */}
      <audio
        ref={audioRef}
        src={audioUrl || undefined}
        crossOrigin="anonymous"
        className="hidden"
      />
    </div>
  );
}
