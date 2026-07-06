import Phaser from "phaser";
import { STAGE } from "../data/stage";
import { useGameStore } from "@/store/useGameStore";
import type { EnemyRuntime } from "@/store/useGameStore";
import type { RuntimeOperator } from "@/game/types";
import type { EnemySpawn } from "@/game/types";
import { hexToRgb } from "../palette";
import { ParticlePool } from "../ParticlePool";

const CELL = 56; // 单元格像素
const GRID_W = STAGE.gridSize.cols * CELL;
const GRID_H = STAGE.gridSize.rows * CELL;

interface EnemySprite {
  spawn: EnemySpawn;
  sprite: Phaser.GameObjects.Container;
  hpBar: Phaser.GameObjects.Graphics;
  pathProgress: number; // 0~1
  alive: boolean;
  hp: number;
  slowUntil: number;
}

interface OperatorSprite {
  rt: RuntimeOperator;
  container: Phaser.GameObjects.Container;
  attackCd: number;
  energyGainCd: number;
}

export class BattleScene extends Phaser.Scene {
  private gridLayer!: Phaser.GameObjects.Container;
  private entityLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private cellMap: Map<string, Phaser.GameObjects.Image> = new Map();
  private enemies: EnemySprite[] = [];
  private operators: OperatorSprite[] = [];
  private waveTimer: Phaser.Time.TimerEvent | null = null;
  private spawnQueue: EnemySpawn[] = [];
  private objectiveHp = 10;
  private objectiveText!: Phaser.GameObjects.Text;
  private deployPreview: Phaser.GameObjects.Image | null = null;
  private rangePreview: Phaser.GameObjects.Graphics | null = null;
  private timeAccum = 0;
  private scanlineGfx!: Phaser.GameObjects.Graphics;
  private bgParticles!: Phaser.GameObjects.Particles.ParticleEmitter;
  private particlePool!: ParticlePool; // v2-05 粒子池
  // v16：FPS 监控 + 自适应质量
  private fpsText!: Phaser.GameObjects.Text;
  private fpsSampleAccum = 0;
  private qualityLevel: "high" | "medium" | "low" = "high";

  constructor() {
    super("BattleScene");
  }

