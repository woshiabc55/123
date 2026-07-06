import { useState } from "react";
import { Settings, X, Sparkles, Vibrate, ScanLine, Activity, Palette } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { cn } from "@/lib/utils";
import IconBadge from "@/components/IconBadge";

// v19：设置面板 —— 粒子质量 / 屏幕震动 / 扫描线 / FPS 显示
export default function SettingsPanel() {
  const [open, setOpen] = useState(false);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "w-9 h-9 flex items-center justify-center clip-corner-sm transition-all",
          open
            ? "bg-neon-cyan/25 text-neon-cyan ring-1 ring-neon-cyan"
            : "bg-white/[0.04] text-white/60 hover:bg-neon-cyan/15 hover:text-neon-cyan"
        )}
        title="设置"
        aria-label="打开设置"
        aria-expanded={open}
      >
        <Settings size={16} className={open ? "animate-spin-slow" : ""} />
      </button>

      {open && (
        <div className="absolute top-12 right-0 z-30 w-64 glass-panel clip-corner p-3 fade-in-up">
          <div className="panel-header justify-between mb-3">
            <span className="section-title">SETTINGS</span>
            <button
              onClick={() => setOpen(false)}
              className="text-white/40 hover:text-white/80 transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          {/* 粒子质量 */}
          <SettingRow icon={Sparkles} label="粒子质量">
            <div className="flex gap-0.5 bg-white/[0.04] clip-corner-sm p-0.5">
              {(["auto", "high", "medium", "low"] as const).map((q) => (
                <button
                  key={q}
                  onClick={() => updateSettings({ particleQuality: q })}
                  className={cn(
                    "px-1.5 py-0.5 text-[9px] font-mono clip-corner-sm transition-all",
                    settings.particleQuality === q
                      ? "bg-neon-cyan/30 text-neon-cyan"
                      : "text-white/40 hover:text-neon-cyan"
                  )}
                >
                  {q === "auto" ? "自动" : q.toUpperCase()}
                </button>
              ))}
            </div>
          </SettingRow>

          {/* 屏幕震动 */}
          <SettingRow icon={Vibrate} label="屏幕震动">
            <Toggle
              on={settings.screenShake}
              onToggle={() => updateSettings({ screenShake: !settings.screenShake })}
            />
          </SettingRow>

          {/* 扫描线 */}
          <SettingRow icon={ScanLine} label="扫描线">
            <Toggle
              on={settings.scanline}
              onToggle={() => updateSettings({ scanline: !settings.scanline })}
            />
          </SettingRow>

          {/* FPS 显示 */}
          <SettingRow icon={Activity} label="FPS 监控">
            <Toggle
              on={settings.showFps}
              onToggle={() => updateSettings({ showFps: !settings.showFps })}
            />
          </SettingRow>

          {/* v21：视觉风格 */}
          <div className="py-1.5">
            <div className="flex items-center gap-2 mb-1.5">
              <IconBadge icon={Palette} color="#00d4ff" size="sm" shape="clip" glow={false} />
              <span className="font-tech text-[11px] text-white/60">视觉风格</span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {(
                [
                  { id: "default", label: "默认", dot: "#00d4ff" },
                  { id: "ember", label: "暖光", dot: "#ffd166" },
                  { id: "void", label: "暗夜", dot: "#8b5cf6" },
                  { id: "mono", label: "简约", dot: "#888888" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => updateSettings({ theme: t.id })}
                  className={cn(
                    "flex flex-col items-center gap-1 py-1.5 clip-corner-sm transition-all",
                    settings.theme === t.id
                      ? "bg-white/10 ring-1 ring-neon-cyan"
                      : "bg-white/[0.02] hover:bg-white/[0.06]"
                  )}
                >
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ background: t.dot, boxShadow: `0 0 6px ${t.dot}` }}
                  />
                  <span className="font-tech text-[9px] text-white/60">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-neon-cyan/15 font-mono text-[9px] text-white/30 leading-relaxed">
            设置实时生效，无需重启战斗。
          </div>
        </div>
      )}

      <style>{`
        @keyframes spinSlow { to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spinSlow 3s linear infinite; }
      `}</style>
    </>
  );
}

function SettingRow({
  icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-1.5 hover-lift">
      <div className="flex items-center gap-2">
        <IconBadge icon={icon} color="#00d4ff" size="sm" shape="clip" glow={false} />
        <span className="font-tech text-[11px] text-white/60">{label}</span>
      </div>
      {children}
    </div>
  );
}

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "relative w-9 h-5 rounded-full transition-colors",
        on ? "bg-neon-cyan/40" : "bg-white/10"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 w-4 h-4 rounded-full transition-all",
          on ? "left-4 bg-neon-cyan" : "left-0.5 bg-white/50"
        )}
        style={on ? { boxShadow: "0 0 8px #00d4ff" } : undefined}
      />
    </button>
  );
}
