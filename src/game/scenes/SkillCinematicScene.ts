import Phaser from "phaser";
import { useGameStore } from "@/store/useGameStore";
import { PALETTE } from "../palette";
import type { CinematicPalette, OperatorConfig, SkillConfig, SkillRange } from "@/game/types";

// ===== 技能演出覆盖层：按 range 差异化的电影级特效 =====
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

    this.overlay = this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0);
    this.overlay.setDepth(0);

    this.particleLayer = this.add.container(0, 0);
    this.particleLayer.setDepth(10);
    this.fxLayer = this.add.container(0, 0);
    this.fxLayer.setDepth(20);
    this.textLayer = this.add.container(0, 0);
    this.textLayer.setDepth(30);

    this.vignette = this.add.graphics();
    this.vignette.setDepth(40);
    this.drawVignette(w, h);
    this.glitchBar = this.add.graphics();
    this.glitchBar.setDepth(50);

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

  // ===== 主演出入口（保持签名不变） =====
  private playCinematic(skill: SkillConfig, op: OperatorConfig): void {
    if (this.active) return;
    this.active = true;
    const w = this.scale.width;
    const h = this.scale.height;
    const cx = w / 2;
    const cy = h / 2;
    const palette = PALETTE[skill.palette as CinematicPalette];
    const isAwaken = skill.type === "awakening";

    // 遮罩淡入
    this.tweens.add({ targets: this.overlay, alpha: 0.55, duration: 150, ease: "Power2" });

    // 共通元素：能量环 + 故障 + 镜头
    this.spawnEnergyRings(cx, cy, palette);
    this.glitchEffect(palette, 600);
    this.cameras.main.shake(800, isAwaken ? 0.02 : 0.012);
    this.cameras.main.flash(200, palette.rgb.r, palette.rgb.g, palette.rgb.b);

    // ★ 按 range 分支生成形态化特效
    this.spawnByRange(skill.range, cx, cy, palette, isAwaken);

    // 文字演出
    this.time.delayedCall(250, () => this.spawnText(op, skill, palette, isAwaken));

    // 觉醒二次爆发
    if (isAwaken) {
      this.time.delayedCall(800, () => {
        this.spawnByRange(skill.range, cx, cy, palette, true);
        this.cameras.main.shake(400, 0.018);
      });
    }

    // v3：演出时长按 range 分层（快技能短，aoe/觉醒长）
    const durationByRange: Record<SkillRange, number> = {
      self: 1500,
      line: 1700,
      fan: 2000,
      cross: 2200,
      aoe: 2400,
    };
    const baseDuration = durationByRange[skill.range];
    const totalDuration = isAwaken ? baseDuration + 600 : baseDuration;

    // 结束淡出
    this.time.delayedCall(totalDuration, () => this.fadeOut());
  }

  // ===== ★ 按 range 调度不同形态 =====
  private spawnByRange(range: SkillRange, cx: number, cy: number, palette: typeof PALETTE.cyan, isAwaken: boolean): void {
    switch (range) {
      case "self":
        this.formSelf(cx, cy, palette, isAwaken);
        break;
      case "cross":
        this.formCross(cx, cy, palette, isAwaken);
        break;
      case "aoe":
        this.formAoe(cx, cy, palette, isAwaken);
        break;
      case "line":
        this.formLine(cx, cy, palette, isAwaken);
        break;
      case "fan":
        this.formFan(cx, cy, palette, isAwaken);
        break;
      default:
        this.formAoe(cx, cy, palette, isAwaken);
    }
  }

  // ===== 形态 1: self — 环绕护盾爆发（医疗/自身增益） =====
  private formSelf(cx: number, cy: number, palette: typeof PALETTE.cyan, isAwaken: boolean): void {
    // 多层旋转护盾环
    for (let i = 0; i < 3; i++) {
      const ring = this.add.image(cx, cy, `ring_${skillPaletteKey(palette)}`);
      ring.setBlendMode(Phaser.BlendModes.ADD);
      ring.setScale(0.3);
      this.fxLayer.add(ring);
      this.tweens.add({
        targets: ring,
        scale: 2.2 + i * 0.4,
        angle: i % 2 === 0 ? 180 : -180,
        alpha: { from: 0.9, to: 0 },
        duration: 1200 + i * 200,
        ease: "Power2",
        onComplete: () => ring.destroy(),
      });
    }
    // 向内汇聚粒子（治疗感）
    const inward = this.add.particles(cx, cy, `particle_${skillPaletteKey(palette)}`, {
      speed: { min: 200, max: 400 },
      angle: { min: 0, max: 360 },
      lifespan: 1000,
      scale: { start: 0.6, end: 0 },
      alpha: { start: 0.8, end: 0 },
      quantity: isAwaken ? 120 : 70,
      blendMode: "ADD",
      emitting: false,
      gravityY: 0,
      radial: true,
    });
    // 反向：粒子从外向内
    inward.setParticleSpeed(-300);
    inward.explode(isAwaken ? 120 : 70);
    this.particleLayer.add(inward);
    this.time.delayedCall(1200, () => inward.destroy());

    // 中心十字光（医疗标识）
    const cross = this.add.graphics();
    cross.lineStyle(6, 0xffffff, 0.9);
    cross.lineBetween(cx, cy - 40, cx, cy + 40);
    cross.lineBetween(cx - 40, cy, cx + 40, cy);
    cross.setBlendMode(Phaser.BlendModes.ADD);
    this.fxLayer.add(cross);
    this.tweens.add({
      targets: cross,
      alpha: { from: 1, to: 0 },
      scale: { from: 0.5, to: 1.5 },
      duration: 700,
      ease: "Power2",
      onComplete: () => cross.destroy(),
    });
  }

  // ===== 形态 2: cross — 十字贯穿光柱 =====
  private formCross(cx: number, cy: number, palette: typeof PALETTE.cyan, isAwaken: boolean): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const len = Math.max(w, h);
    // 四向光柱
    const dirs = [
      { x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 },
    ];
    dirs.forEach((d, i) => {
      const beam = this.add.rectangle(cx, cy, d.x !== 0 ? len : 14, d.y !== 0 ? len : 14, 0xffffff, 0);
      beam.setBlendMode(Phaser.BlendModes.ADD);
      this.fxLayer.add(beam);
      this.tweens.add({
        targets: beam,
        alpha: 0.85,
        duration: 150,
        delay: i * 40,
        yoyo: true,
        hold: 200,
        onComplete: () => beam.destroy(),
      });
      // 沿光柱飞行的粒子流
      const ex = cx + d.x * len;
      const ey = cy + d.y * len;
      const streak = this.add.image(cx, cy, `streak_${skillPaletteKey(palette)}`);
      streak.setBlendMode(Phaser.BlendModes.ADD);
      streak.setAngle((Math.atan2(d.y, d.x) * 180) / Math.PI);
      streak.setScale(2.5, 1);
      this.fxLayer.add(streak);
      this.tweens.add({
        targets: streak,
        x: ex, y: ey,
        alpha: 0,
        duration: 600,
        delay: i * 40,
        ease: "Power1",
        onComplete: () => streak.destroy(),
      });
    });
    // 中心爆发
    this.spawnBurst(cx, cy, palette, isAwaken ? 150 : 90);
    // 十字交点光环
    const node = this.add.image(cx, cy, `ring_${skillPaletteKey(palette)}`);
    node.setBlendMode(Phaser.BlendModes.ADD);
    node.setScale(0.2);
    this.fxLayer.add(node);
    this.tweens.add({
      targets: node,
      scale: 2.5,
      alpha: { from: 1, to: 0 },
      duration: 900,
      ease: "Power2",
      onComplete: () => node.destroy(),
    });
  }

  // ===== 形态 3: aoe — 球形冲击波（最接近 v1 默认形态） =====
  private formAoe(cx: number, cy: number, palette: typeof PALETTE.cyan, isAwaken: boolean): void {
    this.spawnBurst(cx, cy, palette, isAwaken ? 320 : 180);
    this.spawnRays(cx, cy, palette, isAwaken ? 16 : 10);
    this.spawnStream(cx, cy, palette, isAwaken ? 2400 : 1800);
    // 冲击波环（多层扩散）
    for (let i = 0; i < 3; i++) {
      const shock = this.add.image(cx, cy, `ring_${skillPaletteKey(palette)}`);
      shock.setBlendMode(Phaser.BlendModes.ADD);
      shock.setScale(0.2);
      this.fxLayer.add(shock);
      this.tweens.add({
        targets: shock,
        scale: 4 + i,
        alpha: { from: 0.9, to: 0 },
        duration: 1000,
        delay: i * 150,
        ease: "Power2",
        onComplete: () => shock.destroy(),
      });
    }
  }

  // ===== 形态 4: line — 横向贯穿光束（狙击/穿透） =====
  private formLine(cx: number, cy: number, palette: typeof PALETTE.cyan, isAwaken: boolean): void {
    const w = this.scale.width;
    // 主光束：从左到右贯穿
    const beam = this.add.rectangle(cx, cy, w * 1.5, 8, 0xffffff, 0);
    beam.setBlendMode(Phaser.BlendModes.ADD);
    this.fxLayer.add(beam);
    this.tweens.add({
      targets: beam,
      alpha: 1,
      duration: 100,
      yoyo: true,
      hold: 200,
      onComplete: () => beam.destroy(),
    });
    // 光束辉光带
    const glow = this.add.rectangle(cx, cy, w * 1.5, 40, (palette.rgb.r << 16) | (palette.rgb.g << 8) | palette.rgb.b, 0);
    glow.setBlendMode(Phaser.BlendModes.ADD);
    this.fxLayer.add(glow);
    this.tweens.add({
      targets: glow,
      alpha: 0.5,
      duration: 150,
      yoyo: true,
      hold: 150,
      onComplete: () => glow.destroy(),
    });
    // 沿光束高速飞行粒子
    for (let i = 0; i < (isAwaken ? 30 : 18); i++) {
      const px = -100 + Math.random() * 200;
      const py = cy + (Math.random() - 0.5) * 20;
      const p = this.add.image(px, py, `particle_${skillPaletteKey(palette)}`);
      p.setBlendMode(Phaser.BlendModes.ADD);
      p.setScale(0.8);
      this.fxLayer.add(p);
      this.tweens.add({
        targets: p,
        x: w + 100,
        alpha: { from: 1, to: 0 },
        duration: 500 + Math.random() * 200,
        delay: i * 20,
        ease: "Power1",
        onComplete: () => p.destroy(),
      });
    }
    // 起点爆裂
    this.spawnBurst(cx, cy, palette, 60);
    // 残影刻度线
    for (let i = 0; i < 5; i++) {
      const tick = this.add.line(0, 0, cx + (i - 2) * 80, cy - 30, cx + (i - 2) * 80, cy + 30, 0xffffff, 0.6);
      tick.setLineWidth(2);
      tick.setBlendMode(Phaser.BlendModes.ADD);
      this.fxLayer.add(tick);
      this.tweens.add({
        targets: tick,
        alpha: 0,
        duration: 400,
        delay: i * 60,
        onComplete: () => tick.destroy(),
      });
    }
  }

  // ===== 形态 5: fan — 扇形羽刃（近卫/扇形法术） =====
  private formFan(cx: number, cy: number, palette: typeof PALETTE.cyan, isAwaken: boolean): void {
    // 扇形角度：向上 120°
    const fanAngle = Math.PI * 2 / 3; // 120°
    const bladeCount = isAwaken ? 18 : 12;
    for (let i = 0; i < bladeCount; i++) {
      const t = i / (bladeCount - 1);
      const angle = -Math.PI / 2 + (t - 0.5) * fanAngle; // 从上方向两侧展开
      const len = 320 + Math.random() * 80;
      const ex = cx + Math.cos(angle) * len;
      const ey = cy + Math.sin(angle) * len;
      // 羽刃：长条粒子
      const blade = this.add.image(cx, cy, `streak_${skillPaletteKey(palette)}`);
      blade.setBlendMode(Phaser.BlendModes.ADD);
      blade.setAngle((angle * 180) / Math.PI);
      blade.setScale(1.6, 1.5);
      blade.setOrigin(0, 0.5);
      this.fxLayer.add(blade);
      this.tweens.add({
        targets: blade,
        x: ex,
        y: ey,
        alpha: { from: 1, to: 0 },
        duration: 600,
        delay: i * 25,
        ease: "Power1",
        onComplete: () => blade.destroy(),
      });
    }
    // 扇形填充光
    const fan = this.add.graphics();
    fan.fillStyle((palette.rgb.r << 16) | (palette.rgb.g << 8) | palette.rgb.b, 0.25);
    fan.beginPath();
    fan.moveTo(cx, cy);
    fan.arc(cx, cy, 280, -Math.PI / 2 - fanAngle / 2, -Math.PI / 2 + fanAngle / 2);
    fan.closePath();
    fan.fillPath();
    fan.setBlendMode(Phaser.BlendModes.ADD);
    this.fxLayer.add(fan);
    this.tweens.add({
      targets: fan,
      alpha: 0,
      scale: { from: 0.6, to: 1.2 },
      duration: 700,
      ease: "Power2",
      onComplete: () => fan.destroy(),
    });
    // 扇形边缘描边
    const edge = this.add.graphics();
    edge.lineStyle(3, (palette.rgb.r << 16) | (palette.rgb.g << 8) | palette.rgb.b, 0.9);
    edge.beginPath();
    edge.moveTo(cx, cy);
    edge.arc(cx, cy, 280, -Math.PI / 2 - fanAngle / 2, -Math.PI / 2 + fanAngle / 2);
    edge.closePath();
    edge.strokePath();
    edge.setBlendMode(Phaser.BlendModes.ADD);
    this.fxLayer.add(edge);
    this.tweens.add({
      targets: edge,
      alpha: 0,
      duration: 600,
      onComplete: () => edge.destroy(),
    });
    // 中心爆裂
    this.spawnBurst(cx, cy, palette, 80);
  }

  // ===== 通用粒子爆发 =====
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
      const streak = this.add.image(cx, cy, `streak_${skillPaletteKey(palette)}`);
      streak.setBlendMode(Phaser.BlendModes.ADD);
      streak.setAngle((angle * 180) / Math.PI);
      streak.setScale(1.2);
      this.fxLayer.add(streak);
      this.tweens.add({
        targets: streak,
        x: ex, y: ey,
        alpha: 0,
        duration: 500,
        ease: "Power1",
        onComplete: () => streak.destroy(),
      });
    }
  }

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

  // ===== 能量环（共通） =====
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
    this.tweens.add({ targets: opName, alpha: 0.8, y: h / 2 - 140, duration: 400, ease: "Power2" });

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
    this.tweens.add({ targets: skillName, alpha: 1, scale: 1, duration: 500, ease: "Back.out" });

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
    this.tweens.add({ targets: enName, alpha: 0.7, duration: 600, delay: 200, ease: "Power2" });

    const lineColor = (palette.rgb.r << 16) | (palette.rgb.g << 8) | palette.rgb.b;
    const lineLeft = this.add.line(0, 0, w / 2 - 200, h / 2 + 60, w / 2 - 30, h / 2 + 60, lineColor, 1);
    lineLeft.setLineWidth(2);
    lineLeft.setAlpha(0);
    const lineRight = this.add.line(0, 0, w / 2 + 30, h / 2 + 60, w / 2 + 200, h / 2 + 60, lineColor, 1);
    lineRight.setLineWidth(2);
    lineRight.setAlpha(0);
    this.textLayer.add(lineLeft);
    this.textLayer.add(lineRight);
    this.tweens.add({ targets: [lineLeft, lineRight], alpha: 0.8, duration: 400, delay: 300 });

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
    this.tweens.add({ targets: tagline, alpha: 0.9, duration: 500, delay: 500, ease: "Power2" });

    // ★ 范围标识（新增：让玩家知道这是什么形态）
    const rangeLabel: Record<SkillRange, string> = {
      self: "RANGE · 自身",
      cross: "RANGE · 十字",
      aoe: "RANGE · 范围",
      line: "RANGE · 直线",
      fan: "RANGE · 扇形",
    };
    const rangeTxt = this.add.text(w / 2, h / 2 + 120, rangeLabel[skill.range], {
      fontFamily: "JetBrains Mono, monospace",
      fontSize: "11px",
      color: palette.hex,
    });
    rangeTxt.setOrigin(0.5);
    rangeTxt.setAlpha(0);
    rangeTxt.setLetterSpacing(3);
    this.textLayer.add(rangeTxt);
    this.tweens.add({ targets: rangeTxt, alpha: 0.6, duration: 400, delay: 600 });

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
      this.tweens.add({ targets: awaken, alpha: 1, duration: 400, delay: 600 });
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
    this.tweens.add({ targets: txt, alpha: 0.7, duration: 300, delay: 400 });

    const txt2 = this.add.text(w - 40, h - 40, "// SYS.CINEMATIC\n// FRAME: LOCKED\n// CAM: CLOSEUP", {
      fontFamily: "JetBrains Mono, monospace",
      fontSize: "11px",
      color: palette.hex,
    });
    txt2.setOrigin(1, 1);
    txt2.setAlpha(0);
    this.textLayer.add(txt2);
    this.tweens.add({ targets: txt2, alpha: 0.7, duration: 300, delay: 500 });
  }

  private fadeOut(): void {
    this.tweens.add({ targets: this.overlay, alpha: 0, duration: 400 });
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
    this.particleLayer.list.forEach((obj) => {
      this.tweens.add({ targets: obj, alpha: 0, duration: 300, onComplete: () => obj.destroy() });
    });
    this.fxLayer.list.forEach((obj) => {
      this.tweens.add({ targets: obj, alpha: 0, duration: 300, onComplete: () => obj.destroy() });
    });
    this.glitchBar.clear();
  }
}

function skillPaletteKey(palette: typeof PALETTE.cyan): string {
  const entry = Object.entries(PALETTE).find(([, v]) => v === palette);
  return entry ? entry[0] : "cyan";
}
