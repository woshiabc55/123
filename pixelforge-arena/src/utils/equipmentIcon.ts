import type { Equipment } from "@/types/game";
import { designToDataURL } from "@/utils/pixel";

// 装备图标缓存：避免每次 HUD 重渲染都重新生成 dataURL
const iconCache = new Map<string, string>();

export function getEquipmentIcon(eq: Equipment | null, scale = 4): string {
  if (!eq) return "";
  const key = `${eq.id}:${eq.design.grid
    .map((r) => r.join(""))
    .join("|")}:${scale}`;
  const cached = iconCache.get(key);
  if (cached !== undefined) return cached;
  const url = designToDataURL(eq.design, scale);
  iconCache.set(key, url);
  return url;
}

import { useMemo } from "react";

/** React hook 形式，用于在组件中按需重新计算 */
export function useMemoizedIcon(eq: Equipment | null, scale = 4): string {
  return useMemo(() => getEquipmentIcon(eq, scale), [eq, scale]);
}
