import { useEffect, useRef } from "react";

/**
 * requestAnimationFrame 封装，稳定 60 FPS（受显示器刷新率限制）。
 * 回调接收 dt（毫秒，已 clamp）和 frameCount。
 */
export function useGameLoop(
  callback: (dt: number, frame: number) => void,
  active: boolean
) {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  const frameRef = useRef(0);
  const lastRef = useRef(0);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let mounted = true;
    lastRef.current = performance.now();

    const loop = (now: number) => {
      if (!mounted) return;
      const dt = Math.min(48, now - lastRef.current); // clamp 到 48ms 避免大跳变
      lastRef.current = now;
      frameRef.current += 1;
      cbRef.current(dt, frameRef.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      mounted = false;
      cancelAnimationFrame(raf);
    };
  }, [active]);
}