  create(): void {
    const store = useGameStore.getState();

    // 世界尺寸
    this.cameras.main.setBackgroundColor("#05070f");
    this.cameras.main.centerOn(GRID_W / 2, GRID_H / 2 + 40);

    this.createBackground();
    this.createGrid();
    this.createEntityLayer();
    this.createFxLayer();
    this.createObjective();

    // 输入：部署干员
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      this.handleDeploy(pointer);
    });
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      this.handleHover(pointer);
    });

    // 滚轮缩放（自由视角）
    this.input.on("wheel", (_p: Phaser.Input.Pointer, _o: unknown, _dx: number, dy: number) => {
      const cam = this.cameras.main;
      const newZoom = Phaser.Math.Clamp(cam.zoom - dy * 0.001, 0.5, 3);
      cam.setZoom(newZoom);
    });

    // 旋转控制（自由视角下拖拽）
    this.cameras.main.setRotation(0);

    // v2-03：开局准备倒计时 3 秒后再开始第一波
    store.addLog("system", "战斗准备 · 3 秒后敌方推进");
    this.time.delayedCall(3000, () => {
      if (useGameStore.getState().battleEnded) return;
      this.startNextWave();
    });

    // 同步初始状态
    store.setWave(1, STAGE.waves.length, true);
    store.addLog("system", "战斗开始 · 残烬走廊");
    store.startBattle();

    // 监听视角变化
    useGameStore.subscribe((s, prev) => {
      if (s.cameraView !== prev.cameraView) this.applyCameraView(s.cameraView);
      if (s.cameraRotation !== prev.cameraRotation && s.cameraView === "free") {
        this.tweens.add({
          targets: this.cameras.main,
          rotation: s.cameraRotation,
          duration: 400,
          ease: "Power2",
        });
      }
      if (s.battlePaused !== prev.battlePaused) {
        if (s.battlePaused) {
          this.scene.pause();
        } else {
          this.scene.resume();
        }
      }
      if (s.battleSpeed !== prev.battleSpeed) {
        this.time.timeScale = s.battleSpeed;
      }
      // v19：响应设置变更
      if (s.settings.showFps !== prev.settings.showFps) {
        this.fpsText.setVisible(s.settings.showFps);
      }
      if (s.settings.scanline !== prev.settings.scanline) {
        this.scanlineGfx.setVisible(s.settings.scanline);
      }
      if (s.settings.particleQuality !== prev.settings.particleQuality) {
        // 非 auto 时强制覆盖质量等级
        const q = s.settings.particleQuality;
        if (q !== "auto") {
          this.qualityLevel = q;
          const freq = q === "high" ? 200 : q === "medium" ? 400 : 800;
          this.bgParticles.setFrequency(freq);
        }
      }
    });
  }

  update(_time: number, deltaMs: number): void {
    const store = useGameStore.getState();
    if (store.battlePaused || store.battleEnded) return;
    if (store.cinematicActive) return;

    const dt = (deltaMs / 1000) * store.battleSpeed;
    this.timeAccum += dt;

    // v2-03：准备倒计时同步到 store
    if (store.prepTimer > 0) {
      store.setPrepTimer(store.prepTimer - dt);
    }

    this.updateEnemies(dt);
    this.updateOperators(dt);
    this.updateObjective();
    this.syncStore();
    this.updateScanline();
    this.updateFps(dt);
  }

  // v16：FPS 采样 + 自适应质量等级
  private updateFps(dt: number): void {
    this.fpsSampleAccum += dt;
    if (this.fpsSampleAccum < 0.5) return;
    this.fpsSampleAccum = 0;
    const fps = Math.round(this.game.loop.actualFps);
    const color =
      this.qualityLevel === "high" ? "#22d3a6" : this.qualityLevel === "medium" ? "#ffd166" : "#ff2e63";
    this.fpsText.setText(`FPS ${fps} · Q:${this.qualityLevel.toUpperCase()}`);
    this.fpsText.setColor(color);

    // v19：用户手动指定质量时不自动调整
    const setting = useGameStore.getState().settings.particleQuality;
    if (setting !== "auto") {
      this.qualityLevel = setting;
      return;
    }
    const prev = this.qualityLevel;
    if (fps >= 50) this.qualityLevel = "high";
    else if (fps >= 35) this.qualityLevel = "medium";
    else this.qualityLevel = "low";

    // 质量变化时调整背景粒子频率
    if (prev !== this.qualityLevel) {
      const freq = this.qualityLevel === "high" ? 200 : this.qualityLevel === "medium" ? 400 : 800;
      this.bgParticles.setFrequency(freq);
    }
  }

  // v16：粒子数量按质量等级缩放
  private pq(count: number): number {
    const scale = this.qualityLevel === "high" ? 1 : this.qualityLevel === "medium" ? 0.6 : 0.3;
    return Math.max(4, Math.ceil(count * scale));
  }

  // v19：受设置控制的屏幕震动
  private shake(duration: number, intensity: number): void {
    if (!useGameStore.getState().settings.screenShake) return;
    this.cameras.main.shake(duration, intensity);
  }

  // ===== 背景 =====
  private createBackground(): void {
    // 暗黑径向渐变 + 网格
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0a0e1a, 0x0a0e1a, 0x05070f, 0x05070f, 1);
    bg.fillRect(-200, -200, GRID_W + 400, GRID_H + 400);

    // 远景网格
    const grid = this.add.graphics();
    grid.lineStyle(1, 0x00d4ff, 0.06);
    for (let x = -100; x < GRID_W + 100; x += 32) {
      grid.lineBetween(x, -100, x, GRID_H + 100);
    }
    for (let y = -100; y < GRID_H + 100; y += 32) {
      grid.lineBetween(-100, y, GRID_W + 100, y);
    }

    // 背景漂浮粒子
    this.bgParticles = this.add.particles(0, 0, "particle_cyan", {
      x: { min: 0, max: GRID_W },
      y: { min: 0, max: GRID_H },
      lifespan: 4000,
      speed: { min: 5, max: 15 },
      angle: { min: 220, max: 320 },
      scale: { start: 0.3, end: 0 },
      alpha: { start: 0.4, end: 0 },
      frequency: 200,
      blendMode: "ADD",
    });
    this.bgParticles.setDepth(-10);
  }

  // ===== 网格 =====
  private createGrid(): void {
    this.gridLayer = this.add.container(0, 0);
    this.gridLayer.setDepth(0);

    STAGE.cells.forEach((cell) => {
      const px = cell.x * CELL;
      const py = cell.y * CELL;
      const texture =
        cell.type === "deploy"
          ? "cell_deploy"
          : cell.type === "objective"
          ? "cell_objective"
          : cell.type === "path"
          ? "cell_path"
          : cell.type === "block"
          ? "cell_block"
          : null;
      if (!texture) return;
      const img = this.add.image(px + CELL / 2, py + CELL / 2, texture);
      img.setInteractive(
        new Phaser.Geom.Rectangle(0, 0, CELL, CELL),
        Phaser.Geom.Rectangle.Contains
      );
      img.setData("cell", cell);
      this.gridLayer.add(img);
      this.cellMap.set(`${cell.x},${cell.y}`, img);
    });

    // 路径方向箭头
    STAGE.enemyPath.forEach((p, i) => {
      if (i === STAGE.enemyPath.length - 1) return;
      const px = p.x * CELL + CELL / 2;
      const py = p.y * CELL + CELL / 2;
      const arrow = this.add.image(px, py, "icon_attack");
      arrow.setAngle(90);
      arrow.setAlpha(0.25);
      arrow.setScale(0.7);
      this.gridLayer.add(arrow);
    });

    // v9：路径流光（沿路径循环流动的发光点）
    this.createPathFlow();
  }

  // v9：路径流光粒子
  private createPathFlow(): void {
    const flowCount = 3;
    for (let i = 0; i < flowCount; i++) {
      const dot = this.add.image(0, 0, "particle_magenta");
      dot.setBlendMode(Phaser.BlendModes.ADD);
      dot.setScale(0.6);
      dot.setAlpha(0.7);
      this.gridLayer.add(dot);
      // 沿路径循环 tween
      const path = STAGE.enemyPath;
      const segCount = path.length - 1;
      const tween = this.tweens.add({
        targets: dot,
        repeat: -1,
        duration: 4000,
        delay: (i * 4000) / flowCount,
        ease: "Linear",
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        onUpdate: (_t) => {
          const progress = (tween.elapsed / tween.totalDuration) % 1;
          const segFloat = progress * segCount;
          const segIdx = Math.floor(segFloat);
          const segT = segFloat - segIdx;
          const p0 = path[segIdx];
          const p1 = path[Math.min(segIdx + 1, segCount)];
          dot.setPosition(
            (p0.x + (p1.x - p0.x) * segT) * CELL + CELL / 2,
            (p0.y + (p1.y - p0.y) * segT) * CELL + CELL / 2
          );
        },
      });
      void tween;
    }
  }

  private createEntityLayer(): void {
    this.entityLayer = this.add.container(0, 0);
    this.entityLayer.setDepth(10);
  }

  private createFxLayer(): void {
    this.fxLayer = this.add.container(0, 0);
    this.fxLayer.setDepth(20);

    this.scanlineGfx = this.add.graphics();
    this.scanlineGfx.setDepth(30);
    this.scanlineGfx.fillStyle(0x00d4ff, 0.15);
    this.scanlineGfx.fillRect(0, 0, GRID_W, 2);

    // v2-05：初始化粒子池
    this.particlePool = new ParticlePool(this, this.fxLayer);

    // v16：FPS 监控文本（固定屏幕左下角）
    this.fpsText = this.add.text(8, 8, "FPS 60", {
      fontFamily: "Rajdhani, sans-serif",
      fontSize: "11px",
      color: "#22d3a6",
    });
    this.fpsText.setScrollFactor(0);
    this.fpsText.setDepth(200);
  }

  private updateScanline(): void {
    const y = (this.timeAccum * 80) % (GRID_H + 40);
    this.scanlineGfx.setPosition(0, y - 20);
  }

  private createObjective(): void {
    const last = STAGE.enemyPath[STAGE.enemyPath.length - 1];
    const px = last.x * CELL + CELL / 2;
    const py = last.y * CELL + CELL / 2;
    // 防御目标光环
    const ring = this.add.image(px, py, "ring_gold");
    ring.setScale(1.2);
    ring.setAlpha(0.8);
    this.tweens.add({
      targets: ring,
      scale: 1.5,
      alpha: 0.3,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });
    this.gridLayer.add(ring);

    this.objectiveText = this.add.text(px, py - 4, "10", {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "20px",
      color: "#ffd166",
      fontStyle: "bold",
    });
    this.objectiveText.setOrigin(0.5);
    this.gridLayer.add(this.objectiveText);
  }

  // ===== 视角控制 =====
  private applyCameraView(view: string): void {
    const cam = this.cameras.main;
    switch (view) {
      case "tactical":
        this.tweens.add({
          targets: cam,
          zoom: 1,
          rotation: 0,
          scrollX: GRID_W / 2 - cam.width / 2,
          scrollY: GRID_H / 2 - cam.height / 2 + 40,
          duration: 600,
          ease: "Power2",
        });
        break;
      case "isometric":
        this.tweens.add({
          targets: cam,
          zoom: 0.85,
          rotation: -0.35,
          duration: 600,
          ease: "Power2",
        });
        break;
      case "closeup":
        this.tweens.add({
          targets: cam,
          zoom: 1.8,
          rotation: 0,
          duration: 600,
          ease: "Power2",
        });
        break;
      case "free":
        this.tweens.add({
          targets: cam,
          zoom: 1,
          duration: 400,
          ease: "Power2",
        });
        break;
    }
  }

  // ===== 部署干员 =====
  private handleHover(pointer: Phaser.Input.Pointer): void {
    const store = useGameStore.getState();
    if (!store.selectedOperator || store.cinematicActive) {
      this.clearPreview();
      return;
    }
    const cell = this.cellAt(pointer);
    if (!cell || cell.type !== "deploy") {
      this.clearPreview();
      return;
    }
    // 已被占用？
    if (this.operators.some((o) => o.rt.gridX === cell.x && o.rt.gridY === cell.y)) {
      this.clearPreview();
      return;
    }
    this.showPreview(cell);
  }

  private handleDeploy(pointer: Phaser.Input.Pointer): void {
    const store = useGameStore.getState();
    if (!store.selectedOperator || store.cinematicActive) return;
    if (store.deployPoints < 2) return;
    const cell = this.cellAt(pointer);
    if (!cell || cell.type !== "deploy") return;
    if (this.operators.some((o) => o.rt.gridX === cell.x && o.rt.gridY === cell.y)) return;

    this.deployOperator(store.selectedOperator, cell.x, cell.y);
    store.selectOperatorForDeploy(null);
    this.clearPreview();
  }

  private cellAt(pointer: Phaser.Input.Pointer) {
    const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    for (const [, img] of this.cellMap) {
      const cell = img.getData("cell") as { x: number; y: number; type: string };
      if (!cell) continue;
      const px = cell.x * CELL;
      const py = cell.y * CELL;
      if (wp.x >= px && wp.x < px + CELL && wp.y >= py && wp.y < py + CELL) {
        return cell;
      }
    }
    return null;
  }

  private showPreview(cell: { x: number; y: number }): void {
    const px = cell.x * CELL + CELL / 2;
    const py = cell.y * CELL + CELL / 2;
    if (!this.deployPreview) {
      this.deployPreview = this.add.image(px, py, "icon_deploy");
      this.deployPreview.setAlpha(0.7);
      this.deployPreview.setDepth(15);
    } else {
      this.deployPreview.setPosition(px, py);
      this.deployPreview.setVisible(true);
    }
    // 范围预览
    if (!this.rangePreview) {
      this.rangePreview = this.add.graphics();
      this.rangePreview.setDepth(14);
    }
    this.rangePreview.clear();
    this.rangePreview.fillStyle(0x00d4ff, 0.12);
    this.rangePreview.lineStyle(2, 0x00d4ff, 0.6);
    // 范围圆
    this.rangePreview.fillCircle(px, py, CELL * 2);
    this.rangePreview.strokeCircle(px, py, CELL * 2);

    // 脉冲
    this.tweens.add({
      targets: this.deployPreview,
      scale: 1.2,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });
  }

  private clearPreview(): void {
    if (this.deployPreview) this.deployPreview.setVisible(false);
    if (this.rangePreview) this.rangePreview.clear();
  }

  private deployOperator(op: import("@/game/types").OperatorConfig, gx: number, gy: number): void {
    const px = gx * CELL + CELL / 2;
    const py = gy * CELL + CELL / 2;

    const container = this.add.container(px, py);

    // 阴影
    const shadow = this.add.ellipse(0, 24, 36, 10, 0x000000, 0.4);
    shadow.setDepth(-1);
    container.add(shadow);

    // 底座（菱形）
    const base = this.add.graphics();
    const c = hexToRgb(op.color);
    base.fillStyle((c.r << 16) | (c.g << 8) | c.b, 0.3);
    base.fillTriangle(0, -28, 26, 0, 0, 28);
    base.fillTriangle(0, -28, -26, 0, 0, 28);
    base.lineStyle(2, (c.r << 16) | (c.g << 8) | c.b, 1);
    base.strokeTriangle(0, -28, 26, 0, 0, 28);
    base.strokeTriangle(0, -28, -26, 0, 0, 28);
    container.add(base);

    // 立绘
    const portrait = this.add.image(0, -4, `portrait_${op.id}`);
    portrait.setScale(0.5);
    // v6：朝向敌方路径翻转立绘
    portrait.setFlipX(gx >= 4);
    container.add(portrait);

    // 等级星标
    const star = this.add.text(0, -34, "★".repeat(op.rarity > 5 ? 6 : 5), {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "8px",
      color: op.color,
    });
    star.setOrigin(0.5);
    container.add(star);

    // 能量条
    const energyBar = this.add.graphics();
    energyBar.setDepth(5);
    container.add(energyBar);

    // HP 文字
    const hpText = this.add.text(0, 30, "100%", {
      fontFamily: "Rajdhani, sans-serif",
      fontSize: "10px",
      color: "#00d4ff",
    });
    hpText.setOrigin(0.5);
    container.add(hpText);

    // 入场动画
    container.setScale(0);
    container.setAlpha(0);
    this.tweens.add({
      targets: container,
      scale: 1,
      alpha: 1,
      duration: 400,
      ease: "Back.out",
    });

    // 持续呼吸
    this.tweens.add({
      targets: portrait,
      y: -8,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });

    const rt: RuntimeOperator = {
      config: op,
      gridX: gx,
      gridY: gy,
      // v6：朝向敌方路径（路径在第 4 列，部署格在两侧）
      facing: gx < 4 ? "right" : "left",
      energy: 0,
      hp: op.stats.hp,
      maxHp: op.stats.hp,
      skillCooldown: 0,
      skillReady: false,
    };

    const os: OperatorSprite = {
      rt,
      container,
      attackCd: 0,
      energyGainCd: 0,
    };
    os.rt = rt;
    // 保存引用以便 update 能量条
    container.setData("energyBar", energyBar);
    container.setData("hpText", hpText);
    this.operators.push(os);
    this.entityLayer.add(container);

    useGameStore.getState().deployOperator(rt);
    useGameStore.getState().addLog("deploy", `部署「${op.codename}」于节点 (${gx}, ${gy})`);
  }

  // ===== 敌方波次 =====
  private startNextWave(): void {
    const store = useGameStore.getState();
    const waveIdx = store.currentWave - 1;
    if (waveIdx >= STAGE.waves.length) {
      // 全部波次完成
      if (this.enemies.every((e) => !e.alive)) {
        store.endBattle("victory");
        store.addLog("system", "全波次清空 · 战斗胜利");
      }
      return;
    }
    const wave = STAGE.waves[waveIdx];
    store.addLog("wave", `第 ${store.currentWave} 波来袭 · ${wave.spawns.length} 个敌人`);
    this.spawnQueue = [...wave.spawns];
    this.scheduleSpawns();
  }

  private scheduleSpawns(): void {
    if (this.spawnQueue.length === 0) return;
    const next = this.spawnQueue.shift()!;
    this.waveTimer = this.time.delayedCall(next.delay, () => {
      this.spawnEnemy(next);
      this.scheduleSpawns();
    });
  }

  private spawnEnemy(spawn: EnemySpawn): void {
    const start = STAGE.enemyPath[0];
    const px = start.x * CELL + CELL / 2;
    const py = start.y * CELL + CELL / 2;

    const container = this.add.container(px, py);
    const c = hexToRgb(spawn.color);
    const bodyColor = (c.r << 16) | (c.g << 8) | c.b;
    const isBoss = spawn.name.includes("BOSS");

    // 阴影
    const shadow = this.add.ellipse(0, 12, isBoss ? 32 : 24, isBoss ? 8 : 6, 0x000000, 0.5);
    container.add(shadow);

    // v7：按敌人名称生成不同形状
    const body = this.add.graphics();
    const size = isBoss ? 20 : 14;
    body.fillStyle(bodyColor, 0.85);
    if (spawn.name.includes("源石虫")) {
      // 方形（小虫）
      body.fillRect(-size, -size, size * 2, size * 2);
      body.lineStyle(2, bodyColor, 1);
      body.strokeRect(-size, -size, size * 2, size * 2);
    } else if (spawn.name.includes("重装") || isBoss) {
      // 六角形（重装/Boss）
      body.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const px2 = Math.cos(ang) * size;
        const py2 = Math.sin(ang) * size;
        if (i === 0) body.moveTo(px2, py2);
        else body.lineTo(px2, py2);
      }
      body.closePath();
      body.fillPath();
      body.lineStyle(2, bodyColor, 1);
      body.strokePath();
    } else {
      // 菱形（默认）
      body.fillTriangle(0, -size, size, 0, 0, size);
      body.fillTriangle(0, -size, -size, 0, 0, size);
      body.lineStyle(2, bodyColor, 1);
      body.strokeTriangle(0, -size, size, 0, 0, size);
      body.strokeTriangle(0, -size, -size, 0, 0, size);
    }
    body.fillStyle(0x05070f, 1);
    body.fillCircle(0, 0, isBoss ? 5 : 3);
    container.add(body);

    // 名称
    const nameTxt = this.add.text(0, -22, spawn.name, {
      fontFamily: "Rajdhani, sans-serif",
      fontSize: "9px",
      color: spawn.color,
    });
    nameTxt.setOrigin(0.5);
    container.add(nameTxt);

    // HP 条
    const hpBar = this.add.graphics();
    container.add(hpBar);

    // 出场动画
    container.setScale(0);
    this.tweens.add({
      targets: container,
      scale: 1,
      duration: 300,
      ease: "Back.out",
    });

    // 旋转
    this.tweens.add({
      targets: body,
      angle: 360,
      duration: 3000,
      repeat: -1,
      ease: "Linear",
    });

    const es: EnemySprite = {
      spawn,
      sprite: container,
      hpBar,
      pathProgress: 0,
      alive: true,
      hp: spawn.hp,
      slowUntil: 0,
    };
    this.enemies.push(es);
    this.entityLayer.add(container);

    // v12：BOSS 专属登场过场
    if (isBoss) {
      this.playBossIntro(es);
    }
  }

  // v12：BOSS 登场过场 —— 警告横幅 + 镜头推近 + 红色闪屏 + 冲击波
  private playBossIntro(es: EnemySprite): void {
    const store = useGameStore.getState();
    store.addLog("wave", `⚠ 警告：BOSS「${es.spawn.name.replace("BOSS · ", "")}」逼近防线`);

    // 红色闪屏（覆盖整屏）
    const flash = this.add.rectangle(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      this.cameras.main.width * 2,
      this.cameras.main.height * 2,
      0xff2e63,
      0.5
    );
    flash.setScrollFactor(0);
    flash.setDepth(100);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 700,
      ease: "Cubic.out",
      onComplete: () => flash.destroy(),
    });

    // 镜头：抖动 + 推近到 BOSS
    this.shake(500, 0.02);
    this.cameras.main.pan(es.sprite.x, es.sprite.y, 800, "Power2");
    this.cameras.main.zoomTo(1.4, 800, "Power2");

    // 警告横幅
    const banner = this.add.container(
      this.cameras.main.width / 2,
      this.cameras.main.height * 0.32
    );
    banner.setScrollFactor(0);
    banner.setDepth(101);

    const bar = this.add.rectangle(0, 0, this.cameras.main.width, 56, 0x05070f, 0.85);
    bar.setStrokeStyle(2, 0xff2e63, 1);
    banner.add(bar);

    const warnTxt = this.add.text(0, -10, "BOSS APPROACHING", {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "22px",
      color: "#ff2e63",
      fontStyle: "bold",
    });
    warnTxt.setOrigin(0.5);
    banner.add(warnTxt);

    const nameTxt = this.add.text(0, 12, es.spawn.name, {
      fontFamily: "Rajdhani, sans-serif",
      fontSize: "12px",
      color: "#ffd166",
    });
    nameTxt.setOrigin(0.5);
    banner.add(nameTxt);

    banner.setAlpha(0);
    banner.setScale(0.8);
    this.tweens.add({
      targets: banner,
      alpha: 1,
      scale: 1,
      duration: 300,
      ease: "Back.out",
    });

    // BOSS 脚下冲击波光环（持续脉动）
    const aura = this.add.image(es.sprite.x, es.sprite.y, "ring_gold");
    aura.setScale(0.5);
    aura.setAlpha(0.9);
    aura.setBlendMode(Phaser.BlendModes.ADD);
    this.fxLayer.add(aura);
    this.tweens.add({
      targets: aura,
      scale: 2.5,
      alpha: 0,
      duration: 900,
      ease: "Cubic.out",
      onComplete: () => aura.destroy(),
    });

    // 1.6s 后横幅淡出 + 镜头复位
    this.time.delayedCall(1600, () => {
      this.tweens.add({
        targets: banner,
        alpha: 0,
        duration: 400,
        onComplete: () => banner.destroy(),
      });
      this.applyCameraView(useGameStore.getState().cameraView);
    });

    // 出场时短暂的 slow-mo
    this.time.timeScale = 0.5;
    this.time.delayedCall(900, () => {
      this.time.timeScale = useGameStore.getState().battleSpeed;
    });
  }

  // v12：BOSS 专属击杀演出 —— 慢动作 + 多重冲击波 + 粒子爆裂 + 闪屏
  private playBossDeath(es: EnemySprite): void {
    const store = useGameStore.getState();
    store.addLog("kill", `★ 击破 BOSS「${es.spawn.name.replace("BOSS · ", "")}」`);

    const x = es.sprite.x;
    const y = es.sprite.y;

    // 慢动作
    this.time.timeScale = 0.2;

    // 白色闪屏
    const flash = this.add.rectangle(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      this.cameras.main.width * 2,
      this.cameras.main.height * 2,
      0xffffff,
      0.7
    );
    flash.setScrollFactor(0);
    flash.setDepth(100);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 500,
      ease: "Cubic.out",
      onComplete: () => flash.destroy(),
    });

    // 镜头推近 + 抖动
    this.cameras.main.pan(x, y, 400, "Power2");
    this.cameras.main.zoomTo(2.2, 400, "Power2");
    this.shake(600, 0.025);

    // 三层冲击波光环（依次扩散）
    const ringTextures = ["ring_gold", "ring_magenta", "ring_cyan"];
    ringTextures.forEach((tex, i) => {
      this.time.delayedCall(i * 150, () => {
        const ring = this.add.image(x, y, tex);
        ring.setScale(0.3);
        ring.setAlpha(1);
        ring.setBlendMode(Phaser.BlendModes.ADD);
        this.fxLayer.add(ring);
        this.tweens.add({
          targets: ring,
          scale: 5,
          alpha: 0,
          duration: 800,
          ease: "Cubic.out",
          onComplete: () => ring.destroy(),
        });
      });
    });

    // 多向粒子爆裂（金色 + 白色 + 品红；v16 自适应数量）
    this.particlePool.burst(x, y, "particle_gold", this.pq(40), {
      speed: { min: 120, max: 360 },
      lifespan: 900,
      scale: { start: 1.2, end: 0 },
      blendMode: "ADD",
    });
    this.particlePool.burst(x, y, "particle_white", this.pq(30), {
      speed: { min: 80, max: 280 },
      lifespan: 700,
      scale: { start: 1, end: 0 },
      blendMode: "ADD",
    });
    this.particlePool.burst(x, y, "particle_magenta", this.pq(24), {
      speed: { min: 60, max: 220 },
      lifespan: 800,
      scale: { start: 0.9, end: 0 },
      blendMode: "ADD",
    });

    // 残骸上升光柱
    const beam = this.add.image(x, y, "streak_gold");
    beam.setOrigin(0.5, 0);
    beam.setScale(0.6, 0);
    beam.setAlpha(0.9);
    beam.setBlendMode(Phaser.BlendModes.ADD);
    this.fxLayer.add(beam);
    this.tweens.add({
      targets: beam,
      scaleY: 6,
      alpha: 0,
      duration: 1000,
      ease: "Cubic.out",
      onComplete: () => beam.destroy(),
    });

    // 1.4s 后恢复时间流速 + 镜头复位
    this.time.delayedCall(1400, () => {
      this.time.timeScale = useGameStore.getState().battleSpeed;
      this.applyCameraView(useGameStore.getState().cameraView);
    });
  }

  private updateEnemies(dt: number): void {
    let aliveCount = 0;
    this.enemies.forEach((es) => {
      if (!es.alive) return;
      aliveCount++;
      // 沿路径前进
      const speedFactor = this.time.now < es.slowUntil ? 0.4 : 1;
      es.pathProgress += (es.spawn.speed * speedFactor * dt) / (STAGE.enemyPath.length * CELL);
      if (es.pathProgress >= 1) {
        // 到达终点
        this.objectiveHp -= 1;
        useGameStore.getState().addLog("objective", `${es.spawn.name} 突破防线 · 防御点 -1`);
        this.killEnemy(es, false);
        if (this.objectiveHp <= 0) {
          useGameStore.getState().endBattle("defeat");
        }
        return;
      }
      // 计算位置
      const segCount = STAGE.enemyPath.length - 1;
      const segFloat = es.pathProgress * segCount;
      const segIdx = Math.floor(segFloat);
      const segT = segFloat - segIdx;
      const p0 = STAGE.enemyPath[segIdx];
      const p1 = STAGE.enemyPath[Math.min(segIdx + 1, segCount)];
      const px = (p0.x + (p1.x - p0.x) * segT) * CELL + CELL / 2;
      const py = (p0.y + (p1.y - p0.y) * segT) * CELL + CELL / 2;
      es.sprite.setPosition(px, py);

      // 更新 HP 条
      this.drawEnemyHpBar(es);
    });

    // 波次推进
    if (this.spawnQueue.length === 0 && aliveCount === 0) {
      const store = useGameStore.getState();
      if (store.currentWave < STAGE.waves.length) {
        store.setWave(store.currentWave + 1, STAGE.waves.length, true);
        this.time.delayedCall(1500, () => this.startNextWave());
      } else if (!store.battleEnded) {
        store.endBattle("victory");
        store.addLog("system", "全波次清空 · 战斗胜利");
      }
    }
  }

  private drawEnemyHpBar(es: EnemySprite): void {
    es.hpBar.clear();
    const w = 28;
    const ratio = Math.max(0, es.hp / es.spawn.hp);
    es.hpBar.fillStyle(0x000000, 0.6);
    es.hpBar.fillRect(-w / 2 - 1, 18, w + 2, 4);
    const c = hexToRgb(es.spawn.color);
    es.hpBar.fillStyle((c.r << 16) | (c.g << 8) | c.b, 1);
    es.hpBar.fillRect(-w / 2, 19, w * ratio, 2);
  }

  // ===== 干员逻辑 =====
  private updateOperators(dt: number): void {
    this.operators.forEach((os) => {
      os.attackCd -= dt;
      os.energyGainCd -= dt;

      // 寻找范围内敌人
      const opPx = os.rt.gridX * CELL + CELL / 2;
      const opPy = os.rt.gridY * CELL + CELL / 2;
      const range = CELL * 2;
      let target: EnemySprite | null = null;
      let minDist = Infinity;
      this.enemies.forEach((es) => {
        if (!es.alive) return;
        const d = Phaser.Math.Distance.Between(opPx, opPy, es.sprite.x, es.sprite.y);
        if (d <= range && d < minDist) {
          minDist = d;
          target = es;
        }
      });

      // 攻击（v2-03：节奏调优，攻击间隔 1.2s，能量 +5）
      if (target && os.attackCd <= 0) {
        os.attackCd = 1.2;
        this.fireAttack(os, target);
        // 能量积累
        os.rt.energy = Math.min(100, os.rt.energy + 5);
        os.rt.skillReady = os.rt.energy >= 100;
      }

      // 更新能量条 UI
      this.drawOperatorEnergy(os);
    });
  }

  private fireAttack(os: OperatorSprite, target: EnemySprite): void {
    const opPx = os.rt.gridX * CELL + CELL / 2;
    const opPy = os.rt.gridY * CELL + CELL / 2;
    const c = hexToRgb(os.rt.config.color);

    // v8：干员开火脉冲反馈（底座快速放大回弹）
    this.tweens.add({
      targets: os.container,
      scale: { from: 1, to: 1.12 },
      duration: 80,
      yoyo: true,
      ease: "Quad.out",
    });

    // 攻击射线
    const line = this.add.line(
      0,
      0,
      opPx,
      opPy,
      target.sprite.x,
      target.sprite.y,
      (c.r << 16) | (c.g << 8) | c.b,
      1
    );
    line.setLineWidth(2);
    line.setAlpha(0.9);
    this.fxLayer.add(line);
    this.tweens.add({
      targets: line,
      alpha: 0,
      duration: 200,
      onComplete: () => line.destroy(),
    });

    // 命中粒子（v2-05：池化复用；v16 自适应数量）
    this.particlePool.burst(
      target.sprite.x,
      target.sprite.y,
      `particle_${os.rt.config.skills[0].palette}`,
      this.pq(6),
      { speed: { min: 40, max: 120 }, lifespan: 400, scale: { start: 0.6, end: 0 } }
    );

    // 伤害
    const dmg = os.rt.config.stats.atk * 0.5;
    target.hp -= dmg;
    // 命中反馈：缩放抖动
    this.tweens.add({
      targets: target.sprite,
      scale: { from: 1.18, to: 1 },
      duration: 120,
      ease: "Back.out",
    });
    if (target.hp <= 0) {
      this.killEnemy(target, true);
    }
  }

  private drawOperatorEnergy(os: OperatorSprite): void {
    const bar = os.container.getData("energyBar") as Phaser.GameObjects.Graphics;
    const hpText = os.container.getData("hpText") as Phaser.GameObjects.Text;
    if (!bar) return;
    bar.clear();
    const w = 40;
    const ratio = os.rt.energy / 100;
    // 背景
    bar.fillStyle(0x000000, 0.6);
    bar.fillRect(-w / 2 - 1, 22, w + 2, 5);
    // 能量
    const ready = os.rt.skillReady;
    const color = ready ? 0xffd166 : 0x00d4ff;
    bar.fillStyle(color, 1);
    bar.fillRect(-w / 2, 23, w * ratio, 3);
    if (ready) {
      // 就绪发光
      bar.lineStyle(1, 0xffd166, 0.8 + 0.2 * Math.sin(this.time.now / 100));
      bar.strokeRect(-w / 2 - 1, 22, w + 2, 5);
    }
    if (hpText) {
      hpText.setText(`${Math.floor(ratio * 100)}%`);
      hpText.setColor(ready ? "#ffd166" : "#00d4ff");
    }
  }

  private killEnemy(es: EnemySprite, killedByOperator: boolean): void {
    if (!es.alive) return;
    es.alive = false;
    const isBoss = es.spawn.name.includes("BOSS");

    // v12：BOSS 专属击杀演出（含粒子，跳过普通死亡粒子）
    if (isBoss) {
      this.playBossDeath(es);
      this.tweens.add({
        targets: es.sprite,
        alpha: 0,
        scale: 1.6,
        duration: 700,
        ease: "Cubic.out",
        onComplete: () => es.sprite.destroy(),
      });
      return;
    }

    // 死亡粒子（v2-05：池化复用；v16 自适应数量）
    this.particlePool.burst(
      es.sprite.x,
      es.sprite.y,
      "particle_white",
      this.pq(20),
      { speed: { min: 60, max: 200 }, lifespan: 600, scale: { start: 0.8, end: 0 } }
    );

    this.tweens.add({
      targets: es.sprite,
      alpha: 0,
      scale: 0,
      duration: 300,
      onComplete: () => es.sprite.destroy(),
    });
    if (killedByOperator) {
      useGameStore.getState().addLog("kill", `击杀 ${es.spawn.name}`);
    }
  }

  private updateObjective(): void {
    this.objectiveText.setText(`${Math.max(0, this.objectiveHp)}`);
    // v2-03：同步到 store 供 HUD 显示
    useGameStore.getState().setObjectiveHp(this.objectiveHp);
  }

  // ===== 同步到 store =====
  private syncStore(): void {
    const store = useGameStore.getState();
    const enemies: EnemyRuntime[] = this.enemies
      .filter((e) => e.alive)
      .map((e) => ({
        id: e.spawn.id,
        name: e.spawn.name,
        hp: Math.max(0, Math.floor(e.hp)),
        maxHp: e.spawn.hp,
        progress: e.pathProgress,
        color: e.spawn.color,
        dead: false,
      }));
    store.setEnemies(enemies);

    // 同步干员能量
    this.operators.forEach((os) => {
      store.updateOperator(os.rt.config.id, {
        energy: os.rt.energy,
        skillReady: os.rt.skillReady,
        hp: os.rt.hp,
      });
    });
  }

  // ===== 公共方法：供外部触发技能演出 =====
  triggerSkill(operatorId: string, skillIndex: number): void {
    const os = this.operators.find((o) => o.rt.config.id === operatorId);
    if (!os || !os.rt.skillReady) return;
    const skill = os.rt.config.skills[skillIndex];
    if (!skill) return;
    // 消耗能量
    os.rt.energy = 0;
    os.rt.skillReady = false;

    // 镜头推近到干员
    const opPx = os.rt.gridX * CELL + CELL / 2;
    const opPy = os.rt.gridY * CELL + CELL / 2;
    this.cameras.main.pan(opPx, opPy, 600, "Power2");
    this.cameras.main.zoomTo(2, 600, "Power2");
    this.shake(300, 0.01);

    // v11：镜头时停（slow-mo）—— 战场时间放慢到 0.3x
    this.time.timeScale = 0.3;

    // 触发演出覆盖层
    useGameStore.getState().triggerCinematic(skill, os.rt.config);

    // v3：技能伤害结算时长按 range 分层，与演出对齐
    const durationByRange: Record<string, number> = {
      self: 1500,
      line: 1700,
      fan: 2000,
      cross: 2200,
      aoe: 2400,
    };
    const isAwaken = skill.type === "awakening";
    const settleDelay = (durationByRange[skill.range] ?? 2200) + (isAwaken ? 600 : 0);
    this.time.delayedCall(settleDelay, () => {
      this.applySkillDamage(os, skill);
      // v11：恢复战场正常时间流速
      this.time.timeScale = useGameStore.getState().battleSpeed;
      // 镜头复位
      useGameStore.getState().endCinematic();
      this.applyCameraView(useGameStore.getState().cameraView);
    });
  }

  private applySkillDamage(os: OperatorSprite, skill: import("@/game/types").SkillConfig): void {
    const opPx = os.rt.gridX * CELL + CELL / 2;
    const opPy = os.rt.gridY * CELL + CELL / 2;
    const range = CELL * 4;
    // 范围内敌人
    this.enemies.forEach((es) => {
      if (!es.alive) return;
      const d = Phaser.Math.Distance.Between(opPx, opPy, es.sprite.x, es.sprite.y);
      if (d <= range || skill.range === "aoe") {
        es.hp -= skill.damage;
        if (es.hp <= 0) this.killEnemy(es, true);
      }
    });
    // 全场冲击粒子
    const shock = this.add.particles(opPx, opPy, `particle_${skill.palette}`, {
      speed: { min: 100, max: 400 },
      lifespan: 800,
      scale: { start: 1, end: 0 },
      quantity: 60,
      blendMode: "ADD",
      emitting: false,
    });
    shock.explode(60);
    this.fxLayer.add(shock);
    this.time.delayedCall(1000, () => shock.destroy());

    useGameStore.getState().addLog("skill", `${os.rt.config.codename} 释放「${skill.name}」`);
  }
}
