import { useEffect, useRef } from "react";
import { createPhaserGame, triggerSkillFromUI } from "@/game/PhaserGame";
import type Phaser from "phaser";
import Nav from "@/components/Nav";
import HUD from "@/components/battle/HUD";
import DeployPanel from "@/components/battle/DeployPanel";
import SkillBar from "@/components/battle/SkillBar";
import CameraControls from "@/components/battle/CameraControls";
import BattleLog from "@/components/battle/BattleLog";
import Tutorial from "@/components/battle/Tutorial";
import { useGameStore } from "@/store/useGameStore";
import { STAGE } from "@/game/data/stage";

// ===== 战术作战页：Phaser 战场 + 悬浮 HUD =====
export default function Battle() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const reset = useGameStore((s) => s.reset);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;
    // 重置 store 状态
    reset();
    gameRef.current = createPhaserGame(containerRef.current);

    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, [reset]);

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

        {/* 扫描线覆盖 */}
        <div className="scanline-overlay pointer-events-none" />

        {/* 顶部 HUD */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 w-[min(720px,calc(100%-24px))]">
          <HUD />
        </div>

        {/* 左侧部署面板 */}
        <div className="absolute top-20 left-3 z-20 max-h-[calc(100%-160px)]">
          <DeployPanel />
        </div>

        {/* 右侧视角控制 */}
        <div className="absolute top-20 right-3 z-20">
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
