import { Link } from "react-router-dom";
import { OPERATORS } from "@/game/data/operators";
import { ArrowRight, Crosshair, BookOpen, Film, Radio } from "lucide-react";
import AchievementsPanel from "@/components/AchievementsPanel";
import IconBadge from "@/components/IconBadge";
import { useTilt } from "@/hooks/useTilt";

// u7：背景漂浮粒子（程序化生成，避免外部资源）
const HERO_PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 7.3 + 5) % 100,
  top: (i * 13.7 + 10) % 100,
  size: 2 + (i % 3),
  delay: (i * 0.4) % 4,
  duration: 6 + (i % 4) * 2,
  color: i % 3 === 0 ? "#00d4ff" : i % 3 === 1 ? "#ff2e63" : "#ffd166",
}));

// ===== 主入口页：电影级着陆页 =====
export default function Home() {
  const heroTilt = useTilt(6);
  return (
    <div className="app-bg h-full w-full overflow-y-auto relative">
      {/* u7：Hero 背景漂浮粒子层 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {HERO_PARTICLES.map((p, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
              background: p.color,
              boxShadow: `0 0 8px ${p.color}`,
              opacity: 0.5,
              animation: `heroFloat ${p.duration}s ease-in-out ${p.delay}s infinite`,
            }}
          />
        ))}
        {/* u7：径向光晕 */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 70% 30%, rgba(0,212,255,0.08) 0%, transparent 50%), radial-gradient(circle at 20% 70%, rgba(255,46,99,0.06) 0%, transparent 50%)",
          }}
        />
      </div>
      {/* 顶部品牌 */}
      <header className="relative z-10 flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10">
            <div className="absolute inset-0 clip-hex bg-gradient-to-br from-neon-cyan to-neon-magenta opacity-80" />
            <div className="absolute inset-[2px] clip-hex bg-abyss-900 flex items-center justify-center">
              <span className="font-display font-black text-neon-cyan">A</span>
            </div>
          </div>
          <div>
            <div className="font-display font-bold tracking-[0.3em] text-gradient-cyan">ARK COMMAND</div>
            <div className="text-[10px] text-neon-cyan/50 font-mono tracking-widest">方舟指令 / TACTICAL OS</div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-neon-jade">
          <Radio className="w-3 h-3 animate-pulse" />
          <span>SIGNAL STABLE · 24.7ms</span>
        </div>
      </header>

      {/* 主体 */}
      <main className="relative z-10 px-8 pt-8 pb-16 max-w-7xl mx-auto">
        {/* Hero */}
        <section className="relative grid lg:grid-cols-[1.1fr_0.9fr] gap-8 items-center min-h-[60vh]">
          {/* 左：标题与简介 */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-12 bg-neon-cyan" />
              <span className="font-mono text-[11px] text-neon-cyan tracking-[0.4em]">TACTICAL STRATEGY · 2026</span>
            </div>
            <h1 className="font-display font-black leading-[0.95]">
              <span className="block text-7xl text-white hero-title-line" style={{ animationDelay: "0s" }}>
                方舟
              </span>
              <span
                className="block text-7xl text-gradient-cyan hero-title-line"
                style={{ animationDelay: "0.12s" }}
              >
                指令
              </span>
              <span
                className="block mt-2 text-2xl font-bold text-white/40 tracking-[0.3em] hero-title-line"
                style={{ animationDelay: "0.24s" }}
              >
                ARK COMMAND
              </span>
            </h1>
            <p className="text-white/60 text-base leading-relaxed max-w-lg">
              在源石灾变后的废土之上，指挥官，部署你的干员，释放电影级技能演出。
              节点网格战术 · 多视角镜头 · 顶级视觉特效 —— 一场致敬「明日方舟」的策略视觉盛宴。
            </p>

            {/* CTA */}
            <div className="flex flex-wrap gap-3 mt-2">
              <Link
                to="/battle"
                className="group relative flex items-center gap-2 px-7 py-3.5 clip-corner bg-gradient-to-r from-neon-cyan to-neon-blue text-abyss-900 font-display font-bold tracking-widest shadow-glow hover:scale-[1.03] transition-transform"
              >
                <Crosshair className="w-4 h-4" />
                <span>进入作战</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                <span className="absolute inset-0 clip-corner shine" />
              </Link>
              <Link
                to="/archive"
                className="group flex items-center gap-2 px-7 py-3.5 clip-corner glass-panel text-neon-cyan font-display font-bold tracking-widest hover:bg-neon-cyan/10 transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>干员档案</span>
              </Link>
              <Link
                to="/replay"
                className="group flex items-center gap-2 px-7 py-3.5 clip-corner glass-panel-magenta text-neon-magenta font-display font-bold tracking-widest hover:bg-neon-magenta/10 transition-colors"
              >
                <Film className="w-4 h-4" />
                <span>战报回放</span>
              </Link>
            </div>

            {/* 数据条 —— u29 流光下划线 */}
            <div className="flex gap-8 mt-4">
              {[
                { v: "06", l: "DRYAD / 干员" },
                { v: "18", l: "SKILL / 技能" },
                { v: "04", l: "CAMERA / 视角" },
                { v: "03", l: "WAVE / 波次" },
              ].map((s) => (
                <div key={s.l} className="relative group">
                  <div className="font-display font-black text-3xl text-gradient-cyan">{s.v}</div>
                  <div className="font-mono text-[9px] text-white/40 tracking-widest">{s.l}</div>
                  <div className="absolute -bottom-1 left-0 h-px w-0 bg-gradient-to-r from-neon-cyan to-transparent transition-all duration-300 group-hover:w-full" />
                </div>
              ))}
            </div>
          </div>

          {/* 右：干员立绘墙（u7 tilt + 光晕跟随） */}
          <div
            className="relative h-[480px] tilt-card glow-follow"
            onMouseMove={heroTilt.onMouseMove}
            onMouseLeave={heroTilt.onMouseLeave}
          >
            <div className="absolute inset-0 grid grid-cols-3 gap-3">
              {OPERATORS.slice(0, 6).map((op, i) => (
                <div
                  key={op.id}
                  className="relative clip-corner-sm overflow-hidden group"
                  style={{
                    background: `linear-gradient(160deg, ${op.color}30, ${op.accent}10 60%, #05070f)`,
                    animation: `float 4s ease-in-out infinite ${i * 0.3}s`,
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span
                      className="font-display font-black text-7xl opacity-30 group-hover:opacity-60 group-hover:scale-110 transition-all duration-500"
                      style={{ color: op.color, textShadow: `0 0 30px ${op.color}` }}
                    >
                      {op.codename[0]}
                    </span>
                  </div>
                  <div className="absolute top-2 left-2 font-mono text-[8px] text-white/40">
                    DRYAD-{String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="absolute bottom-2 left-2 right-2">
                    <div className="font-display font-bold text-xs text-white">{op.codename}</div>
                    <div className="font-mono text-[8px] text-white/40 tracking-wider">{op.codenameEn}</div>
                  </div>
                  <div className="absolute top-2 right-2 text-[8px]" style={{ color: op.color }}>
                    {"★".repeat(op.rarity > 5 ? 6 : 5)}
                  </div>
                  <div
                    className="absolute inset-0 border clip-corner-sm opacity-50 group-hover:opacity-100 transition-opacity"
                    style={{ borderColor: op.color + "60" }}
                  />
                </div>
              ))}
            </div>
            {/* 中心扫描 */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute left-0 right-0 h-[2px] bg-neon-cyan/30 shadow-glow animate-scan-down" />
            </div>
          </div>
        </section>

        {/* 特性卡 */}
        <section className="mt-16 grid md:grid-cols-3 gap-4">
          {[
            {
              icon: Crosshair,
              title: "节点网格战术",
              en: "GRID TACTICS",
              desc: "8×10 节点部署，干员自动索敌攻击，能量积攒释放技能。",
              color: "#00d4ff",
            },
            {
              icon: Film,
              title: "电影级技能演出",
              en: "CINEMATIC FX",
              desc: "全屏粒子爆发、能量环、镜头震动、故障特效、觉醒光柱。",
              color: "#ff2e63",
            },
            {
              icon: BookOpen,
              title: "多视角镜头",
              en: "MULTI-CAM",
              desc: "俯视 / 等距 / 特写 / 自由旋转，四机位自由切换。",
              color: "#ffd166",
            },
          ].map((f, idx) => (
            <div
              key={f.en}
              className="glass-panel clip-corner p-5 group hover:bg-white/[0.04] transition-all hover-lift tech-corners border-sweep glow-follow relative fade-in-up"
              style={{ animationDelay: `${idx * 0.1}s` }}
              onMouseMove={(e) => {
                const el = e.currentTarget;
                const rect = el.getBoundingClientRect();
                el.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
                el.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
              }}
            >
              {/* u29：特性图标用 IconBadge 统一 */}
              <div className="mb-3 transition-transform group-hover:scale-110 inline-block">
                <IconBadge icon={f.icon} color={f.color} size="lg" shape="clip" />
              </div>
              <div className="t-mono text-[10px] tracking-[0.3em]" style={{ color: f.color }}>
                {f.en}
              </div>
              <div className="t-display font-bold text-lg text-white mt-1 glow-underline inline-block">{f.title}</div>
              <div className="text-sm text-white/50 mt-2 leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </section>

        {/* v20：成就统计面板 */}
        <AchievementsPanel />
      </main>

      {/* 底部 */}
      <footer className="relative z-10 border-t border-neon-cyan/10 px-8 py-4 flex items-center justify-between text-[10px] font-mono text-white/30">
        <span>© 2026 ARK COMMAND · TACTICAL OPERATIONS</span>
        <span className="flex items-center gap-2">
          <span className="w-1 h-1 rounded-full bg-neon-jade animate-pulse" />
          ENGINE: PHASER 3 + REACT 18
        </span>
      </footer>

      <style>{`
        @keyframes heroFloat {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0.5; }
          50% { transform: translateY(-24px) translateX(8px); opacity: 0.9; }
        }
        @keyframes heroTitleIn {
          from { opacity: 0; transform: translateY(28px); filter: blur(8px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        .hero-title-line {
          animation: heroTitleIn 0.8s var(--ease-out-expo) both;
        }
      `}</style>
    </div>
  );
}
