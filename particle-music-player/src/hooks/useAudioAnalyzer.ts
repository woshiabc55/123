import { useEffect, useRef } from "react";
import { audioEngine } from "@/audio/AudioEngine";
import { usePlayerStore } from "@/store/usePlayerStore";

interface UseAudioAnalyzerArgs {
  audioRef: React.RefObject<HTMLAudioElement>;
}

/**
 * 将 audio 元素接入 Web Audio 图，并以 rAF 持续将 FFT 频谱写入 store。
 * 首次播放时才初始化 AudioContext（满足浏览器自动播放策略）。
 */
export function useAudioAnalyzer({ audioRef }: UseAudioAnalyzerArgs) {
  const rafRef = useRef<number | null>(null);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const setSpectrum = usePlayerStore((s) => s.setSpectrum);

  // 当音频开始播放时初始化音频图
  useEffect(() => {
    if (!isPlaying || !audioRef.current) return;
    try {
      audioEngine.attach(audioRef.current);
    } catch (e) {
      // 重复 attach 会抛错，忽略
      console.debug("audio attach", e);
    }
  }, [isPlaying, audioRef]);

  // 持续采样频谱
  useEffect(() => {
    const loop = () => {
      const data = audioEngine.getFrequencyData();
      if (data) {
        // 复制一份避免引用共享（store 中持有最新一份）
        const copy = new Uint8Array(data);
        setSpectrum(copy);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [setSpectrum]);
}
