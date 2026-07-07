import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Trash2, Swords } from "lucide-react";
import type {
  Equipment,
  EquipmentSlot,
  Material,
} from "@/types/game";
import { createEmptyDesign } from "@/types/game";
import {
  MATERIALS,
  STAT_POINT_BUDGET,
  totalStatCost,
} from "@/data/materials";
import { useGameStore, buildEquipment } from "@/store/gameStore";
import { designToDataURL, isDesignEmpty } from "@/utils/pixel";
import { audio } from "@/engine/audio";
import PixelCanvas from "./PixelCanvas";
import MaterialPicker from "./MaterialPicker";
import StatSliders from "./StatSliders";
import EquipmentSlots from "./EquipmentSlots";
import FragmentStock from "./FragmentStock";

const SLOT_OPTIONS: { value: EquipmentSlot; label: string }[] = [
  { value: "weapon", label: "武器" },
  { value: "armor", label: "护甲" },
  { value: "accessory", label: "饰品" },
];

export default function WorkshopPage() {
  const nav = useNavigate();
  const equipments = useGameStore((s) => s.equipments);
  const addEquipment = useGameStore((s) => s.addEquipment);
  const removeEquipment = useGameStore((s) => s.removeEquipment);
  const fragments = useGameStore((s) => s.fragments);
  const spendFragments = useGameStore((s) => s.spendFragments);

  const [slot, setSlot] = useState<EquipmentSlot>("weapon");
  const [material, setMaterial] = useState<Material>("iron");
  const [name, setName] = useState("新装备");
  const [design, setDesign] = useState(createEmptyDesign);
  const [stats, setStats] = useState({
    attack: 5,
    defense: 5,
    durabilityMax: 5,
    weight: 4,
  });
  const [error, setError] = useState<string | null>(null);

  const cfg = MATERIALS[material];
  const total = totalStatCost(stats);
  const overBudget = total > STAT_POINT_BUDGET;
  const emptyDesign = isDesignEmpty(design);
  const forgeCost = cfg.forgeCost;
  const hasFragments = fragments[material] >= forgeCost;

  const previewIcon = useMemo(
    () => (emptyDesign ? "" : designToDataURL(design, 6)),
    [design, emptyDesign]
  );

  const reset = () => {
    setDesign(createEmptyDesign());
    setName("新装备");
    setError(null);
  };

  const forge = () => {
    setError(null);
    if (overBudget) {
      setError("总点数超过上限，无法锻造");
      return;
    }
    if (emptyDesign) {
      setError("请先绘制装备外观");
      return;
    }
    if (!hasFragments) {
      setError(`碎片不足：需要 ${forgeCost} 个 ${cfg.cn}碎片`);
      return;
    }
    const ok = spendFragments({ [material]: forgeCost } as Pick<
      typeof fragments,
      Material
    >);
    if (!ok) {
      setError("碎片扣除失败");
      return;
    }
    const eq = buildEquipment({
      slot,
      name: name.trim() || "未命名装备",
      material,
      design,
      stats,
    });
    addEquipment(eq);
    audio.play("menuSelect");
    setError(null);
    reset();
  };

  return (
    <div className="min-h-screen w-full px-4 py-6 md:px-8">
      {/* 顶栏 */}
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
        <h1 className="pixel-title text-lg text-forge">装备工坊</h1>
        <button
          type="button"
          onClick={() => {
            audio.play("menuSelect");
            nav("/battle");
          }}
          className="pixel-btn pixel-btn--forge"
        >
          <Swords className="mr-2 inline h-4 w-4" strokeWidth={3} />
          前往战斗
        </button>
      </header>

      {/* 主网格：左画板 / 中属性 / 右装备槽 */}
      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr_360px] gap-6">
        {/* 左：画板 + 名称 + 槽位 */}
        <section className="pixel-panel p-4 flex flex-col gap-4">
          <div>
            <span className="pixel-label">装备名称</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 12))}
              className="mt-2 w-full bg-ink-deep border-2 border-ink-edge px-3 py-2 term-text text-base text-ink-edge focus:border-forge outline-none"
            />
          </div>
          <div>
            <span className="pixel-label">槽位 · SLOT</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {SLOT_OPTIONS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSlot(s.value)}
                  className={`pixel-btn py-2 ${
                    slot === s.value ? "pixel-btn--forge" : ""
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <PixelCanvas
            design={design}
            onChange={setDesign}
            borderColor={cfg.color}
          />
          {/* 实时预览 */}
          <div className="flex items-center gap-4 pixel-panel p-3">
            <div className="h-16 w-16 border-2 border-ink-edge bg-ink-deep flex items-center justify-center">
              {previewIcon ? (
                <img
                  src={previewIcon}
                  alt="预览"
                  className="pixelated h-12 w-12"
                />
              ) : (
                <span className="term-text text-2xl text-steel">?</span>
              )}
            </div>
            <div className="flex-1">
              <div className="font-pixel text-[10px] text-ink-edge">
                {name || "未命名"}
              </div>
              <div className="term-text text-sm text-steel-glow">
                {cfg.cn} · {slot}
              </div>
              <div className="term-text text-xs text-steel mt-1">
                消耗 {forgeCost} 个 {cfg.cn}碎片
              </div>
            </div>
          </div>
        </section>

        {/* 中：材质 + 属性 + 锻造 */}
        <section className="flex flex-col gap-6">
          <div className="pixel-panel p-4">
            <MaterialPicker value={material} onChange={setMaterial} />
          </div>
          <div className="pixel-panel p-4">
            <StatSliders
              stats={stats}
              material={material}
              onChange={setStats}
            />
          </div>
          {error && (
            <div className="pixel-panel p-3 border-danger">
              <p className="term-text text-base text-danger animate-blink">
                ! {error}
              </p>
            </div>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={reset}
              className="pixel-btn flex-1"
            >
              清空设计
            </button>
            <button
              type="button"
              onClick={forge}
              disabled={overBudget || emptyDesign || !hasFragments}
              className="pixel-btn pixel-btn--forge flex-[2]"
            >
              <Save className="mr-2 inline h-4 w-4" strokeWidth={3} />
              锻造装备 ({forgeCost})
            </button>
          </div>
        </section>

        {/* 右：双人装备槽 + 碎片库存 + 装备列表 */}
        <section className="flex flex-col gap-4">
          <EquipmentSlots
            player="p1"
            title="玩家 1 · 战士"
            accent="#ff7a18"
          />
          <EquipmentSlots
            player="p2"
            title="玩家 2 · 游侠"
            accent="#3ad6c2"
          />
          <FragmentStock />

          <div className="pixel-panel p-4">
            <span className="pixel-label">装备库 ({equipments.length})</span>
            <div className="mt-3 max-h-72 overflow-y-auto space-y-2 pr-1">
              {equipments.length === 0 ? (
                <p className="term-text text-sm text-steel-glow py-6 text-center">
                  尚未锻造任何装备
                </p>
              ) : (
                equipments.map((e) => <EquipmentRow key={e.id} eq={e} onDelete={() => {
                  audio.play("break");
                  removeEquipment(e.id);
                }} />)
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function EquipmentRow({ eq, onDelete }: { eq: Equipment; onDelete: () => void }) {
  const icon = useMemo(() => designToDataURL(eq.design, 4), [eq.design]);
  const cfg = MATERIALS[eq.material];
  const pct = (eq.durability / eq.stats.durabilityMax) * 100;
  return (
    <div
      className="pixel-panel p-2 flex items-center gap-2"
      style={{ boxShadow: `inset 0 0 0 1px ${cfg.color}55` }}
    >
      <img src={icon} alt={eq.name} className="pixelated h-8 w-8" />
      <div className="flex-1 min-w-0">
        <div className="font-pixel text-[8px] text-ink-edge truncate">
          {eq.name}
        </div>
        <div className="term-text text-xs text-steel-glow">
          {cfg.cn} · {eq.slot} · ATK{eq.stats.attack} DEF{eq.stats.defense}
        </div>
        <div className={`durability-bar mt-1 ${pct <= 30 ? "is-low" : ""}`}>
          <span style={{ width: `${pct}%` }} />
        </div>
      </div>
      <button
        type="button"
        onClick={onDelete}
        className="pixel-btn pixel-btn--danger px-2 py-2 text-[8px]"
        title="销毁"
      >
        <Trash2 className="h-3 w-3" strokeWidth={3} />
      </button>
    </div>
  );
}
