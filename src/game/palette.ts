import type { CinematicPalette } from "@/game/types";

export interface RGB {
  r: number;
  g: number;
  b: number;
}

// 调色板映射
export const PALETTE: Record<CinematicPalette, { hex: string; rgb: RGB; glow: string }> = {
  cyan: { hex: "#00d4ff", rgb: { r: 0, g: 212, b: 255 }, glow: "#2e7fff" },
  magenta: { hex: "#ff2e63", rgb: { r: 255, g: 46, b: 99 }, glow: "#8b5cf6" },
  gold: { hex: "#ffd166", rgb: { r: 255, g: 209, b: 102 }, glow: "#ff9d00" },
  violet: { hex: "#8b5cf6", rgb: { r: 139, g: 92, b: 246 }, glow: "#ff2e63" },
  jade: { hex: "#22d3a6", rgb: { r: 34, g: 211, b: 166 }, glow: "#00d4ff" },
};

export const hexToRgb = (hex: string): RGB => {
  const m = hex.replace("#", "").match(/.{2}/g);
  if (!m) return { r: 255, g: 255, b: 255 };
  return { r: parseInt(m[0], 16), g: parseInt(m[1], 16), b: parseInt(m[2], 16) };
};

export const rgba = (hex: string, alpha: number): string => {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// 干员职业颜色
export const CLASS_COLORS: Record<string, string> = {
  guard: "#ff2e63",
  sniper: "#22d3a6",
  caster: "#8b5cf6",
  medic: "#22d3a6",
  defender: "#ffd166",
  support: "#00d4ff",
};

export const CLASS_LABELS: Record<string, string> = {
  guard: "近卫",
  sniper: "狙击",
  caster: "术师",
  medic: "医疗",
  defender: "重装",
  support: "辅助",
};
