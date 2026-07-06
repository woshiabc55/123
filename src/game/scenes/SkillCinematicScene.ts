import Phaser from "phaser";
import { useGameStore } from "@/store/useGameStore";
import { PALETTE } from "../palette";
import type { CinematicPalette, OperatorConfig, SkillConfig } from "@/game/types";

// ===== 技能演出覆盖层：电影级特效 =====
export class SkillCinematicScene extends Phaser.Scene {
  private overlay!: Phaser.GameObjects.Rectangle;
  private particleLayer!: Phaser.GameObjects.Container;
  private textLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private vignette!: Phaser.GameObjects.Graphics;
  private glitchBar!: Phaser.GameObjects.Graphics;
  private active = false;

  constructor() {
    super("SkillCinematicScene");
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // 黑色遮罩
    this.overlay = this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0);
    this.overlay.setDepth(0);

    this.particleLayer = this.add.container(0, 0);
    this.particleLayer.setDepth(10);

    this.fxLayer = this.add.container(0, 0);
    this.fxLayer.setDepth(20);

    this.textLayer = this.add.container(0, 0);
    this.textLayer.setDepth(30);

    // 暗角
    this.vignette = this.add.graphics();
    this.vignette.setDepth(40);
    this.drawVignette(w, h);

    // 故障条
    this.glitchBar = this.add.graphics();
    this.glitchBar.setDepth(50);

