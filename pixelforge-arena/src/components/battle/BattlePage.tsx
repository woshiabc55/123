import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type {
  BattleResult,
  BattleResultEquipment,
  Equipment,
  FragmentBag,
  PlayerId,
} from "@/types/game";
import { useGameStore } from "@/store/gameStore";
import { getBossByIndex } from "@/data/bosses";
import { ParticleSystem } from "@/engine/particleSystem";
import {
  BossEntity,
  createBoss,
  damageBoss,
  updateBoss,
} from "@/engine/bossAI";
import { audio } from "@/engine/audio";
import { useGameLoop } from "@/hooks/useGameLoop";
import { useKeyboard } from "@/hooks/useKeyboard";
import { Player } from "./Player";
import type { PlayerSnapshot } from "./Player";
import { BattleHUD } from "./BattleHUD";
import { Pause, Play, ArrowLeft } from "lucide-react";
import type { BossConfig } from "@/types/game";

const ARENA_W = 960;
const ARENA_H = 540;
const GROUND_Y = 460;

function cloneEquipments(eqs: (Equipment | null)[]) {
  return eqs.map((e) =>
    e ? { ...e, stats: { ...e.stats }, design: { ...e.design, grid: e.design.grid.map((r) => [...r]) } } : null
  );
}

function buildResultEquip(
  before: (Equipment | null)[],
  after: (Equipment | null)[]
): BattleResultEquipment[] {
  const slotKeys: ("weapon" | "armor" | "accessory")[] = ["weapon", "armor", "accessory"];
  return before.map((b, i) => {
    const a = after[i];
    if (!b) {
      return {
        slot: slotKeys[i],
        name: "（空槽）",
        material: "iron",
        design: { size: 8, grid: [] },
        durabilityBefore: 0,
        durabilityAfter: 0,
        durabilityMax: 0,
        broken: false,
      };
    }
    return {
      slot: b.slot,
      name: b.name,
      material: b.material,
      design: b.design,
      durabilityBefore: b.durability,
      durabilityAfter: a ? a.durability : 0,
      durabilityMax: b.stats.durabilityMax,
      broken: !a,
    };
  });
}

