import { useEffect, useRef } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Disc3,
} from "lucide-react";
import { usePlayerStore } from "@/store/usePlayerStore";
import { audioEngine } from "@/audio/AudioEngine";
import { cn } from "@/lib/utils";
import FileDropZone from "./FileDropZone";
import SpectrumBars from "./SpectrumBars";

interface PlayerPanelProps {
  audioRef: React.RefObject<HTMLAudioElement>;
}

export default function PlayerPanel({ audioRef }: PlayerPanelProps) {
  const audioUrl = usePlayerStore((s) => s.audioUrl);
  const audioName = usePlayerStore((s) => s.audioName);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const setIsPlaying = usePlayerStore((s) => s.setIsPlaying);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const setCurrentTime = usePlayerStore((s) => s.setCurrentTime);
  const setDuration = usePlayerStore((s) => s.setDuration);
  const volume = usePlayerStore((s) => s.volume);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const mode = usePlayerStore((s) => s.mode);
  const setMode = usePlayerStore((s) => s.setMode);

  // 音量同步到 AudioEngine + audio 元素
  useEffect(() => {
    audioEngine.setVolume(volume);
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, audioRef]);

  const togglePlay = () => {
    if (!audioUrl || !audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      // 确保 AudioContext 已初始化（用户交互内）
      audioEngine.ensureContext();
      try {
        audioEngine.attach(audioRef.current);
      } catch {
        /* 已 attach */
      }
      audioRef.current.play().catch((e) => console.warn(e));
    }
    setIsPlaying(!isPlaying);
  };

  const seek = (ratio: number) => {
    if (!audioRef.current || !duration) return;
    const t = ratio * duration;
    audioRef.current.currentTime = t;
    setCurrentTime(t);
  };

  const skip = (delta: number) => {
    if (!audioRef.current) return;
    const t = Math.max(0, Math.min(duration, currentTime + delta));
    audioRef.current.currentTime = t;
    setCurrentTime(t);
  };

  const progress = duration > 0 ? currentTime / duration : 0;

  return (
    <div className="glass-panel pointer-events-auto w-[320px] rounded-2xl p-4">
      {/* 模式切换 */}
      <div className="mb-4 flex gap-1 rounded-lg bg-black/40 p-1">
        <button
          onClick={() => setMode("audio")}
          className={cn(
            "flex-1 rounded-md px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-all",
            mode === "audio"
              ? "bg-neon-cyan/20 text-neon-cyan neon-border-cyan"
              : "text-white/40 hover:text-white/70"
          )}
        >
          音频粒子
        </button>
        <button
          onClick={() => setMode("video")}
          className={cn(
            "flex-1 rounded-md px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-all",
            mode === "video"
              ? "bg-neon-magenta/20 text-neon-magenta neon-border-magenta"
              : "text-white/40 hover:text-white/70"
          )}
        >
          视频粒子
        </button>
      </div>

      {/* 专辑封面占位 */}
      <div className="relative mb-4 aspect-square overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-abyss to-void">
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center",
            isPlaying && "animate-spin-slow"
          )}
          style={{ animationDuration: "12s" }}
        >
          <Disc3
            size={80}
            className="text-neon-cyan/40"
            style={{ filter: "drop-shadow(0 0 12px rgba(0,240,255,0.5))" }}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent" />
        <div className="absolute bottom-2 left-3 right-3">
          <div className="font-mono text-[9px] uppercase tracking-widest text-neon-cyan">
            NOW PLAYING
          </div>
          <div className="truncate text-sm font-medium text-white/90">
            {audioName || "未加载音频"}
          </div>
        </div>
      </div>

      {/* 频谱条 */}
      <SpectrumBars />

      {/* 进度条 */}
      <div className="mt-4">
        <div
          className="group relative h-1.5 cursor-pointer rounded-full bg-white/10"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            seek((e.clientX - rect.left) / rect.width);
          }}
        >
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta"
            style={{
              width: `${progress * 100}%`,
              boxShadow: "0 0 8px rgba(0,240,255,0.6)",
            }}
          />
          <div
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 transition-opacity group-hover:opacity-100"
            style={{ left: `${progress * 100}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between font-mono text-[10px] text-white/50">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* 控制按钮 */}
      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          onClick={() => skip(-10)}
          className="rounded-full p-2 text-white/60 transition-all hover:bg-white/10 hover:text-white"
        >
          <SkipBack size={18} />
        </button>
        <button
          onClick={togglePlay}
          disabled={!audioUrl}
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-full transition-all",
            "bg-gradient-to-br from-neon-cyan to-neon-magenta text-void",
            "hover:scale-105 hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-30"
          )}
        >
          {isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" className="ml-0.5" />}
        </button>
        <button
          onClick={() => skip(10)}
          className="rounded-full p-2 text-white/60 transition-all hover:bg-white/10 hover:text-white"
        >
          <SkipForward size={18} />
        </button>
      </div>

      {/* 音量 */}
      <div className="mt-4 flex items-center gap-2">
        <button
          onClick={() => setVolume(volume > 0 ? 0 : 0.8)}
          className="text-white/50 hover:text-neon-cyan"
        >
          {volume > 0 ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="neon-range flex-1"
        />
        <span className="w-8 text-right font-mono text-[10px] text-white/40">
          {Math.round(volume * 100)}
        </span>
      </div>

      {/* 文件加载 */}
      <div className="mt-4 space-y-2">
        <FileDropZone type="audio" />
        {mode === "video" && <FileDropZone type="video" />}
      </div>
    </div>
  );
}

function formatTime(s: number): string {
  if (!isFinite(s) || s < 0) return "00:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
