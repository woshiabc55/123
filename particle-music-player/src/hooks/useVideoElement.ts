import { useEffect, useRef, useState } from "react";
import { usePlayerStore } from "@/store/usePlayerStore";

/**
 * 管理隐藏的视频元素：
 * - 创建一个不挂载到 DOM 的 video 元素
 * - 当 videoUrl 改变时设置 src 并加载
 * - 暴露 ref 给 ParticleCloud 用于像素采样
 * - 提供视频元素的播放控制（与音频同步）
 */
export function useVideoElement() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [ready, setReady] = useState(false);
  const videoUrl = usePlayerStore((s) => s.videoUrl);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const volume = usePlayerStore((s) => s.volume);
  const mode = usePlayerStore((s) => s.mode);

  // 初始化 video 元素
  useEffect(() => {
    if (!videoRef.current) {
      const v = document.createElement("video");
      v.crossOrigin = "anonymous";
      v.muted = true; // 静音：视频模式下由音频文件提供声音，视频仅作画面源
      v.playsInline = true;
      v.loop = true;
      videoRef.current = v;
      setReady(true);
    }
    return () => {
      // 不在卸载时销毁，保持单例；组件树重建时复用
    };
  }, []);

  // 切换视频源
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (videoUrl) {
      v.src = videoUrl;
      v.load();
    } else {
      v.removeAttribute("src");
      v.load();
    }
  }, [videoUrl]);

  // 播放/暂停
  useEffect(() => {
    const v = videoRef.current;
    if (!v || mode !== "video") return;
    if (isPlaying) {
      v.play().catch(() => {
        /* 自动播放策略可能阻止 */
      });
    } else {
      v.pause();
    }
  }, [isPlaying, mode]);

  // 音量（虽然视频静音，保留接口）
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = mode === "audio" ? 0 : volume;
    }
  }, [volume, mode]);

  return { videoRef, ready };
}
