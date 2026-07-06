import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { MousePointerClick, Hexagon, Zap, Keyboard, X, ChevronRight } from "lucide-react";
import IconBadge from "@/components/IconBadge";

// ===== 作战页新手引导浮层（v2-04；v18 增加快捷键步骤） =====
const STORAGE_KEY = "arkcmd.tutorial.done";

const STEPS = [
  {
    icon: MousePointerClick,
    title: "选择干员",
    desc: "从左侧 DEPLOY 面板点击一位干员，准备部署到战场。",
    hint: "← 左侧面板",
    align: "left",
  },
  {
    icon: Hexagon,
    title: "部署到节点",
    desc: "在战场的青色可部署格上点击，落子干员。干员会自动攻击路径上的敌人。",
    hint: "中央网格 ↓",
    align: "center",
  },
  {
    icon: Zap,
    title: "释放技能",
    desc: "干员攻击会积攒能量（0→100%）。能量满后点击底部技能槽，触发全屏电影级演出。",
    hint: "底部技能栏 ↑",
    align: "bottom",
  },
  {
    icon: Keyboard,
    title: "键盘快捷键",
    desc: "空格/暂停 · 1-3 倍速 · Q-Y 选干员 · V 切视角 · Esc 取消选择。",
    hint: "快捷键已就绪",
    align: "center",
  },
] as const;

export default function Tutorial() {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // 首次进入显示，localStorage 记忆
    const done = localStorage.getItem(STORAGE_KEY);
    if (!done) {
      const t = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(t);
    }
  }, []);

  const close = () => {
    localStorage.setItem(STORAGE_KEY, "1");
    setVisible(false);
  };

  const next = () => {
    if (step < STEPS.length - 1) setStep(step + 1);
    else close();
  };

  if (!visible) return null;

  const s = STEPS[step];
  const Icon = s.icon;

  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center pointer-events-none">
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-abyss-900/60 backdrop-blur-[2px] pointer-events-auto" onClick={close} />

      {/* 引导卡 */}
      <div
        className={cn(
          "relative glass-panel clip-corner p-5 w-[340px] pointer-events-auto tech-corners",
          "animate-[tutorialPop_0.4s_ease-out]"
        )}
        style={{
          boxShadow: "0 0 40px rgba(0,212,255,0.3), inset 0 0 24px rgba(0,212,255,0.08)",
        }}
      >
        {/* 关闭 */}
        <button
          onClick={close}
          className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center text-white/40 hover:text-neon-magenta hover:rotate-90 transition-all rounded-full"
        >
          <X className="w-4 h-4" />
        </button>

        {/* 步骤指示 —— u24 流光进度条 */}
        <div className="flex items-center gap-1.5 mb-3">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={cn(
                "relative h-1 rounded-full overflow-hidden transition-all duration-300",
                i === step ? "w-8 bg-neon-cyan/30" : i < step ? "w-4 bg-neon-cyan/40" : "w-4 bg-white/15"
              )}
            >
              {i === step && (
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-neon-cyan to-transparent tut-step-flow" />
              )}
              {i < step && <span className="absolute inset-0 bg-neon-cyan" />}
            </div>
          ))}
          <span className="ml-auto font-mono text-[9px] text-neon-cyan/60">
            {step + 1}/{STEPS.length}
          </span>
        </div>

        {/* u24：步骤图标用 IconBadge 统一 */}
        <div className="relative mb-3 inline-block">
          <IconBadge icon={Icon} color="#00d4ff" size="lg" shape="clip" />
          {/* 步骤序号角标 */}
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-neon-cyan text-abyss-900 flex items-center justify-center font-display text-[9px] font-black">
            {step + 1}
          </span>
        </div>

        {/* 标题 */}
        <div className="font-display font-bold text-lg text-white mb-1">{s.title}</div>
        {/* 描述 */}
        <p className="text-sm text-white/60 leading-relaxed mb-4">{s.desc}</p>

        {/* 方向提示 —— u24 箭头脉动 */}
        <div
          className={cn(
            "flex items-center gap-1.5 text-[11px] font-mono text-neon-gold mb-4",
            s.align === "left" && "justify-start",
            s.align === "center" && "justify-center",
            s.align === "bottom" && "justify-center"
          )}
        >
          {s.align === "left" && <span className="tut-arrow-bounce">←</span>}
          <span className="animate-pulse">{s.hint}</span>
          {s.align === "bottom" && <span className="tut-arrow-bounce">↓</span>}
          {s.align === "center" && <span className="tut-arrow-bounce">↕</span>}
        </div>

        {/* 按钮 */}
        <div className="flex items-center justify-between">
          <button
            onClick={close}
            className="text-[11px] text-white/40 hover:text-white/70 transition-colors font-mono"
          >
            跳过教程
          </button>
          <button
            onClick={next}
            className="btn btn-primary btn-sm btn-shine clip-corner-sm"
          >
            {step < STEPS.length - 1 ? "下一步" : "开始作战"}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes tutorialPop {
          from { opacity: 0; transform: scale(0.9) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes tutStepFlow {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .tut-step-flow { animation: tutStepFlow 1.5s ease-in-out infinite; }
        @keyframes tutArrowBounce {
          0%, 100% { transform: translateX(0); opacity: 0.6; }
          50% { transform: translateX(-3px); opacity: 1; }
        }
        .tut-arrow-bounce { display: inline-block; animation: tutArrowBounce 1s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
