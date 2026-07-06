import { useEffect, useRef } from "react";
import { usePlayerStore } from "@/store/usePlayerStore";

/**
 * 频谱条可视化：32 段条形图，从 store.spectrum 读取
 */
export default function SpectrumBars() {
  const containerRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<HTMLDivElement[]>([]);
  const spectrum = usePlayerStore((s) => s.spectrum);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const spec = usePlayerStore.getState().spectrum;
      if (spec && spec.length > 0 && containerRef.current) {
        const bars = barRefs.current.filter(Boolean);
        const seg = Math.floor(spec.length / bars.length);
        for (let i = 0; i < bars.length; i++) {
          let max = 0;
          for (let j = 0; j < seg; j++) {
            const v = spec[i * seg + j] || 0;
            if (v > max) max = v;
          }
          const h = (max / 255) * 100;
          bars[i].style.height = `${Math.max(2, h)}%`;
          bars[i].style.opacity = `${0.4 + (max / 255) * 0.6}`;
        }
      } else {
        // 无频谱时的伪动效
        const bars = barRefs.current.filter(Boolean);
        const t = performance.now() / 1000;
        for (let i = 0; i < bars.length; i++) {
          const h = (Math.sin(t * 2 + i * 0.3) * 0.5 + 0.5) * 20 + 4;
          bars[i].style.height = `${h}%`;
          bars[i].style.opacity = "0.3";
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const barCount = 32;
  return (
    <div
      ref={containerRef}
      className="flex h-12 items-end gap-[2px] overflow-hidden rounded-md bg-black/30 p-1"
    >
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            if (el) barRefs.current[i] = el;
          }}
          className="flex-1 rounded-sm transition-[height] duration-75"
          style={{
            height: "4%",
            background:
              "linear-gradient(to top, #00F0FF 0%, #FF2E93 60%, #FFB627 100%)",
            boxShadow: "0 0 4px rgba(0,240,255,0.4)",
          }}
        />
      ))}
    </div>
  );
}
