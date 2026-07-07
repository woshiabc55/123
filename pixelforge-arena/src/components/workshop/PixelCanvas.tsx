import { useEffect, useRef, useState } from "react";
import type { PixelDesign, PixelGrid } from "@/types/game";
import { PALETTE } from "@/data/materials";
import { cloneGrid } from "@/utils/pixel";
import { Eraser, Download, RotateCcw, FlipHorizontal } from "lucide-react";

interface Props {
  design: PixelDesign;
  onChange: (next: PixelDesign) => void;
  borderColor: string;
}

const CELL_PX = 32; // 单格像素
const GRID = 8;

export default function PixelCanvas({ design, onChange, borderColor }: Props) {
  const [color, setColor] = useState<string>(PALETTE[10]); // 默认橙色
  const [erase, setErase] = useState(false);
  const [mirror, setMirror] = useState(false);
  const dragRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 同步绘制
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const size = GRID * CELL_PX;
    ctx.clearRect(0, 0, size, size);
    // 棋盘底纹
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#16161f" : "#1c1c28";
        ctx.fillRect(x * CELL_PX, y * CELL_PX, CELL_PX, CELL_PX);
      }
    }
    // 像素
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const c = design.grid[y]?.[x] ?? "";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x * CELL_PX, y * CELL_PX, CELL_PX, CELL_PX);
        // 高光
        ctx.fillStyle = "rgba(255,255,255,0.18)";
        ctx.fillRect(x * CELL_PX, y * CELL_PX, CELL_PX, 4);
      }
    }
    // 网格线
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_PX, 0);
      ctx.lineTo(i * CELL_PX, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_PX);
      ctx.lineTo(size, i * CELL_PX);
      ctx.stroke();
    }
  }, [design]);

  const paint = (gx: number, gy: number) => {
    if (gx < 0 || gx >= GRID || gy < 0 || gy >= GRID) return;
    const next: PixelGrid = cloneGrid(design.grid);
    const c = erase ? "" : color;
    next[gy][gx] = c;
    if (mirror) {
      next[gy][GRID - 1 - gx] = c;
    }
    onChange({ ...design, grid: next });
  };

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / CELL_PX);
    const y = Math.floor((e.clientY - rect.top) / CELL_PX);
    if (e.buttons === 1 || e.type === "pointerdown") {
      paint(x, y);
    }
  };

  const clearAll = () => {
    onChange({
      ...design,
      grid: Array.from({ length: GRID }, () =>
        Array.from({ length: GRID }, () => "")
      ),
    });
  };

  const fillRandom = () => {
    const next: PixelGrid = cloneGrid(design.grid);
    const accent = PALETTE.filter(Boolean);
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        if (Math.random() < 0.5) {
          next[y][x] = accent[Math.floor(Math.random() * accent.length)];
        }
      }
    }
    onChange({ ...design, grid: next });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="pixel-label">8×8 像素设计</span>
        <div className="flex gap-1">
          <IconBtn
            active={mirror}
            onClick={() => setMirror((v) => !v)}
            title="左右对称"
          >
            <FlipHorizontal className="h-3 w-3" strokeWidth={3} />
          </IconBtn>
          <IconBtn active={erase} onClick={() => setErase((v) => !v)} title="橡皮擦">
            <Eraser className="h-3 w-3" strokeWidth={3} />
          </IconBtn>
          <IconBtn onClick={fillRandom} title="随机填充">
            <Download className="h-3 w-3" strokeWidth={3} />
          </IconBtn>
          <IconBtn onClick={clearAll} title="清空">
            <RotateCcw className="h-3 w-3" strokeWidth={3} />
          </IconBtn>
        </div>
      </div>

      <div
        className="pixel-panel p-2 inline-block w-fit"
        style={{ boxShadow: `0 0 0 2px ${borderColor}, 4px 4px 0 0 rgba(0,0,0,0.6)` }}
      >
        <canvas
          ref={canvasRef}
          width={GRID * CELL_PX}
          height={GRID * CELL_PX}
          onPointerDown={(e) => {
            dragRef.current = true;
            (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
            handlePointer(e);
          }}
          onPointerMove={(e) => {
            if (dragRef.current) handlePointer(e);
          }}
          onPointerUp={(e) => {
            dragRef.current = false;
            (e.target as HTMLCanvasElement).releasePointerCapture?.(e.pointerId);
          }}
          onPointerLeave={() => {
            dragRef.current = false;
          }}
          className="cursor-crosshair touch-none"
          style={{ imageRendering: "pixelated" }}
        />
      </div>

      {/* 调色板 */}
      <div>
        <span className="pixel-label">调色板</span>
        <div className="mt-2 grid grid-cols-8 gap-1">
          {PALETTE.map((c, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setColor(c || "");
                setErase(false);
              }}
              className={`h-7 w-7 border-2 ${
                color === c && !erase
                  ? "border-ink-edge scale-110 shadow-pixel-sm"
                  : "border-transparent"
              }`}
              style={{
                background: c
                  ? c
                  : "repeating-conic-gradient(#2a2a3a 0% 25%, #16161f 0% 50%) 50% / 8px 8px",
              }}
              title={c || "透明"}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  active,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  title: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`flex h-7 w-7 items-center justify-center border-2 transition-colors ${
        active
          ? "bg-forge text-ink-deep border-forge-deep"
          : "bg-ink-soft text-steel-glow border-ink-edge hover:border-forge"
      }`}
    >
      {children}
    </button>
  );
}
