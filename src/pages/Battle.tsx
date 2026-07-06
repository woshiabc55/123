import { useEffect, useRef, useState } from "react";
import { createPhaserGame, triggerSkillFromUI } from "@/game/PhaserGame";
import type Phaser from "phaser";
import Nav from "@/components/Nav";
import HUD from "@/components/battle/HUD";
import DeployPanel from "@/components/battle/DeployPanel";
import SkillBar from "@/components/battle/SkillBar";
import CameraControls from "@/components/battle/CameraControls";
import SettingsPanel from "@/components/battle/SettingsPanel";
import BattleLog from "@/components/battle/BattleLog";
import Tutorial from "@/components/battle/Tutorial";
import BattleResult from "@/components/battle/BattleResult";
import { useGameStore } from "@/store/useGameStore";
import { STAGE } from "@/game/data/stage";
import { OPERATORS } from "@/game/data/operators";
import type { CameraView } from "@/game/types";

// u17：启动加载状态
type LoadState = "loading" | "ready";

// ===== 战术作战页：Phaser 战场 + 悬浮 HUD =====
export default function Battle() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const reset = useGameStore((s) => s.reset);
  const scanlineOn = useGameStore((s) => s.settings.scanline);
  // u17：加载状态
  const [loadState, setLoadState] = useState<LoadState>("loading");

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;
    // 重置 store 状态
    reset();
    gameRef.current = createPhaserGame(containerRef.current);
    // u17：等场景创建完成后切换到 ready
    gameRef.current.events.once("ready", () => setLoadState("ready"));
    // 兜底：500ms 后强制 ready
    const t = window.setTimeout(() => setLoadState("ready"), 500);

    return () => {
      window.clearTimeout(t);
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, [reset]);

  // v18：键盘快捷键
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // 忽略输入框中的按键
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const s = useGameStore.getState();
      if (s.battleEnded) return;

      switch (e.key.toLowerCase()) {
        case " ":
        case "p":
          e.preventDefault();
          s.togglePause();
          break;
        case "1":
          s.setSpeed(1);
          break;
        case "2":
          s.setSpeed(2);
          break;
        case "3":
          s.setSpeed(3);
          break;
        case "escape":
          s.selectOperatorForDeploy(null);
          break;
        case "v": {
          // 循环切换视角
          const views: CameraView[] = ["tactical", "isometric", "closeup", "free"];
          const idx = views.indexOf(s.cameraView);
          s.setCameraView(views[(idx + 1) % views.length]);
          break;
        }
        default: {
          // Q W E R T Y → 选择干员 1-6
          const opKeys = ["q", "w", "e", "r", "t", "y"];
          const opIdx = opKeys.indexOf(e.key.toLowerCase());
          if (opIdx >= 0 && opIdx < OPERATORS.length) {
            const op = OPERATORS[opIdx];
            s.selectOperatorForDeploy(s.selectedOperator?.id === op.id ? null : op);
          }
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleTriggerSkill = (operatorId: string, skillIndex: number) => {
    if (gameRef.current) {
      triggerSkillFromUI(gameRef.current, operatorId, skillIndex);
    }
  };

  return (
    <div className="app-bg h-full w-full flex flex-col overflow-hidden relative">
      <Nav />

      {/* 主战区 */}
      <div className="relative flex-1 overflow-hidden">
        {/* Phaser 挂载点 */}
        <div ref={containerRef} className="absolute inset-0 phaser-container" />

        {/* 扫描线覆盖（v19 受设置控制） */}
        <div
          className="scanline-overlay pointer-events-none"
          style={{ display: scanlineOn ? "block" : "none" }}
        />

        {/* 顶部 HUD */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 w-[min(720px,calc(100%-24px))]">
          <HUD />
        </div>

        {/* 左侧部署面板 */}
        <div className="absolute top-20 left-3 z-20 max-h-[calc(100%-160px)]">
          <DeployPanel />
        </div>

        {/* 右侧视角控制 + 设置 */}
        <div className="absolute top-20 right-3 z-20 flex flex-col items-end gap-2">
          <SettingsPanel />
          <CameraControls />
        </div>

        {/* 右下战斗日志 */}
        <div className="absolute bottom-3 right-3 z-20 hidden lg:block">
          <BattleLog />
        </div>

        {/* 底部技能栏 */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-24px)]">
          <SkillBar onTriggerSkill={handleTriggerSkill} />
        </div>

        {/* 左下关卡信息 */}
        <div className="absolute bottom-3 left-3 z-20 hidden lg:flex flex-col gap-1">
          <div className="glass-panel clip-corner-sm px-3 py-2">
            <div className="font-mono text-[9px] text-neon-cyan/50 tracking-widest">STAGE</div>
            <div className="font-display font-bold text-sm text-neon-cyan">{STAGE.name}</div>
            <div className="font-mono text-[9px] text-white/40">{STAGE.codename}</div>
          </div>
        </div>

        {/* 四角装饰 */}
        <CornerDecor />

        {/* v2-04：新手引导 */}
        <Tutorial />

        {/* v13：战斗结算页 */}
        <BattleResult />

        {/* u17：启动加载覆盖层 */}
        {loadState === "loading" && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-abyss-900/95 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
              {/* u17：旋转六边形 */}
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 clip-hex border-2 border-neon-cyan/40 animate-spin-slow" />
                <div className="absolute inset-2 clip-hex border-2 border-neon-cyan/70 animate-spin-slow" style={{ animationDirection: "reverse", animationDuration: "8s" }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-display font-black text-neon-cyan text-xl">A</span>
                </div>
              </div>
              {/* u17：加载文字 */}
              <div className="flex flex-col items-center gap-1">
                <div className="t-display text-sm tracking-[0.3em] text-neon-cyan">INITIALIZING</div>
                <div className="t-mono text-[10px] text-white/40 tracking-widest">加载战术系统...</div>
              </div>
              {/* u17：进度条 */}
              <div className="w-40 h-1 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-blue loading-bar" />
              </div>
            </div>
            <style>{`
              @keyframes loadingBar {
                0% { width: 0; }
                100% { width: 100%; }
              }
              .loading-bar {
                animation: loadingBar 0.5s ease-out forwards;
              }
            `}</style>
          </div>
        )}
      </div>
    </div>
  );
}

// 四角科技装饰
function CornerDecor() {
  const corners = ["top-0 left-0", "top-0 right-0", "bottom-0 left-0", "bottom-0 right-0"];
  return (
    <>
      {corners.map((pos, i) => (
        <div
          key={i}
          className={`absolute ${pos} w-8 h-8 pointer-events-none z-10`}
          style={{
            borderTop: pos.includes("top") ? "1px solid rgba(0,212,255,0.4)" : undefined,
            borderBottom: pos.includes("bottom") ? "1px solid rgba(0,212,255,0.4)" : undefined,
            borderLeft: pos.includes("left") ? "1px solid rgba(0,212,255,0.4)" : undefined,
            borderRight: pos.includes("right") ? "1px solid rgba(0,212,255,0.4)" : undefined,
          }}
        />
      ))}
    </>
  );
}
