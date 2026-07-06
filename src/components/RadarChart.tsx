import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

interface RadarStats {
  hp: number;
  atk: number;
  def: number;
  res: number;
  spd: number;
  crit: number;
}

interface RadarChartProps {
  stats: RadarStats;
  color: string;
  size?: number;
}

const AXES = [
  { key: "hp", label: "生命", max: 4000 },
  { key: "atk", label: "攻击", max: 800 },
  { key: "def", label: "防御", max: 600 },
  { key: "res", label: "法抗", max: 100 },
  { key: "spd", label: "速度", max: 120 },
  { key: "crit", label: "暴击", max: 60 },
] as const;

// 六维雷达图：背景网格 + 数据多边形 + 顶点光点 + 轴标签
export default function RadarChart({ stats, color, size = 240 }: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.34;
  const [progress, setProgress] = useState(0);

  // 入场动画：从中心 scale 0 -> 1
  useEffect(() => {
    const t = setTimeout(() => setProgress(1), 60);
    return () => clearTimeout(t);
  }, []);

  const angles = AXES.map((_, i) => (-90 + i * 60) * (Math.PI / 180));
  const normValues = AXES.map((a) => Math.max(0, Math.min(1, stats[a.key] / a.max)));
  const points = normValues.map((v, i) => {
    const r = radius * v;
    return [cx + Math.cos(angles[i]) * r, cy + Math.sin(angles[i]) * r];
  });
  const dataPath = points.map((p) => p.join(",")).join(" ");

  const gridLayers = [0.25, 0.5, 0.75, 1];
  const gridPolygons = gridLayers.map((layer) =>
    angles
      .map((a) => `${cx + Math.cos(a) * radius * layer},${cy + Math.sin(a) * radius * layer}`)
      .join(" ")
  );

  const groupStyle: CSSProperties = {
    transform: `scale(${progress})`,
    transformBox: "view-box",
    transformOrigin: `${cx}px ${cy}px`,
    transition: "transform 1s ease-out",
  };

  return (
    <svg width={size} height={size} className="overflow-visible">
      <defs>
        <filter id="radar-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 背景多边形网格 */}
      {gridPolygons.map((pts, i) => (
        <polygon key={i} points={pts} fill="none" stroke="rgba(0,212,255,0.15)" strokeWidth={1} />
      ))}

      {/* 放射轴 */}
      {angles.map((a, i) => (
        <line
          key={i}
          x1={cx}
          y1={cy}
          x2={cx + Math.cos(a) * radius}
          y2={cy + Math.sin(a) * radius}
          stroke="rgba(0,212,255,0.15)"
          strokeWidth={1}
        />
      ))}

      {/* 数据多边形 + 顶点（入场缩放） */}
      <g style={groupStyle}>
        <polygon
          points={dataPath}
          fill={color}
          fillOpacity={0.2}
          stroke={color}
          strokeWidth={2}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
        {points.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={3.5} fill={color} filter="url(#radar-glow)" />
        ))}
      </g>

      {/* 轴标签：中文 + 数值 */}
      {AXES.map((a, i) => {
        const lx = cx + Math.cos(angles[i]) * (radius + 18);
        const ly = cy + Math.sin(angles[i]) * (radius + 18);
        return (
          <g key={a.key}>
            <text
              x={lx}
              y={ly - 3}
              textAnchor="middle"
              fontSize={11}
              fill="rgba(232,238,249,0.85)"
              fontFamily='"Rajdhani", sans-serif'
            >
              {a.label}
            </text>
            <text
              x={lx}
              y={ly + 10}
              textAnchor="middle"
              fontSize={10}
              fill={color}
              fontFamily='"JetBrains Mono", monospace'
            >
              {stats[a.key]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
