import Phaser from "phaser";
import { OPERATORS } from "../data/operators";
import { hexToRgb } from "../palette";

// ===== 启动场景：程序化生成所有纹理 =====
export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create(): void {
    this.generateParticleTextures();
    this.generateGridTextures();
    this.generateOperatorPortraits();
    this.generateEnemyTextures();
    this.generateIcons();

    this.scene.start("BattleScene");
    // 技能演出场景作为覆盖层，常驻但不可见
    this.scene.launch("SkillCinematicScene");
    this.scene.pause("SkillCinematicScene");
    this.scene.sendToBack("SkillCinematicScene");
  }

  // ===== 粒子贴图：发光圆点 =====
  private generateParticleTextures(): void {
    const colors: Record<string, string> = {
      cyan: "#00d4ff",
      magenta: "#ff2e63",
      gold: "#ffd166",
      violet: "#8b5cf6",
      jade: "#22d3a6",
      white: "#ffffff",
    };
    Object.entries(colors).forEach(([key, color]) => {
      this.makeParticle(`particle_${key}`, color, 16);
    });
    // 雷电/能量条
    this.makeStreak("streak_cyan", "#00d4ff");
    this.makeStreak("streak_magenta", "#ff2e63");
    this.makeStreak("streak_gold", "#ffd166");
    // 光环
    this.makeRing("ring_cyan", "#00d4ff");
    this.makeRing("ring_magenta", "#ff2e63");
    this.makeRing("ring_gold", "#ffd166");
    this.makeRing("ring_violet", "#8b5cf6");
    this.makeRing("ring_jade", "#22d3a6");
  }

  private makeParticle(key: string, color: string, size: number): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const half = size / 2;
    // 外发光
    for (let i = 4; i > 0; i--) {
      g.fillStyle(Phaser.Display.Color.HexStringToColor(color).color, 0.08 * i);
      g.fillCircle(half, half, half * (i / 4));
    }
    g.fillStyle(Phaser.Display.Color.HexStringToColor(color).color, 1);
    g.fillCircle(half, half, half * 0.5);
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(half, half, half * 0.25);
    g.generateTexture(key, size, size);
    g.destroy();
  }

  private makeStreak(key: string, color: string): void {
    const w = 64;
    const h = 8;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const c = Phaser.Display.Color.HexStringToColor(color);
    for (let i = 0; i < w; i++) {
      const alpha = Math.pow(i / w, 2);
      g.fillStyle(c.color, alpha);
      g.fillRect(i, 0, 1, h);
    }
    g.generateTexture(key, w, h);
    g.destroy();
  }

  private makeRing(key: string, color: string): void {
    const size = 128;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const c = Phaser.Display.Color.HexStringToColor(color);
    for (let r = 60; r > 40; r--) {
      const alpha = (60 - r) / 20;
      g.lineStyle(1, c.color, alpha);
      g.strokeCircle(size / 2, size / 2, r);
    }
    g.lineStyle(2, c.color, 1);
    g.strokeCircle(size / 2, size / 2, 56);
    g.generateTexture(key, size, size);
    g.destroy();
  }

  // ===== 网格单元贴图 =====
  private generateGridTextures(): void {
    const size = 64;
    // 可部署格
    this.makeCellTexture("cell_deploy", "#00d4ff", 0.18, true);
    // 路径格
    this.makeCellTexture("cell_path", "#ff2e63", 0.1, false);
    // 目标格
    this.makeCellTexture("cell_objective", "#ffd166", 0.3, true);
    // 高亮（攻击范围）
    const gh = this.make.graphics({ x: 0, y: 0 }, false);
    gh.fillStyle(0x00d4ff, 0.18);
    gh.fillRect(0, 0, size, size);
    gh.lineStyle(2, 0x00d4ff, 0.8);
    gh.strokeRect(1, 1, size - 2, size - 2);
    // 内部对角线
    gh.lineStyle(1, 0x00d4ff, 0.3);
    gh.lineBetween(0, 0, size, size);
    gh.lineBetween(size, 0, 0, size);
    gh.generateTexture("cell_highlight", size, size);
    gh.destroy();
  }

  private makeCellTexture(
    key: string,
    color: string,
    fillAlpha: number,
    dashed: boolean
  ): void {
    const size = 64;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const c = Phaser.Display.Color.HexStringToColor(color);
    g.fillStyle(c.color, fillAlpha);
    g.fillRect(0, 0, size, size);
    if (dashed) {
      g.lineStyle(1, c.color, 0.6);
      for (let i = 0; i < size; i += 8) {
        g.lineBetween(i, 0, i + 4, 0);
        g.lineBetween(i, size, i + 4, size);
        g.lineBetween(0, i, 0, i + 4);
        g.lineBetween(size, i, size, i + 4);
      }
    } else {
      g.lineStyle(1, c.color, 0.4);
      g.strokeRect(0, 0, size, size);
    }
    g.generateTexture(key, size, size);
    g.destroy();
  }

  // ===== 干员立绘贴图：程序化抽象人物剪影 =====
  private generateOperatorPortraits(): void {
    OPERATORS.forEach((op) => {
      this.makePortrait(`portrait_${op.id}`, op.color, op.accent, op.portraitHue);
    });
  }

  private makePortrait(key: string, color: string, accent: string, hue: number): void {
    const w = 96;
    const h = 128;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const c = hexToRgb(color);
    const a = hexToRgb(accent);

    // 背景渐变（用矩形条带模拟）
    for (let y = 0; y < h; y++) {
      const t = y / h;
      const r = Math.round(c.r * (1 - t * 0.5));
      const gg = Math.round(c.g * (1 - t * 0.5));
      const b = Math.round(c.b * (1 - t * 0.5));
      g.fillStyle((r << 16) | (gg << 8) | b, 0.85);
      g.fillRect(0, y, w, 1);
    }

    // 人物剪影：头部
    g.fillStyle(0x0a0e1a, 0.95);
    g.fillCircle(w / 2, 36, 14);
    // 身体（梯形）
    g.beginPath();
    g.moveTo(w / 2 - 10, 50);
    g.lineTo(w / 2 + 10, 50);
    g.lineTo(w / 2 + 26, h - 8);
    g.lineTo(w / 2 - 26, h - 8);
    g.closePath();
    g.fillPath();
    // 装饰：能量线
    g.lineStyle(2, (a.r << 16) | (a.g << 8) | a.b, 0.9);
    g.lineBetween(w / 2, 50, w / 2, h - 12);
    // 头部高光
    g.fillStyle((a.r << 16) | (a.g << 8) | a.b, 0.6);
    g.fillCircle(w / 2 - 4, 32, 3);
    // 边框
    g.lineStyle(2, (a.r << 16) | (a.g << 8) | a.b, 1);
    g.strokeRect(1, 1, w - 2, h - 2);
    // 顶部色带
    g.fillStyle((c.r << 16) | (c.g << 8) | c.b, 1);
    g.fillRect(0, 0, w, 4);

    g.generateTexture(key, w, h);
    g.destroy();
  }

  // ===== 敌方贴图 =====
  private generateEnemyTextures(): void {
    this.makeEnemyTexture("enemy_shape", 32, 32);
  }

  private makeEnemyTexture(key: string, w: number, h: number): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    // 菱形敌人
    g.fillStyle(0xffffff, 1);
    g.beginPath();
    g.moveTo(w / 2, 2);
    g.lineTo(w - 2, h / 2);
    g.lineTo(w / 2, h - 2);
    g.lineTo(2, h / 2);
    g.closePath();
    g.fillPath();
    // 中心点
    g.fillStyle(0x0a0e1a, 1);
    g.fillCircle(w / 2, h / 2, 4);
    g.generateTexture(key, w, h);
    g.destroy();
  }

  // ===== 图标贴图 =====
  private generateIcons(): void {
    // 部署标记
    const dg = this.make.graphics({ x: 0, y: 0 }, false);
    dg.fillStyle(0x00d4ff, 1);
    dg.beginPath();
    dg.moveTo(12, 0);
    dg.lineTo(24, 12);
    dg.lineTo(12, 24);
    dg.lineTo(0, 12);
    dg.closePath();
    dg.fillPath();
    dg.lineStyle(2, 0xffffff, 0.8);
    dg.strokeCircle(12, 12, 4);
    dg.generateTexture("icon_deploy", 24, 24);
    dg.destroy();

    // 攻击射线
    const ag = this.make.graphics({ x: 0, y: 0 }, false);
    ag.lineStyle(2, 0x00d4ff, 1);
    ag.lineBetween(0, 8, 24, 8);
    ag.fillStyle(0x00d4ff, 1);
    ag.fillTriangle(24, 4, 32, 8, 24, 12);
    ag.generateTexture("icon_attack", 32, 16);
    ag.destroy();
  }
}
