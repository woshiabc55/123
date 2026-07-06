import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// u19：统一图标徽章 —— 一致的尺寸/描边/光晕/背景
type BadgeSize = "sm" | "md" | "lg";
type BadgeShape = "rounded" | "circle" | "clip";

const SIZE_MAP: Record<BadgeSize, { box: string; icon: number; stroke: number }> = {
  sm: { box: "w-7 h-7", icon: 12, stroke: 2 },
  md: { box: "w-9 h-9", icon: 16, stroke: 1.75 },
  lg: { box: "w-12 h-12", icon: 20, stroke: 1.5 },
};

const SHAPE_MAP: Record<BadgeShape, string> = {
  rounded: "rounded-lg",
  circle: "rounded-full",
  clip: "clip-corner-sm",
};

interface IconBadgeProps {
  icon: LucideIcon;
  color: string;
  size?: BadgeSize;
  shape?: BadgeShape;
  active?: boolean;
  glow?: boolean;
  className?: string;
}

export default function IconBadge({
  icon: Icon,
  color,
  size = "md",
  shape = "rounded",
  active = false,
  glow = true,
  className,
}: IconBadgeProps) {
  const s = SIZE_MAP[size];
  return (
    <div
      className={cn(
        "relative flex items-center justify-center transition-all",
        s.box,
        SHAPE_MAP[shape],
        className
      )}
      style={{
        background: active
          ? `linear-gradient(135deg, ${color}30, ${color}10)`
          : `linear-gradient(135deg, ${color}20, ${color}08)`,
        color,
        boxShadow: [
          `inset 0 0 0 1px ${color}40`,
          glow ? `0 0 10px ${color}30` : "",
          active ? `0 0 16px ${color}60` : "",
        ]
          .filter(Boolean)
          .join(", "),
      }}
    >
      <Icon size={s.icon} strokeWidth={s.stroke} />
      {/* u19：角点装饰 */}
      <span
        className="absolute top-0 left-0 w-1 h-1"
        style={{ background: color, opacity: active ? 1 : 0.6 }}
      />
    </div>
  );
}
