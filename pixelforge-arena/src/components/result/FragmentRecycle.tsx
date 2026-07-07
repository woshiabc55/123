import { useEffect, useRef, useState } from "react";
import type { FragmentBag, Material } from "@/types/game";
import { MATERIALS } from "@/data/materials";

interface Props {
  recovered: FragmentBag;
}

const ORDER: { key: keyof FragmentBag; m: Material }[] = [
  { key: "iron", m: "iron" },
  { key: "steel", m: "steel" },
  { key: "mithril", m: "mithril" },
];

interface FlyPixel {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
  progress: number;
}

let _fid = 1;

/**
 * 碎片回收动画：像素从屏幕四周飞入右侧库存槽，数字滚动增长
 */
export default function FragmentRecycle({ recovered }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [counts, setCounts] = useState<FragmentBag>({ iron: 0, steel: 0, mithril: 0 });
  const fliesRef = useRef<FlyPixel[]>([]);
  const totalToRecover = recovered.iron + recovered.steel + recovered.mithril;

  useEffect(() => {
    // 重置
    setCounts({ iron: 0, steel: 0, mithril: 0 });
    fliesRef.current = [];
    if (totalToRecover === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);

    const onResize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", onResize);

    // 生成飞入粒子：按数量分配
    const list: FlyPixel[] = [];
    ORDER.forEach(({ key, m }) => {
      const n = recovered[key];
      if (n <= 0) return;
      const cfg = MATERIALS[m];
      // 每个碎片用 4 个像素表现
      for (let i = 0; i < Math.min(n * 4, 24); i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.max(w, h) * 0.7;
        list.push({
          id: _fid++,
          x: w / 2 + Math.cos(angle) * dist,
          y: h / 2 + Math.sin(angle) * dist,
          tx: w / 2,
          ty: h / 2,
          color: cfg.fragmentColor,
          size: Math.random() < 0.7 ? 2 : 3,
          progress: -Math.random() * 0.3,
        });
      }
    });
    fliesRef.current = list;

    let raf = 0;
    let frame = 0;
    const tickPer = Math.max(8, Math.floor(60 / Math.max(1, totalToRecover)));

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      // 中心发光
      const grad = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      grad.addColorStop(0, "rgba(255,213,74,0.25)");
      grad.addColorStop(1, "rgba(255,213,74,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (let i = fliesRef.current.length - 1; i >= 0; i--) {
        const p = fliesRef.current[i];
        p.progress += 0.025;
        if (p.progress >= 1) {
          fliesRef.current.splice(i, 1);
          continue;
        }
        const t = p.progress;
        const ease = 1 - Math.pow(1 - t, 3);
        const x = p.x + (p.tx - p.x) * ease;
        const y = p.y + (p.ty - p.y) * ease;
        ctx.globalAlpha = Math.min(1, t * 2);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.floor(x), Math.floor(y), p.size, p.size);
        // 拖尾
        ctx.globalAlpha = 0.3 * (1 - t);
        ctx.fillRect(Math.floor(x - (p.tx - p.x) * 0.1), Math.floor(y - (p.ty - p.y) * 0.1), 1, 1);
      }
      ctx.globalAlpha = 1;

      // 数字滚动
      if (frame % tickPer === 0) {
        setCounts((prev) => {
          const next = { ...prev };
          let remaining = 0;
          ORDER.forEach(({ key }) => {
            const want = recovered[key];
            if (next[key] < want) {
              next[key] = Math.min(want, next[key] + 1);
            }
            remaining += want - next[key];
          });
          if (remaining === 0 && fliesRef.current.length === 0) {
            cancelAnimationFrame(raf);
          }
          return next;
        });
      }

      frame += 1;
      if (fliesRef.current.length > 0) {
        raf = requestAnimationFrame(render);
      } else if (frame < 120) {
        // 让数字滚完
        raf = requestAnimationFrame(render);
      }
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [recovered, totalToRecover]);

  return (
    <div className="pixel-panel p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="pixel-label">像素碎片回收</span>
        <span className="font-pixel text-[10px] text-pixelgreen animate-blink">
          +{totalToRecover}
        </span>
      </div>
      <canvas
        ref={canvasRef}
        className="w-full"
        style={{ height: 120, imageRendering: "pixelated" }}
      />
      <div className="mt-3 grid grid-cols-3 gap-2">
        {ORDER.map(({ key, m }) => {
          const cfg = MATERIALS[m];
          return (
            <div
              key={key}
              className="pixel-panel p-2 flex flex-col items-center"
              style={{ boxShadow: `inset 0 0 0 2px ${cfg.color}33` }}
            >
              <span className="font-pixel text-[8px] text-steel-glow">
                {cfg.cn}
              </span>
              <span className="font-pixel text-sm text-pixelgreen">
                +{counts[key]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
