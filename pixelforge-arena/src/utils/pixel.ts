import type { PixelDesign, PixelGrid } from "@/types/game";

/** 把 8x8 像素设计绘制到 canvas 上 */
export function drawPixelDesign(
  ctx: CanvasRenderingContext2D,
  design: PixelDesign,
  originX: number,
  originY: number,
  pixelSize: number
): void {
  for (let y = 0; y < design.size; y++) {
    for (let x = 0; x < design.size; x++) {
      const c = design.grid[y]?.[x] ?? "";
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(
        Math.floor(originX + x * pixelSize),
        Math.floor(originY + y * pixelSize),
        Math.ceil(pixelSize),
        Math.ceil(pixelSize)
      );
    }
  }
}

/** 把 8x8 设计渲染为 dataURL，供 React 组件 <img> 使用 */
export function designToDataURL(design: PixelDesign, scale = 8): string {
  const size = design.size * scale;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.imageSmoothingEnabled = false;
  drawPixelDesign(ctx, design, 0, 0, scale);
  return canvas.toDataURL();
}

/** 空白设计检测 */
export function isDesignEmpty(design: PixelDesign): boolean {
  return design.grid.every((row) => row.every((c) => !c));
}

/** 复制设计 */
export function cloneGrid(grid: PixelGrid): PixelGrid {
  return grid.map((row) => [...row]);
}

/** 把设计镜像（用于预览左右对称效果） */
export function mirrorDesign(design: PixelDesign): PixelDesign {
  return {
    ...design,
    grid: design.grid.map((row) => [...row].reverse()),
  };
}

/** 把整数限制在 [min, max] */
export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** 距离平方（避免 sqrt 开销） */
export function distSq(
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

/** 0~1 之间随机 */
export function rand01(): number {
  return Math.random();
}

/** 区间随机 [min, max) */
export function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/** 简易 id 生成器 */
let _idCounter = 1;
export function nextId(prefix = "id"): string {
  _idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${_idCounter.toString(36)}`;
}
