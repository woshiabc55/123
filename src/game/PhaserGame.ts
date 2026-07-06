import Phaser from "phaser";
import { BootScene } from "./scenes/BootScene";
import { BattleScene } from "./scenes/BattleScene";
import { SkillCinematicScene } from "./scenes/SkillCinematicScene";

// ===== 创建 Phaser 游戏实例 =====
export function createPhaserGame(parent: HTMLElement): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: "#05070f",
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: parent.clientWidth,
      height: parent.clientHeight,
    },
    render: {
      antialias: true,
      pixelArt: false,
      powerPreference: "high-performance",
    },
    fps: {
      target: 60,
      forceSetTimeOut: false,
    },
    scene: [BootScene, BattleScene, SkillCinematicScene],
  });
  return game;
}

// ===== 暴露技能触发方法（供 React 调用） =====
export function triggerSkillFromUI(game: Phaser.Game, operatorId: string, skillIndex: number): void {
  const scene = game.scene.getScene("BattleScene") as BattleScene;
  if (scene && scene.scene.isActive()) {
    scene.triggerSkill(operatorId, skillIndex);
  }
}