export default function BattlePage() {
  const nav = useNavigate();
  const bossIndex = useGameStore((s) => s.bossIndex);
  const loadouts = useGameStore((s) => s.loadouts);
  const recordBattle = useGameStore((s) => s.recordBattle);

  const bossCfg = useMemo<BossConfig>(() => getBossByIndex(bossIndex), [bossIndex]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef(new ParticleSystem());
  const bossRef = useRef<BossEntity>(createBoss(bossCfg, ARENA_W / 2, GROUND_Y));
  const playersRef = useRef<Record<PlayerId, Player>>(null as never);

  // 初始化玩家（只在首次渲染创建一次）
  if (playersRef.current === null) {
    const p1 = new Player({
      id: "p1",
      x: 220,
      y: GROUND_Y,
      hpMax: loadouts.p1.hpMax,
      equipments: cloneEquipments(loadouts.p1.equipments),
      color: "#ff7a18",
      accent: "#ffb347",
      particles: particlesRef.current,
      onAttackHit: () => {},
    });
    const p2 = new Player({
      id: "p2",
      x: 740,
      y: GROUND_Y,
      hpMax: loadouts.p2.hpMax,
      equipments: cloneEquipments(loadouts.p2.equipments),
      color: "#3ad6c2",
      accent: "#7cf2e4",
      particles: particlesRef.current,
      onAttackHit: () => {},
    });
    playersRef.current = { p1, p2 };
  }

  const initialEquipRef = useRef({
    p1: cloneEquipments(loadouts.p1.equipments),
    p2: cloneEquipments(loadouts.p2.equipments),
  });

  const { consume } = useKeyboard();
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;
  const [over, setOver] = useState<null | "victory" | "defeat">(null);
  const overRef = useRef<null | "victory" | "defeat">(null);
  const [frameCount, setFrameCount] = useState(0);
  const [tick, setTick] = useState(0);

  const [hudSnapshot, setHudSnapshot] = useState(() => ({
    p1: playersRef.current.p1.snapshot(),
    p2: playersRef.current.p2.snapshot(),
    boss: { ...bossRef.current },
  }));

  const finishBattle = (victory: boolean) => {
    if (overRef.current) return;
    overRef.current = victory ? "victory" : "defeat";
    setOver(victory ? "victory" : "defeat");
    audio.play(victory ? "victory" : "defeat");
    const p1 = playersRef.current.p1;
    const p2 = playersRef.current.p2;
    const recovered: FragmentBag = particlesRef.current.collectRemaining();
    const result: BattleResult = {
      victory,
      bossName: bossCfg.name,
      durationFrames: frameCount,
      players: {
        p1: buildResultEquip(initialEquipRef.current.p1, p1.equipments),
        p2: buildResultEquip(initialEquipRef.current.p2, p2.equipments),
      },
      recoveredFragments: recovered,
    };
    recordBattle(result);
  };

  // 设置攻击命中回调
  useEffect(() => {
    const makeCb = (_attacker: Player) =>
      (target: { x: number; y: number }, dmg: number) => {
        const boss = bossRef.current;
        const dx = Math.abs(target.x - boss.x);
        if (dx < 40 && boss.state !== "dead") {
          const dead = damageBoss(boss, dmg);
          audio.play("bossHit");
          if (!dead) {
            particlesRef.current.emitHit(boss.x, boss.y - 30, "iron", 4);
          } else {
            particlesRef.current.emitBossDeath(boss.x, boss.y - 30);
            finishBattle(true);
          }
        } else {
          particlesRef.current.emitHit(target.x, target.y, "iron", 2);
        }
      };
    playersRef.current.p1.onAttackHit = makeCb(playersRef.current.p1);
    playersRef.current.p2.onAttackHit = makeCb(playersRef.current.p2);
    audio.unlock();
    particlesRef.current.setGround(GROUND_Y);
  }, []);

  useGameLoop((_dt, frame) => {
    if (pausedRef.current || overRef.current) return;
    setFrameCount((c) => c + 1);
    const input = consume();
    const boss = bossRef.current;
    const ps = particlesRef.current;

    const p1 = playersRef.current.p1;
    const p2 = playersRef.current.p2;

    p1.update(input.p1, GROUND_Y, ARENA_W, boss.state !== "dead");
    p2.update(input.p2, GROUND_Y, ARENA_W, boss.state !== "dead");

    updateBoss(
      boss,
      bossCfg,
      [
        { x: p1.x, y: p1.y, alive: p1.alive },
        { x: p2.x, y: p2.y, alive: p2.alive },
      ],
      (target, damage) => {
        const victim = target === 0 ? p1 : p2;
        const r = victim.takeHit(damage);
        audio.play(r.blocked ? "block" : "hit");
        if (!p1.alive && !p2.alive) {
          finishBattle(false);
        }
      },
      GROUND_Y
    );

    ps.update([
      { id: "p1", x: p1.x, y: p1.y - 18, alive: p1.alive },
      { id: "p2", x: p2.x, y: p2.y - 18, alive: p2.alive },
    ]);

    if (frame % 2 === 0) {
      setHudSnapshot({
        p1: p1.snapshot(),
        p2: p2.snapshot(),
        boss: { ...boss },
      });
      setTick((t) => (t + 1) & 0xffff);
    }

    render(canvasRef.current);
  }, !over);

  const render = (canvas: HTMLCanvasElement | null) => {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    drawArena(ctx);
    drawBoss(ctx, bossRef.current, bossCfg);
    playersRef.current.p1.render(ctx);
    playersRef.current.p2.render(ctx);
    particlesRef.current.render(ctx);
  };

  const exitToMenu = () => {
    audio.play("menuMove");
    nav("/");
  };

  const goResult = () => {
    nav("/result");
  };

  const p1Snapshot: PlayerSnapshot = hudSnapshot.p1;
  const p2Snapshot: PlayerSnapshot = hudSnapshot.p2;

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-4">
      <div className="mb-3 w-full max-w-[960px] flex items-center justify-between gap-3">
        <button type="button" onClick={exitToMenu} className="pixel-btn px-3 py-2">
          <ArrowLeft className="mr-1 inline h-3 w-3" strokeWidth={3} />
          撤离
        </button>
        <div className="pixel-panel px-4 py-2 flex items-center gap-3">
          <span className="pixel-label">STAGE</span>
          <span className="font-pixel text-[10px] text-forge">{bossCfg.name}</span>
          <span className="pixel-label">· 帧</span>
          <span className="font-pixel text-[10px] text-steel-glow">{frameCount}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            audio.play("menuMove");
            setPaused((v) => !v);
          }}
          className="pixel-btn px-3 py-2"
        >
          {paused ? (
            <>
              <Play className="mr-1 inline h-3 w-3" strokeWidth={3} />
              继续
            </>
          ) : (
            <>
              <Pause className="mr-1 inline h-3 w-3" strokeWidth={3} />
              暂停
            </>
          )}
        </button>
      </div>

      <div className="relative" style={{ width: "min(96vw, 960px)" }}>
        <div className="relative pixel-panel" style={{ aspectRatio: "16 / 9" }}>
          <canvas
            ref={canvasRef}
            width={ARENA_W}
            height={ARENA_H}
            className="block w-full h-full"
            style={{ imageRendering: "pixelated" }}
          />
          <BattleHUD
            p1={p1Snapshot}
            p2={p2Snapshot}
            boss={hudSnapshot.boss}
            bossCfg={bossCfg}
            p1Equips={playersRef.current.p1.equipments}
            p2Equips={playersRef.current.p2.equipments}
            tick={tick}
          />
          {paused && !over && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink-deep/70">
              <div className="text-center">
                <p className="pixel-title text-2xl text-forge animate-blink">PAUSED</p>
                <p className="term-text mt-2 text-steel-glow">已暂停</p>
              </div>
            </div>
          )}
          {over && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink-deep/80 p-6 text-center">
              <p
                className={`pixel-title text-3xl ${
                  over === "victory" ? "text-pixelgreen" : "text-danger"
                } animate-flicker`}
              >
                {over === "victory" ? "VICTORY" : "DEFEAT"}
              </p>
              <p className="term-text mt-3 text-xl text-ink-edge">
                {over === "victory"
                  ? `已击败 ${bossCfg.name}！碎片已回收`
                  : `${bossCfg.name} 突破了防线...`}
              </p>
              <div className="mt-6 flex gap-3">
                <button type="button" onClick={exitToMenu} className="pixel-btn">
                  返回主菜单
                </button>
                <button
                  type="button"
                  onClick={goResult}
                  className="pixel-btn pixel-btn--forge"
                >
                  查看战报
                </button>
              </div>
            </div>
          )}
        </div>
        <p className="mt-2 text-center term-text text-xs text-steel lg:hidden">
          推荐桌面键盘双人对战
        </p>
      </div>

      <div className="mt-4 grid w-full max-w-[960px] grid-cols-2 gap-3">
        <div className="pixel-panel p-2 flex items-center justify-center gap-3 text-[9px] font-pixel text-forge-glow">
          <span>P1</span>
          <span className="text-steel-glow">移动 WASD</span>
          <span className="text-steel-glow">攻 F</span>
          <span className="text-steel-glow">防 G</span>
          <span className="text-steel-glow">闪 H</span>
        </div>
        <div className="pixel-panel p-2 flex items-center justify-center gap-3 text-[9px] font-pixel text-mithril-glow">
          <span>P2</span>
          <span className="text-steel-glow">移动 ←→↑↓</span>
          <span className="text-steel-glow">攻 /</span>
          <span className="text-steel-glow">防 .</span>
          <span className="text-steel-glow">闪 ,</span>
        </div>
      </div>
    </div>
  );
}