    // 监听 store 触发
    useGameStore.subscribe((s, prev) => {
      if (s.cinematicActive && !prev.cinematicActive) {
        this.playCinematic(s.cinematicSkill!, s.cinematicOperator!);
      }
      if (!s.cinematicActive && prev.cinematicActive) {
        this.stopCinematic();
      }
    });
  }

  private drawVignette(w: number, h: number): void {
    this.vignette.clear();
    this.vignette.fillStyle(0x000000, 0.6);
    // 四角渐变暗
    const steps = 30;
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const inset = t * Math.min(w, h) * 0.3;
      this.vignette.fillStyle(0x000000, 0.02);
      this.vignette.fillRect(0, 0, w, inset);
      this.vignette.fillRect(0, h - inset, w, inset);
      this.vignette.fillRect(0, 0, inset, h);
      this.vignette.fillRect(w - inset, 0, inset, h);
    }
  }

  // ===== 主演出 =====
  private playCinematic(skill: SkillConfig, op: OperatorConfig): void {
    if (this.active) return;
    this.active = true;
    const w = this.scale.width;
    const h = this.scale.height;
    const cx = w / 2;
    const cy = h / 2;
    const palette = PALETTE[skill.palette as CinematicPalette];
    const isAwaken = skill.type === "awakening";

    // 1. 遮罩淡入
    this.tweens.add({
      targets: this.overlay,
      alpha: 0.55,
      duration: 150,
      ease: "Power2",
    });

    // 2. 中心爆发环
    this.spawnEnergyRings(cx, cy, palette);

    // 3. 粒子爆发（核心）
    this.spawnBurst(cx, cy, palette, isAwaken ? 320 : 180);

    // 4. 放射线
    this.spawnRays(cx, cy, palette, isAwaken ? 16 : 10);

    // 5. 持续粒子流
    this.spawnStream(cx, cy, palette, isAwaken ? 2400 : 1800);

    // 6. 故障效果
    this.glitchEffect(palette, 600);

    // 7. 镜头震动
    this.cameras.main.shake(800, isAwaken ? 0.02 : 0.012);
    this.cameras.main.flash(200, palette.rgb.r, palette.rgb.g, palette.rgb.b);

    // 8. 文字演出
    this.time.delayedCall(250, () => {
      this.spawnText(op, skill, palette, isAwaken);
    });

    // 9. 二次爆发（觉醒）
    if (isAwaken) {
      this.time.delayedCall(800, () => {
        this.spawnBurst(cx, cy, palette, 200);
        this.spawnRays(cx, cy, palette, 20);
        this.cameras.main.shake(400, 0.018);
      });
      this.time.delayedCall(1500, () => {
        this.spawnBurst(cx, cy, palette, 240);
        this.cameras.main.shake(300, 0.015);
      });
    }

    // 10. 结束淡出
    this.time.delayedCall(isAwaken ? 2600 : 2200, () => {
      this.fadeOut();
    });
  }

  // ===== 能量环 =====
  private spawnEnergyRings(cx: number, cy: number, palette: typeof PALETTE.cyan): void {
    for (let i = 0; i < 4; i++) {
      const ring = this.add.image(cx, cy, `ring_${skillPaletteKey(palette)}`);
      ring.setBlendMode(Phaser.BlendModes.ADD);
      ring.setScale(0.2);
      ring.setAlpha(0.9);
      this.fxLayer.add(ring);
      this.tweens.add({
        targets: ring,
        scale: 3 + i * 0.8,
        alpha: 0,
        duration: 800 + i * 150,
        delay: i * 80,
        ease: "Power2",
        onComplete: () => ring.destroy(),
      });
    }
  }

  // ===== 粒子爆发 =====
  private spawnBurst(cx: number, cy: number, palette: typeof PALETTE.cyan, count: number): void {
    const key = `particle_${skillPaletteKey(palette)}`;
    const emitter = this.add.particles(cx, cy, key, {
      speed: { min: 80, max: 480 },
      angle: { min: 0, max: 360 },
      lifespan: { min: 600, max: 1400 },
      scale: { start: 1.2, end: 0 },
      alpha: { start: 1, end: 0 },
      quantity: count,
      blendMode: "ADD",
      emitting: false,
      gravityY: 60,
    });
    emitter.explode(count);
    this.particleLayer.add(emitter);
    this.time.delayedCall(1600, () => emitter.destroy());

    // 白色核心爆发
    const core = this.add.particles(cx, cy, "particle_white", {
      speed: { min: 40, max: 200 },
      lifespan: 500,
      scale: { start: 1.5, end: 0 },
      quantity: 30,
      blendMode: "ADD",
      emitting: false,
    });
    core.explode(30);
    this.particleLayer.add(core);
    this.time.delayedCall(600, () => core.destroy());
  }

  // ===== 放射线 =====
  private spawnRays(cx: number, cy: number, palette: typeof PALETTE.cyan, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.2;
      const len = 400 + Math.random() * 300;
      const ex = cx + Math.cos(angle) * len;
      const ey = cy + Math.sin(angle) * len;
      const line = this.add.line(0, 0, cx, cy, ex, ey, 0xffffff, 0.9);
      line.setLineWidth(2);
      line.setBlendMode(Phaser.BlendModes.ADD);
      this.fxLayer.add(line);
      this.tweens.add({
        targets: line,
        alpha: 0,
        duration: 600,
        ease: "Power2",
        onComplete: () => line.destroy(),
      });
      // 沿射线飞行的粒子
      const streak = this.add.image(cx, cy, `streak_${skillPaletteKey(palette)}`);
      streak.setBlendMode(Phaser.BlendModes.ADD);
      streak.setAngle((angle * 180) / Math.PI);
      streak.setScale(1.2);
      this.fxLayer.add(streak);
      this.tweens.add({
        targets: streak,
        x: ex,
        y: ey,
        alpha: 0,
        duration: 500,
        ease: "Power1",
        onComplete: () => streak.destroy(),
      });
    }
  }

  // ===== 持续粒子流 =====
  private spawnStream(cx: number, cy: number, palette: typeof PALETTE.cyan, duration: number): void {
    const key = `particle_${skillPaletteKey(palette)}`;
    const emitter = this.add.particles(cx, cy, key, {
      speed: { min: 20, max: 100 },
      angle: { min: 0, max: 360 },
      lifespan: { min: 800, max: 1600 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 0.8, end: 0 },
      frequency: 30,
      blendMode: "ADD",
      gravityY: -20,
    });
    this.particleLayer.add(emitter);
    this.time.delayedCall(duration, () => {
      emitter.stop();
      this.time.delayedCall(1500, () => emitter.destroy());
    });
  }

  // ===== 故障效果 =====
  private glitchEffect(palette: typeof PALETTE.cyan, duration: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    let elapsed = 0;
    const interval = 40;
    const timer = this.time.addEvent({
      delay: interval,
      callback: () => {
        elapsed += interval;
        if (elapsed > duration) {
          this.glitchBar.clear();
          timer.remove();
          return;
        }
        this.glitchBar.clear();
        const bars = 4 + Math.floor(Math.random() * 4);
        for (let i = 0; i < bars; i++) {
          const y = Math.random() * h;
          const bh = 2 + Math.random() * 8;
          const offset = (Math.random() - 0.5) * 30;
          this.glitchBar.fillStyle(0xffffff, 0.3);
          this.glitchBar.fillRect(offset, y, w, bh);
          this.glitchBar.fillStyle(palette.rgb.r << 16, 0.2);
          this.glitchBar.fillRect(-offset, y, w, bh);
        }
      },
      repeat: -1,
    });
  }

  // ===== 文字演出 =====
  private spawnText(op: OperatorConfig, skill: SkillConfig, palette: typeof PALETTE.cyan, isAwaken: boolean): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // 上方：干员代号
    const opName = this.add.text(w / 2, h / 2 - 130, op.codename, {
      fontFamily: "Rajdhani, sans-serif",
      fontSize: "28px",
      color: "#ffffff",
      fontStyle: "bold",
    });
    opName.setOrigin(0.5);
    opName.setAlpha(0);
    opName.setLetterSpacing(8);
    this.textLayer.add(opName);
    this.tweens.add({
      targets: opName,
      alpha: 0.8,
      y: h / 2 - 140,
      duration: 400,
      ease: "Power2",
    });

    // 主技能名（巨大）
    const skillName = this.add.text(w / 2, h / 2 - 30, skill.name, {
      fontFamily: "Noto Sans SC, sans-serif",
      fontSize: isAwaken ? "92px" : "76px",
      color: palette.hex,
      fontStyle: "bold",
    });
    skillName.setOrigin(0.5);
    skillName.setAlpha(0);
    skillName.setScale(0.3);
    skillName.setShadow(0, 0, palette.glow, 24, true, true);
    this.textLayer.add(skillName);
    this.tweens.add({
      targets: skillName,
      alpha: 1,
      scale: 1,
      duration: 500,
      ease: "Back.out",
    });

    // 英文名
    const enName = this.add.text(w / 2, h / 2 + 30, skill.nameEn, {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "16px",
      color: palette.hex,
      fontStyle: "bold",
    });
    enName.setOrigin(0.5);
    enName.setAlpha(0);
    enName.setLetterSpacing(6);
    this.textLayer.add(enName);
    this.tweens.add({
      targets: enName,
      alpha: 0.7,
      duration: 600,
      delay: 200,
      ease: "Power2",
    });

    // 装饰线
    const lineLeft = this.add.line(0, 0, w / 2 - 200, h / 2 + 60, w / 2 - 30, h / 2 + 60, palette.rgb.r << 16 | palette.rgb.g << 8 | palette.rgb.b, 1);
    lineLeft.setLineWidth(2);
    lineLeft.setAlpha(0);
    const lineRight = this.add.line(0, 0, w / 2 + 30, h / 2 + 60, w / 2 + 200, h / 2 + 60, palette.rgb.r << 16 | palette.rgb.g << 8 | palette.rgb.b, 1);
    lineRight.setLineWidth(2);
    lineRight.setAlpha(0);
    this.textLayer.add(lineLeft);
    this.textLayer.add(lineRight);
    this.tweens.add({ targets: [lineLeft, lineRight], alpha: 0.8, duration: 400, delay: 300 });

    // 标语
    const tagline = this.add.text(w / 2, h / 2 + 90, skill.tagline, {
      fontFamily: "Noto Sans SC, sans-serif",
      fontSize: "22px",
      color: "#ffffff",
      fontStyle: "bold",
    });
    tagline.setOrigin(0.5);
    tagline.setAlpha(0);
    tagline.setLetterSpacing(4);
    this.textLayer.add(tagline);
    this.tweens.add({
      targets: tagline,
      alpha: 0.9,
      duration: 500,
      delay: 500,
      ease: "Power2",
    });

    // 觉醒标识
    if (isAwaken) {
      const awaken = this.add.text(w / 2, h / 2 - 90, "★ AWAKENING ★", {
        fontFamily: "Orbitron, sans-serif",
        fontSize: "14px",
        color: "#ffd166",
        fontStyle: "bold",
      });
      awaken.setOrigin(0.5);
      awaken.setAlpha(0);
      awaken.setLetterSpacing(8);
      this.textLayer.add(awaken);
      this.tweens.add({
        targets: awaken,
        alpha: 1,
        duration: 400,
        delay: 600,
      });
      // 觉醒光柱
      const beam = this.add.rectangle(w / 2, h / 2, 6, h, 0xffd166, 0.6);
      beam.setBlendMode(Phaser.BlendModes.ADD);
      beam.setAlpha(0);
      this.textLayer.add(beam);
      this.tweens.add({
        targets: beam,
        alpha: 0.4,
        duration: 200,
        yoyo: true,
        repeat: 3,
        onComplete: () => beam.destroy(),
      });
    }

    // 角标数据流
    this.spawnCornerData(palette);
  }

  private spawnCornerData(palette: typeof PALETTE.cyan): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const lines = [
      `> SKILL.INIT`,
      `> CHARGE: 100%`,
      `> PALETTE: ${palette.hex}`,
      `> STATUS: ACTIVE`,
      `> SYNC: OK`,
    ];
    const txt = this.add.text(40, 40, lines.join("\n"), {
      fontFamily: "JetBrains Mono, monospace",
      fontSize: "11px",
      color: palette.hex,
    });
    txt.setAlpha(0);
    this.textLayer.add(txt);
    this.tweens.add({
      targets: txt,
      alpha: 0.7,
      duration: 300,
      delay: 400,
    });

    const txt2 = this.add.text(w - 40, h - 40, "// SYS.CINEMATIC\n// FRAME: LOCKED\n// CAM: CLOSEUP", {
      fontFamily: "JetBrains Mono, monospace",
      fontSize: "11px",
      color: palette.hex,
    });
    txt2.setOrigin(1, 1);
    txt2.setAlpha(0);
    this.textLayer.add(txt2);
    this.tweens.add({
      targets: txt2,
      alpha: 0.7,
      duration: 300,
      delay: 500,
    });
  }

  // ===== 淡出 =====
  private fadeOut(): void {
    this.tweens.add({
      targets: this.overlay,
      alpha: 0,
      duration: 400,
    });
    this.textLayer.list.forEach((obj) => {
      this.tweens.add({
        targets: obj,
        alpha: 0,
        y: typeof (obj as Phaser.GameObjects.Text).y === "number" ? (obj as Phaser.GameObjects.Text).y + 20 : undefined,
        duration: 400,
        onComplete: () => obj.destroy(),
      });
    });
  }

  private stopCinematic(): void {
    this.active = false;
    // 清理残留粒子
    this.particleLayer.list.forEach((obj) => {
      this.tweens.add({
        targets: obj,
        alpha: 0,
        duration: 300,
        onComplete: () => obj.destroy(),
      });
    });
    this.fxLayer.list.forEach((obj) => {
      this.tweens.add({
        targets: obj,
        alpha: 0,
        duration: 300,
        onComplete: () => obj.destroy(),
      });
    });
    this.glitchBar.clear();
  }
}

function skillPaletteKey(palette: typeof PALETTE.cyan): string {
  // 反查 palette key
  const entry = Object.entries(PALETTE).find(([, v]) => v === palette);
  return entry ? entry[0] : "cyan";
}
