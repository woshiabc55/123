import {
  Sparkles,
  Orbit,
  Waves,
  Donut,
  Box,
  Globe,
  Sliders,
} from "lucide-react";
import { usePlayerStore, type ParticleShape, type ColorScheme } from "@/store/usePlayerStore";
import { PALETTES } from "@/utils/colors";
import { cn } from "@/lib/utils";

const SHAPES: { id: ParticleShape; label: string; Icon: typeof Globe }[] = [
  { id: "galaxy", label: "银河", Icon: Orbit },
  { id: "sphere", label: "球体", Icon: Globe },
  { id: "torus", label: "环面", Icon: Donut },
  { id: "cube", label: "立方", Icon: Box },
  { id: "wave", label: "波形", Icon: Waves },
];

const SCHEMES: ColorScheme[] = ["neon", "sunset", "aurora", "ember", "mono"];

export default function ControlPanel() {
  const particleCount = usePlayerStore((s) => s.particleCount);
  const setParticleCount = usePlayerStore((s) => s.setParticleCount);
  const shape = usePlayerStore((s) => s.shape);
  const setShape = usePlayerStore((s) => s.setShape);
  const colorScheme = usePlayerStore((s) => s.colorScheme);
  const setColorScheme = usePlayerStore((s) => s.setColorScheme);
  const shadowIntensity = usePlayerStore((s) => s.shadowIntensity);
  const setShadowIntensity = usePlayerStore((s) => s.setShadowIntensity);
  const bloomIntensity = usePlayerStore((s) => s.bloomIntensity);
  const setBloomIntensity = usePlayerStore((s) => s.setBloomIntensity);
  const rotationSpeed = usePlayerStore((s) => s.rotationSpeed);
  const setRotationSpeed = usePlayerStore((s) => s.setRotationSpeed);
  const parallaxStrength = usePlayerStore((s) => s.parallaxStrength);
  const setParallaxStrength = usePlayerStore((s) => s.setParallaxStrength);

  return (
    <div className="glass-panel pointer-events-auto w-[280px] rounded-2xl p-4">
      <div className="mb-4 flex items-center gap-2">
        <Sliders size={14} className="text-neon-cyan" />
        <span className="font-display text-xs tracking-widest text-white/80">
          CONTROL
        </span>
      </div>

      {/* 形态 */}
      <Section title="粒子形态">
        <div className="grid grid-cols-5 gap-1">
          {SHAPES.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setShape(id)}
              title={label}
              className={cn(
                "flex flex-col items-center gap-1 rounded-md border py-2 transition-all",
                shape === id
                  ? "border-neon-cyan/60 bg-neon-cyan/10 text-neon-cyan neon-border-cyan"
                  : "border-white/10 bg-white/5 text-white/40 hover:text-white/80"
              )}
            >
              <Icon size={14} />
              <span className="text-[8px] font-mono uppercase">{label}</span>
            </button>
          ))}
        </div>
      </Section>

      {/* 配色 */}
      <Section title="配色方案">
        <div className="flex gap-1.5">
          {SCHEMES.map((s) => {
            const p = PALETTES[s];
            return (
              <button
                key={s}
                onClick={() => setColorScheme(s)}
                className={cn(
                  "group relative h-8 flex-1 overflow-hidden rounded-md border transition-all",
                  colorScheme === s
                    ? "border-white/60 ring-1 ring-white/40"
                    : "border-white/10 hover:border-white/40"
                )}
                title={p.name}
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(135deg, rgb(${p.low[0] * 255},${p.low[1] * 255},${p.low[2] * 255}) 0%, rgb(${p.mid[0] * 255},${p.mid[1] * 255},${p.mid[2] * 255}) 50%, rgb(${p.high[0] * 255},${p.high[1] * 255},${p.high[2] * 255}) 100%)`,
                  }}
                />
                <span className="absolute bottom-0 left-0 right-0 bg-black/40 text-center font-mono text-[8px] uppercase text-white">
                  {p.name}
                </span>
              </button>
            );
          })}
        </div>
      </Section>

      {/* 粒子数量 */}
      <Section title={`粒子数量 · ${particleCount.toLocaleString()}`}>
        <input
          type="range"
          min={5000}
          max={50000}
          step={1000}
          value={particleCount}
          onChange={(e) => setParticleCount(parseInt(e.target.value))}
          className="neon-range"
        />
        <div className="mt-1 flex justify-between font-mono text-[9px] text-white/30">
          <span>5K</span>
          <span>50K</span>
        </div>
      </Section>

      {/* 阴影强度 */}
      <Section title={`立体阴影 · ${Math.round(shadowIntensity * 100)}%`}>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={shadowIntensity}
          onChange={(e) => setShadowIntensity(parseFloat(e.target.value))}
          className="neon-range"
        />
      </Section>

      {/* Bloom 发光 */}
      <Section title={`辉光强度 · ${bloomIntensity.toFixed(2)}`}>
        <input
          type="range"
          min={0}
          max={3}
          step={0.05}
          value={bloomIntensity}
          onChange={(e) => setBloomIntensity(parseFloat(e.target.value))}
          className="neon-range"
        />
      </Section>

      {/* 旋转速度 */}
      <Section title={`旋转速度 · ${rotationSpeed.toFixed(2)}`}>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={rotationSpeed}
          onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
          className="neon-range"
        />
      </Section>

      {/* 视差跟随 */}
      <Section title={`屏幕跟随 · ${Math.round(parallaxStrength * 100)}%`}>
        <input
          type="range"
          min={0}
          max={1.5}
          step={0.01}
          value={parallaxStrength}
          onChange={(e) => setParallaxStrength(parseFloat(e.target.value))}
          className="neon-range"
        />
      </Section>

      <div className="mt-4 flex items-center gap-1.5 rounded-md bg-neon-cyan/5 px-2 py-1.5 text-neon-cyan">
        <Sparkles size={11} />
        <span className="font-mono text-[9px] uppercase tracking-wider">
          拖拽旋转 · 滚轮缩放 · 鼠标视差
        </span>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3.5">
      <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-white/40">
        {title}
      </div>
      {children}
    </div>
  );
}