function drawArena(ctx: CanvasRenderingContext2D) {
  const grad = ctx.createLinearGradient(0, 0, 0, ARENA_H);
  grad.addColorStop(0, "#070709");
  grad.addColorStop(0.7, "#16161f");
  grad.addColorStop(1, "#1c1c28");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, ARENA_W, ARENA_H);

  ctx.fillStyle = "#0d0d12";
  for (let i = 0; i < 6; i++) {
    const x = 80 + i * 160;
    ctx.fillRect(x, 120, 24, GROUND_Y - 120);
  }
  ctx.fillStyle = "rgba(255,122,24,0.06)";
  for (let i = 0; i < 6; i++) {
    const x = 80 + i * 160;
    ctx.fillRect(x, 120, 24, 4);
  }

  ctx.fillStyle = "#0d0d12";
  ctx.fillRect(0, GROUND_Y, ARENA_W, ARENA_H - GROUND_Y);
  ctx.fillStyle = "#1c1c28";
  for (let x = 0; x < ARENA_W; x += 8) {
    if ((x / 8) % 2 === 0) ctx.fillRect(x, GROUND_Y, 8, 4);
  }
  ctx.fillStyle = "rgba(255,122,24,0.4)";
  ctx.fillRect(0, GROUND_Y - 1, ARENA_W, 1);

  ctx.fillStyle = "rgba(58,214,194,0.05)";
  ctx.fillRect(0, 0, 4, ARENA_H);
  ctx.fillRect(ARENA_W - 4, 0, 4, ARENA_H);
}

