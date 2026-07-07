import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Hammer, Swords, RotateCcw } from "lucide-react";
import type { BattleResult, BattleResultEquipment, Material } from "@/types/game";
import { useGameStore } from "@/store/gameStore";
import { MATERIALS } from "@/data/materials";
import { audio } from "@/engine/audio";
import { designToDataURL } from "@/utils/pixel";
import { getBossByIndex } from "@/data/bosses";
import ResultReport from "./ResultReport";
import FragmentRecycle from "./FragmentRecycle";

export default function ResultPage() {
  const nav = useNavigate();
  const result = useGameStore((s) => s.lastResult);
  const fragments = useGameStore((s) => s.fragments);
  const bossIndex = useGameStore((s) => s.bossIndex);
  const bestRecord = useGameStore((s) => s.bestRecord);

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="pixel-panel p-8 text-center">
          <p className="pixel-title text-lg text-forge">无战报数据</p>
          <p className="term-text mt-3 text-steel-glow">尚未进行任何战斗</p>
          <button
            type="button"
            onClick={() => nav("/")}
            className="pixel-btn pixel-btn--forge mt-6"
          >
            返回主菜单
          </button>
        </div>
      </div>
    );
  }

  const victory = result.victory;
  const nextBossIndex = Math.min(bossIndex + (victory ? 1 : 0), 2);
  const nextBoss = getBossByIndex(nextBossIndex);
  const unlocked = victory && bossIndex === bestRecord - 1 && bossIndex < 2;

  return (
    <div className="min-h-screen w-full px-4 py-6 md:px-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            audio.play("menuMove");
            nav("/");
          }}
          className="pixel-btn"
        >
          <ArrowLeft className="mr-2 inline h-4 w-4" strokeWidth={3} />
          主菜单
        </button>
        <h1
          className={`pixel-title text-xl ${
            victory ? "text-pixelgreen" : "text-danger"
          }`}
        >
          {victory ? "战斗胜利" : "战斗失败"}
        </h1>
        <div className="pixel-panel px-4 py-2">
          <span className="pixel-label">对手</span>
          <span className="ml-2 term-text text-base text-forge">
            {result.bossName}
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        {/* 左：损耗报告 */}
        <div className="space-y-6">
          <ResultReport result={result} />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                audio.play("menuSelect");
                nav("/workshop");
              }}
              className="pixel-btn pixel-btn--mithril"
            >
              <Hammer className="mr-2 inline h-4 w-4" strokeWidth={3} />
              前往工坊修复
            </button>
            <button
              type="button"
              onClick={() => {
                audio.play("menuSelect");
                nav("/battle");
              }}
              className="pixel-btn pixel-btn--forge"
            >
              <Swords className="mr-2 inline h-4 w-4" strokeWidth={3} />
              再战一场
            </button>
          </div>
        </div>

        {/* 右：碎片回收 */}
        <div className="space-y-4">
          <FragmentRecycle recovered={result.recoveredFragments} />
          <div className="pixel-panel p-4">
            <span className="pixel-label">当前库存</span>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <FragCount color="#8b5e3c" n={fragments.iron} label="铁" />
              <FragCount color="#6b7280" n={fragments.steel} label="钢" />
              <FragCount color="#3ad6c2" n={fragments.mithril} label="秘银" />
            </div>
          </div>

          {unlocked && (
            <div className="pixel-panel p-4 border-mithril shadow-mithril">
              <p className="pixel-label text-mithril-glow animate-blink">
                新关卡解锁
              </p>
              <p className="term-text mt-2 text-base text-ink-edge">
                下一对手：<span className="text-mithril">{nextBoss.name}</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FragCount({
  color,
  n,
  label,
}: {
  color: string;
  n: number;
  label: string;
}) {
  return (
    <div
      className="pixel-panel p-3 flex flex-col items-center gap-1"
      style={{ boxShadow: `inset 0 0 0 2px ${color}33` }}
    >
      <div className="grid grid-cols-3 gap-[1px]">
        {Array.from({ length: 9 }).map((_, i) => (
          <span
            key={i}
            className="h-1.5 w-1.5"
            style={{ background: color, opacity: i % 2 ? 0.9 : 0.5 }}
          />
        ))}
      </div>
      <span className="font-pixel text-[8px] text-steel-glow">{label}</span>
      <span className="font-pixel text-sm text-ink-edge">{n}</span>
    </div>
  );
}

void RotateCcw;
void designToDataURL;
void MATERIALS;
