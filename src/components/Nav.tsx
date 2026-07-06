import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

// ===== 顶部导航栏（全页面通用） =====
const LINKS = [
  { to: "/battle", label: "作战", labelEn: "BATTLE", code: "01" },
  { to: "/archive", label: "档案", labelEn: "ARCHIVE", code: "02" },
  { to: "/replay", label: "回放", labelEn: "REPLAY", code: "03" },
] as const;

export default function Nav() {
  const { pathname } = useLocation();
  return (
    <header className="relative z-50 flex items-center justify-between px-6 py-3 border-b border-neon-cyan/15 bg-abyss-900/70 backdrop-blur-md">
      {/* 左侧 Logo */}
      <div className="flex items-center gap-3">
        <div className="relative w-9 h-9">
          <div className="absolute inset-0 clip-hex bg-gradient-to-br from-neon-cyan to-neon-magenta opacity-80" />
          <div className="absolute inset-[2px] clip-hex bg-abyss-900 flex items-center justify-center">
            <span className="font-display font-black text-neon-cyan text-sm">A</span>
          </div>
          <div className="absolute inset-0 clip-hex border border-neon-cyan/40 animate-pulse-glow" />
        </div>
        <div className="leading-tight">
          <div className="font-display font-bold text-sm tracking-[0.3em] text-gradient-cyan">
            ARK COMMAND
          </div>
          <div className="text-[10px] text-neon-cyan/50 tracking-[0.2em] font-mono">
            方舟指令 · v1.0
          </div>
        </div>
      </div>

      {/* 中间导航 */}
      <nav className="flex items-center gap-1">
        {LINKS.map((link) => {
          const active = pathname.startsWith(link.to);
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={cn(
                "group relative flex items-center gap-2 px-5 py-2 clip-corner-sm transition-all duration-300",
                active
                  ? "bg-neon-cyan/15 text-neon-cyan shadow-glow"
                  : "text-white/50 hover:text-neon-cyan hover:bg-neon-cyan/5"
              )}
            >
              <span className="font-mono text-[10px] opacity-60">{link.code}</span>
              <span className="font-display font-semibold text-sm tracking-wider">
                {link.labelEn}
              </span>
              <span className="text-xs text-white/40 group-hover:text-neon-cyan/70">
                {link.label}
              </span>
              {active && (
                <span className="absolute -bottom-[1px] left-2 right-2 h-[2px] bg-neon-cyan shadow-glow" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* 右侧状态 */}
      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-neon-cyan/60">
          <span className="w-1.5 h-1.5 rounded-full bg-neon-jade animate-pulse" />
          <span>SYS.ONLINE</span>
        </div>
        <div className="text-[10px] font-mono text-white/40 tracking-wider">
          CMDR // 指挥官
        </div>
      </div>

      {/* 底部扫描线 */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-neon-cyan/40 to-transparent" />
    </header>
  );
}