function drawBoss(
  ctx: CanvasRenderingContext2D,
  boss: BossEntity,
  cfg: BossConfig
) {
  if (boss.state === "dead") {
    ctx.fillStyle = "rgba(139,94,60,0.4)";
    ctx.fillRect(Math.floor(boss.x) - 30, GROUND_Y - 6, 60, 6);
    return;
  }
  const x = Math.floor(boss.x);
  const y = Math.floor(boss.y);
  const flash = boss.hitFlash > 0 && boss.hitFlash % 3 < 1;
  const windup = boss.state === "windup";
  const body = flash ? "#ffffff" : cfg.color;
  const accent = flash ? "#ffffff" : cfg.accent;

  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(x - 28, y, 56, 4);

  ctx.fillStyle = body;
  ctx.fillRect(x - 24, y - 60, 48, 56);
  ctx.fillRect(x - 16, y - 84, 32, 24);
  ctx.fillStyle = windup ? "#ff3b5c" : "#070709";
  ctx.fillRect(x - 10 + (boss.facing > 0 ? 4 : 0), y - 78, 6, 6);
  ctx.fillRect(x + 4 + (boss.facing > 0 ? 4 : 0), y - 78, 6, 6);
  ctx.fillStyle = "#e8e8f0";
  ctx.fillRect(x - 8, y - 64, 4, 4);
  ctx.fillRect(x + 4, y - 64, 4, 4);
  ctx.fillStyle = accent;
  ctx.fillRect(x - 24, y - 60, 48, 4);
  ctx.fillRect(x - 24, y - 40, 48, 4);
  ctx.fillRect(x - 24, y - 20, 48, 4);
  if (windup) {
    ctx.fillStyle = `rgba(255,59,92,${0.3 + 0.3 * Math.sin(boss.stateTimer * 0.5)})`;
    ctx.fillRect(x - 30, y - 90, 60, 90);
    ctx.fillStyle = "rgba(255,59,92,0.5)";
    const reach = 36;
    const dir = boss.facing;
    for (let i = 0; i < reach; i += 4) {
      ctx.fillRect(x + dir * i, GROUND_Y - 4, 2, 4);
    }
  }
  if (boss.state === "strike") {
    ctx.strokeStyle = "#ff3b5c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    const sx = x + boss.facing * 30;
    ctx.arc(sx, y - 30, 36, -Math.PI / 2, Math.PI / 2, boss.facing < 0);
    ctx.stroke();
  }
  if (boss.hitFlash > 0) {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 26, y - 86, 52, 86);
  }
}
