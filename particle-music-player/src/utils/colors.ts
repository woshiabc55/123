import type { ColorScheme } from "@/store/usePlayerStore";

export interface Palette {
  name: string;
  // 三段渐变色：低频 / 中频 / 高频
  low: [number, number, number];
  mid: [number, number, number];
  high: [number, number, number];
  // 环境光
  ambient: [number, number, number];
  // 主光颜色
  keyLight: [number, number, number];
  // 点光源 A / B
  pointA: [number, number, number];
  pointB: [number, number, number];
}

// 全部使用 sRGB 0..1 线性值（THREE Color 默认按 sRGB 转 linear，这里给 0..1 数值）
export const PALETTES: Record<ColorScheme, Palette> = {
  neon: {
    name: "NEON",
    low: [1.0, 0.18, 0.58],
    mid: [0.0, 0.94, 1.0],
    high: [1.0, 0.71, 0.15],
    ambient: [0.06, 0.08, 0.14],
    keyLight: [1.0, 0.92, 0.82],
    pointA: [0.0, 0.94, 1.0],
    pointB: [1.0, 0.18, 0.58],
  },
  sunset: {
    name: "SUNSET",
    low: [0.85, 0.12, 0.25],
    mid: [1.0, 0.45, 0.2],
    high: [1.0, 0.82, 0.4],
    ambient: [0.12, 0.06, 0.08],
    keyLight: [1.0, 0.78, 0.55],
    pointA: [1.0, 0.4, 0.2],
    pointB: [0.6, 0.15, 0.5],
  },
  aurora: {
    name: "AURORA",
    low: [0.2, 0.95, 0.6],
    mid: [0.3, 0.5, 1.0],
    high: [0.7, 0.3, 1.0],
    ambient: [0.04, 0.08, 0.1],
    keyLight: [0.7, 0.95, 1.0],
    pointA: [0.2, 0.95, 0.6],
    pointB: [0.7, 0.3, 1.0],
  },
  ember: {
    name: "EMBER",
    low: [0.6, 0.05, 0.02],
    mid: [1.0, 0.3, 0.05],
    high: [1.0, 0.85, 0.3],
    ambient: [0.1, 0.04, 0.02],
    keyLight: [1.0, 0.7, 0.4],
    pointA: [1.0, 0.3, 0.05],
    pointB: [0.9, 0.15, 0.4],
  },
  mono: {
    name: "MONO",
    low: [0.4, 0.4, 0.45],
    mid: [0.75, 0.75, 0.8],
    high: [1.0, 1.0, 1.0],
    ambient: [0.08, 0.08, 0.1],
    keyLight: [1.0, 1.0, 1.0],
    pointA: [0.6, 0.7, 1.0],
    pointB: [1.0, 0.7, 0.6],
  },
};

// 将 0..1 三元组转为 THREE Color 友好的 hex 数字
export function rgbToHex(rgb: [number, number, number]): number {
  const r = Math.round(rgb[0] * 255);
  const g = Math.round(rgb[1] * 255);
  const b = Math.round(rgb[2] * 255);
  return (r << 16) | (g << 8) | b;
}
