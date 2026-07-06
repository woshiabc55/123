import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

// u6：顶部导航栏重设计 —— 活性指示器 + 流光 + 编号徽章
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
        <div className="relative w-9 h-9 group">
          <div className="absolute inset-0 clip-hex bg-gradient-to-br from-neon-cyan to-neon-magenta opacity-80 transition-opacity group-hover:opacity-100" />
          <div className="absolute inset-[2px] clip-hex bg-abyss-900 flex items-center justify-center">
            <span className="font-display font-black text-neon-cyan text-sm">A</span>
          </div>
          {/* u6：旋转外环 */}
          <div className="absolute -inset-1 clip-hex border border-neon-cyan/20 animate-spin-slow opacity-50" />
          {/* u6：呼吸光晕 */}
          <div className="absolute inset-0 clip-hex bg-neon-cyan/20 blur-md animate-pulse-glow -z-10" />
        </div>
        <div className="leading-tight">
          <div className="t-display text-sm tracking-[0.3em] text-gradient-cyan">
            ARK COMMAND
          </div>
          <div className="t-mono text-[10px] text-neon-cyan/50 tracking-[0.2em]">
            方舟指令 · v2.2
          </div>
        </div>
      </div>

      {/* u6：中间导航 —— 带活性指示器流光 */}
      <nav className="flex items-center gap-1 relative">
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
              {/* u6：编号徽章 */}
              <span
                className={cn(
                  "t-mono text-[9px] px-1 py-0.5 rounded transition-colors",
                  active
                    ? "bg-neon-cyan/20 text-neon-cyan"
                    : "bg-white/5 text-white/40 group-hover:text-neon-cyan/70"
                )}
              >
                {link.code}
              </span>
              <span className="t-display font-semibold text-sm tracking-wider">
                {link.labelEn}
              </span>
              <span className="text-xs text-white/40 group-hover:text-neon-cyan/70">
                {link.label}
              </span>
              {/* u6：活性底部流光指示器 */}
              {active && (
                <span className="absolute -bottom-[1px] left-2 right-2 h-[2px] overflow-hidden">
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-neon-cyan to-transparent shine-line" />
                </span>
              )}
              {/* u6：左侧活性竖条 */}
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-5 bg-neon-cyan shadow-glow" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* 右侧状态 */}
      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 text-[10px] t-mono text-neon-cyan/60">
          <span className="relative flex w-1.5 h-1.5">
            <span className="absolute inset-0 rounded-full bg-neon-jade animate-ping opacity-75" />
            <span className="relative rounded-full w-1.5 h-1.5 bg-neon-jade" />
          </span>
          <span>SYS.ONLINE</span>
        </div>
        <div className="t-mono text-[10px] text-white/40 tracking-wider">
          CMDR // 指挥官
        </div>
      </div>

      {/* u6：底部流光线 */}
      <div className="absolute bottom-0 left-0 right-0 h-px overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neon-cyan/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neon-cyan to-transparent shine-line-slow" />
      </div>

      <style>{`
        @keyframes shineLine {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .shine-line {
          display: block;
          width: 100%;
          height: 100%;
          animation: shineLine 2.5s ease-in-out infinite;
        }
        .shine-line-slow {
          display: block;
          width: 40%;
          height: 100%;
          animation: shineLine 5s ease-in-out infinite;
          opacity: 0.6;
        }
      `}</style>
    </header>
  );
}
