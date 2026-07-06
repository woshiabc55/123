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

    // v5：block 不可通行单元（深色斜线纹理）
    const bg = this.make.graphics({ x: 0, y: 0 }, false);
    bg.fillStyle(0x05070f, 0.5);
    bg.fillRect(0, 0, size, size);
    bg.lineStyle(1, 0x1e2c4d, 0.6);
    for (let i = -size; i < size * 2; i += 10) {
      bg.lineBetween(i, 0, i + size, size);
    }
    bg.lineStyle(1, 0x16203a, 0.8);
    bg.strokeRect(0, 0, size, size);
    bg.generateTexture("cell_block", size, size);
    bg.destroy();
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

  // ===== 干员立绘贴图：按职业注入装备特征 =====
  private generateOperatorPortraits(): void {
    OPERATORS.forEach((op) => {
      this.makePortrait(`portrait_${op.id}`, op.color, op.accent, op.portraitHue, op.class);
    });
  }

  private makePortrait(
    key: string,
    color: string,
    accent: string,
    _hue: number,
    opClass: string
  ): void {
    const w = 96;
    const h = 128;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const c = hexToRgb(color);
    const a = hexToRgb(accent);
    const accentColor = (a.r << 16) | (a.g << 8) | a.b;
    const bodyColor = (c.r << 16) | (c.g << 8) | c.b;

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

    // ===== 职业装备特征（v2 新增） =====
    this.drawClassGear(g, opClass, w, h, accentColor, bodyColor);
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

  // ===== 按职业绘制装备特征（v2-02） =====
  private drawClassGear(
    g: Phaser.GameObjects.Graphics,
    opClass: string,
    w: number,
    h: number,
    accentColor: number,
    bodyColor: number
  ): void {
    const cx = w / 2;
    g.lineStyle(2, accentColor, 1);
    g.fillStyle(accentColor, 0.9);

    switch (opClass) {
      case "guard":
        // 双刃：身体两侧斜向剑刃
        g.lineStyle(3, accentColor, 1);
        g.lineBetween(cx - 22, 56, cx - 34, 88);
        g.lineBetween(cx + 22, 56, cx + 34, 88);
        // 刀柄
        g.fillStyle(bodyColor, 1);
        g.fillCircle(cx - 22, 56, 2);
        g.fillCircle(cx + 22, 56, 2);
        break;

      case "sniper":
        // 弓：弧线 + 箭
        g.lineStyle(2, accentColor, 1);
        g.beginPath();
        g.arc(cx + 20, 70, 22, -Math.PI / 3, Math.PI / 3);
        g.strokePath();
        // 箭
        g.lineStyle(1, 0xffffff, 0.9);
        g.lineBetween(cx - 8, 70, cx + 30, 70);
        g.fillStyle(accentColor, 1);
        g.fillTriangle(cx + 30, 67, cx + 36, 70, cx + 30, 73);
        break;

      case "caster":
        // 法杖：竖线 + 顶端宝石
        g.lineStyle(2, accentColor, 1);
        g.lineBetween(cx + 22, 50, cx + 22, h - 14);
        // 顶端六边形宝石
        g.fillStyle(bodyColor, 1);
        g.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 - Math.PI / 2;
          const px = cx + 22 + Math.cos(ang) * 5;
          const py = 50 + Math.sin(ang) * 5;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.fillPath();
        // 宝石光晕
        g.lineStyle(1, 0xffffff, 0.6);
        g.strokeCircle(cx + 22, 50, 6);
        break;

      case "medic":
        // 十字医疗徽章
        g.fillStyle(accentColor, 1);
        g.fillRect(cx - 18, 64, 12, 4);
        g.fillRect(cx - 14, 60, 4, 12);
        // 圆环
        g.lineStyle(1.5, accentColor, 0.8);
        g.strokeCircle(cx - 12, 66, 9);
        break;

      case "defender":
        // 盾牌：左侧
        g.fillStyle(accentColor, 0.85);
        g.beginPath();
        g.moveTo(cx - 30, 56);
        g.lineTo(cx - 18, 56);
        g.lineTo(cx - 18, 80);
        g.lineTo(cx - 24, 88);
        g.lineTo(cx - 30, 80);
        g.closePath();
        g.fillPath();
        g.lineStyle(2, bodyColor, 1);
        g.strokePath();
        // 盾中央纹章
        g.fillStyle(bodyColor, 1);
        g.fillCircle(cx - 24, 70, 3);
        break;

      case "support":
        // 光环：头顶圆环 + 浮动节点
        g.lineStyle(1.5, accentColor, 0.8);
        g.strokeCircle(cx, 30, 18);
        g.strokeCircle(cx, 30, 24);
        // 浮动节点
        g.fillStyle(accentColor, 1);
        for (let i = 0; i < 3; i++) {
          const ang = (i / 3) * Math.PI * 2 - Math.PI / 2;
          g.fillCircle(cx + Math.cos(ang) * 21, 30 + Math.sin(ang) * 21, 2);
        }
        break;
    }
  }
}
