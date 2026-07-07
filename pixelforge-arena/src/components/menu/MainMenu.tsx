import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Hammer,
  Swords,
  BookOpen,
  Trash2,
  ChevronRight,
} from "lucide-react";
import PixelRain from "./PixelRain";
import { useGameStore } from "@/store/gameStore";
import { audio } from "@/engine/audio";
import { getBossByIndex } from "@/data/bosses";

const NAV_ITEMS = [
  {
    to: "/battle",
    label: "进入战斗",
    sub: "ENTER BATTLE",
    icon: Swords,
    variant: "forge" as const,
  },
  {
    to: "/workshop",
    label: "装备工坊",
    sub: "WORKSHOP",
    icon: Hammer,
    variant: "mithril" as const,
  },
  {
    to: null,
    label: "操作说明",
    sub: "CONTROLS",
    icon: BookOpen,
    variant: "default" as const,
  },
];

export default function MainMenu() {
  const nav = useNavigate();
  const fragments = useGameStore((s) => s.fragments);
  const bestRecord = useGameStore((s) => s.bestRecord);
  const bossIndex = useGameStore((s) => s.bossIndex);
  const setBossIndex = useGameStore((s) => s.setBossIndex);
  const resetAll = useGameStore((s) => s.resetAll);
  const [showHelp, setShowHelp] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [bossSelOpen, setBossSelOpen] = useState(false);

  // 进入页面时解锁音频（用户点击后生效）
  useEffect(() => {
    const handler = () => audio.unlock();
    window.addEventListener("pointerdown", handler, { once: true });
    return () => window.removeEventListener("pointerdown", handler);
  }, []);

  const onNav = (to: string | null) => {
    audio.play("menuSelect");
    if (to === null) {
      setShowHelp(true);
      return;
    }
    nav(to);
  };

  const boss = getBossByIndex(bossIndex);

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <PixelRain />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-10">
        {/* 标题 */}
        <header className="mb-12 text-center">
          <p className="pixel-label mb-3 text-forge-glow animate-flicker">
            ▰▰ PVE · CO-OP · DURABILITY ▰▰
          </p>
          <h1 className="pixel-title text-3xl sm:text-4xl md:text-5xl text-ink-edge animate-flicker">
            PIXELFORGE
          </h1>
          <h2 className="pixel-title mt-2 text-xl sm:text-2xl md:text-3xl text-forge">
            ARENA
          </h2>
          <p className="term-text mt-4 max-w-xl text-steel-glow">
            像素锻造竞技场 · 双人合作对抗 Boss · 装备会损耗、会破碎、会化为像素碎片重铸新生
          </p>
        </header>

        {/* 状态条 */}
        <div className="mb-10 flex flex-wrap items-center justify-center gap-3">
          <div className="pixel-panel px-4 py-2">
            <span className="pixel-label">已击败</span>
            <span className="ml-2 font-pixel text-sm text-pixelgreen">
              {bestRecord}
            </span>
          </div>
          <div className="pixel-panel px-4 py-2">
            <span className="pixel-label">下一 Boss</span>
            <span className="ml-2 term-text text-base text-forge">
              {boss.name}
            </span>
          </div>
          <div className="pixel-panel px-4 py-2 flex items-center gap-2">
            <span className="pixel-label">碎片</span>
            <FragChip color="#8b5e3c" n={fragments.iron} />
            <FragChip color="#6b7280" n={fragments.steel} />
            <FragChip color="#3ad6c2" n={fragments.mithril} />
          </div>
        </div>

        {/* 主导航 */}
        <nav className="grid w-full max-w-md grid-cols-1 gap-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onMouseEnter={() => audio.play("menuMove")}
                onClick={() => onNav(item.to)}
                className={`pixel-btn pixel-btn--${item.variant} flex items-center justify-between px-6 py-5 text-left`}
              >
                <span className="flex items-center gap-4">
                  <Icon className="h-5 w-5" strokeWidth={3} />
                  <span className="flex flex-col gap-1">
                    <span className="text-[12px]">{item.label}</span>
                    <span className="font-term text-xs opacity-70">
                      {item.sub}
                    </span>
                  </span>
                </span>
                <ChevronRight className="h-4 w-4" strokeWidth={3} />
              </button>
            );
          })}
        </nav>

        {/* 次要操作 */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setBossSelOpen((v) => !v)}
            className="pixel-btn px-3 py-2 text-[9px]"
          >
            {bossSelOpen ? "收起 BOSS 选择" : "选择挑战 BOSS"}
          </button>
          <button
            type="button"
            onClick={() => setShowReset(true)}
            className="pixel-btn pixel-btn--danger px-3 py-2 text-[9px]"
          >
            <Trash2 className="mr-1 inline h-3 w-3" strokeWidth={3} />
            重置存档
          </button>
        </div>

        {bossSelOpen && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {[0, 1, 2].map((i) => {
              const b = getBossByIndex(i);
              const locked = i > bestRecord;
              return (
                <button
                  key={b.id}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    audio.play("menuSelect");
                    setBossIndex(i);
                    setBossSelOpen(false);
                  }}
                  className={`pixel-panel px-4 py-2 text-left transition-transform hover:-translate-y-[2px] ${
                    bossIndex === i ? "shadow-forge" : ""
                  } ${locked ? "opacity-40" : ""}`}
                >
                  <div className="pixel-label">STAGE {i + 1}</div>
                  <div className="term-text text-base text-ink-edge">
                    {b.name}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <footer className="mt-12 max-w-md text-center">
          <p className="term-text text-sm text-steel">
            v1.0 · 桌面键盘双人游玩 · 像素掉落即资源
          </p>
        </footer>
      </div>

      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
      {showReset && (
        <ConfirmModal
          title="重置全部存档？"
          message="所有设计、碎片、Boss 进度将被清空。此操作不可撤销。"
          onCancel={() => setShowReset(false)}
          onConfirm={() => {
            resetAll();
            setShowReset(false);
            audio.play("break");
          }}
        />
      )}
    </div>
  );
}

function FragChip({ color, n }: { color: string; n: number }) {
  return (
    <span className="flex items-center gap-1">
      <span
        className="inline-block h-2 w-2"
        style={{ background: color }}
      />
      <span className="font-pixel text-[10px] text-ink-edge">{n}</span>
    </span>
  );
}

function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-deep/80 p-4">
      <div className="pixel-panel max-w-2xl w-full p-6 max-h-[85vh] overflow-y-auto">
        <h3 className="pixel-title text-lg text-forge">操作说明</h3>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="pixel-label text-forge-glow">玩家 1 · 战士</p>
            <KeyTable
              rows={[
                ["移动", "W A S D"],
                ["攻击", "F"],
                ["防御", "G"],
                ["闪避", "H"],
              ]}
            />
          </div>
          <div>
            <p className="pixel-label text-mithril-glow">玩家 2 · 游侠</p>
            <KeyTable
              rows={[
                ["移动", "↑ ↓ ← →"],
                ["攻击", "/"],
                ["防御", "."],
                ["闪避", ","],
              ]}
            />
          </div>
        </div>
        <div className="mt-6 space-y-2 term-text text-base text-steel-glow">
          <p>
            <span className="text-forge">●</span> 装备每次攻击损耗，受击损耗护甲，破防时三件全损。
          </p>
          <p>
            <span className="text-mithril">●</span> 装备破碎时掉落像素碎片，靠近可自动拾取。
          </p>
          <p>
            <span className="text-pixelgreen">●</span> 回到工坊用碎片可重铸或修复装备。
          </p>
          <p>
            <span className="text-danger">●</span> Boss 击败后解锁下一关，难度递增。
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="pixel-btn pixel-btn--forge mt-6 w-full"
        >
          明白了
        </button>
      </div>
    </div>
  );
}

function KeyTable({ rows }: { rows: [string, string][] }) {
  return (
    <div className="mt-2 space-y-1">
      {rows.map(([label, key]) => (
        <div key={label} className="flex items-center justify-between">
          <span className="term-text text-base text-ink-edge">{label}</span>
          <span className="font-pixel text-[10px] text-forge-glow">{key}</span>
        </div>
      ))}
    </div>
  );
}

function ConfirmModal({
  title,
  message,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-deep/80 p-4">
      <div className="pixel-panel max-w-md w-full p-6">
        <h3 className="pixel-title text-base text-danger">{title}</h3>
        <p className="term-text mt-3 text-base text-steel-glow">{message}</p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="pixel-btn flex-1"
          >
            取消
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="pixel-btn pixel-btn--danger flex-1"
          >
            确认重置
          </button>
        </div>
      </div>
    </div>
  );
}
