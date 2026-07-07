import { useEffect, useRef } from "react";

interface DropPixel {
  x: number;
  y: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
}

const COLORS = ["#ff7a18", "#3ad6c2", "#8b5e3c", "#6b7280", "#ffd54a", "#7cff6b"];

/**
 * 主菜单背景：持续飘落的像素方块 + 偶发迸溅
 */
export default function PixelRain() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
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

    const drops: DropPixel[] = [];
    const spawn = (count: number) => {
      for (let i = 0; i < count; i++) {
        drops.push({
          x: Math.random() * w,
          y: -10 - Math.random() * 60,
          vy: 0.6 + Math.random() * 1.6,
          size: Math.random() < 0.7 ? 2 : 3,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 0.4 + Math.random() * 0.6,
          rotation: Math.random() * Math.PI,
        });
      }
    };
    spawn(60);

    let raf = 0;
    let frame = 0;
    const render = () => {
      ctx.clearRect(0, 0, w, h);
      // 微妙的背景渐变
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "rgba(255,122,24,0.04)");
      grad.addColorStop(1, "rgba(58,214,194,0.03)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // 持续补充
      if (drops.length < 80 && frame % 4 === 0) spawn(2);
      // 偶发迸溅
      if (frame % 90 === 0) {
        const cx = Math.random() * w;
        const cy = Math.random() * h * 0.6;
        for (let i = 0; i < 8; i++) {
          drops.push({
            x: cx,
            y: cy,
            vy: -2 - Math.random() * 2,
            size: 2,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            alpha: 1,
            rotation: 0,
          });
        }
      }

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.y += d.vy;
        d.vy += 0.02;
        d.alpha -= 0.003;
        if (d.y > h + 6 || d.alpha <= 0) {
          drops.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = d.color;
        ctx.fillRect(Math.floor(d.x), Math.floor(d.y), d.size, d.size);
        // 高光
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.fillRect(Math.floor(d.x), Math.floor(d.y), 1, 1);
      }
      ctx.globalAlpha = 1;
      frame += 1;
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      aria-hidden
    />
  );
}
