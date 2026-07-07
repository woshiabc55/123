import { create } from "zustand";
import type {
  BattleResult,
  Equipment,
  FragmentBag,
  PlayerId,
  PlayerLoadout,
} from "@/types/game";
import { createEmptyDesign } from "@/types/game";
import {
  MATERIALS,
  PLAYER_BASE_HP,
  computeDurabilityMax,
} from "@/data/materials";
import { storage } from "@/utils/storage";
import { nextId } from "@/utils/pixel";

interface GameStoreState {
  // 工坊数据
  equipments: Equipment[];
  fragments: FragmentBag;
  bossIndex: number;
  bestRecord: number;

  // 当前加载到战斗中的玩家
  loadouts: Record<PlayerId, PlayerLoadout>;

  // 上一场战斗结果
  lastResult: BattleResult | null;

  // 动作
  hydrate: () => void;
  addEquipment: (eq: Equipment) => void;
  removeEquipment: (id: string) => void;
  repairEquipment: (player: PlayerId, slotIndex: number) => void;
  equipToPlayer: (player: PlayerId, slotIndex: number, eq: Equipment) => void;
  unequipFromPlayer: (player: PlayerId, slotIndex: number) => void;
  spendFragments: (bag: Partial<FragmentBag>) => boolean;
  grantFragments: (bag: Partial<FragmentBag>) => void;
  setBossIndex: (n: number) => void;
  recordBattle: (result: BattleResult) => void;
  resetAll: () => void;
}

const initialLoadouts: Record<PlayerId, PlayerLoadout> = {
  p1: { hp: PLAYER_BASE_HP, hpMax: PLAYER_BASE_HP, equipments: [null, null, null] },
  p2: { hp: PLAYER_BASE_HP, hpMax: PLAYER_BASE_HP, equipments: [null, null, null] },
};

export const useGameStore = create<GameStoreState>((set, get) => ({
  equipments: [],
  fragments: { iron: 0, steel: 0, mithril: 0 },
  bossIndex: 0,
  bestRecord: 0,
  loadouts: initialLoadouts,
  lastResult: null,

  hydrate: () => {
    const equipments = storage.loadEquipments();
    const fragments = storage.loadFragments();
    const bestRecord = storage.loadBestRecord();
    const l1 = storage.loadLoadout(1);
    const l2 = storage.loadLoadout(2);
    set({
      equipments,
      fragments,
      bestRecord,
      loadouts: { p1: l1, p2: l2 },
    });
  },

  addEquipment: (eq) => {
    const list = [...get().equipments, eq];
    storage.saveEquipments(list);
    set({ equipments: list });
  },

  removeEquipment: (id) => {
    const list = get().equipments.filter((e) => e.id !== id);
    storage.saveEquipments(list);
    // 同步从两个玩家装备槽卸下
    const { loadouts } = get();
    const next: Record<PlayerId, PlayerLoadout> = { ...loadouts };
    (["p1", "p2"] as PlayerId[]).forEach((p) => {
      next[p] = {
        ...loadouts[p],
        equipments: loadouts[p].equipments.map((e) =>
          e && e.id === id ? null : e
        ),
      };
    });
    storage.saveLoadout(1, next.p1);
    storage.saveLoadout(2, next.p2);
    set({ equipments: list, loadouts: next });
  },

  repairEquipment: (player, slotIndex) => {
    const { loadouts } = get();
    const eq = loadouts[player].equipments[slotIndex];
    if (!eq) return;
    const cfg = MATERIALS[eq.material];
    const need = Math.ceil((eq.stats.durabilityMax - eq.durability) / 6);
    if (need <= 0) return;
    const bag = get().fragments;
    if (bag[eq.material] < need) return;
    const repaired: Equipment = { ...eq, durability: eq.stats.durabilityMax };
    const next: Record<PlayerId, PlayerLoadout> = { ...loadouts };
    next[player] = {
      ...loadouts[player],
      equipments: loadouts[player].equipments.map((e, i) =>
        i === slotIndex ? repaired : e
      ),
    };
    const newBag: FragmentBag = {
      ...bag,
      [eq.material]: bag[eq.material] - need,
    };
    storage.saveLoadout(player === "p1" ? 1 : 2, next[player]);
    storage.saveFragments(newBag);
    set({ loadouts: next, fragments: newBag });
  },

  equipToPlayer: (player, slotIndex, eq) => {
    const { loadouts } = get();
    const next: Record<PlayerId, PlayerLoadout> = { ...loadouts };
    next[player] = {
      ...loadouts[player],
      equipments: loadouts[player].equipments.map((e, i) =>
        i === slotIndex ? { ...eq, durability: eq.durability } : e
      ),
    };
    storage.saveLoadout(player === "p1" ? 1 : 2, next[player]);
    set({ loadouts: next });
  },

  unequipFromPlayer: (player, slotIndex) => {
    const { loadouts } = get();
    const next: Record<PlayerId, PlayerLoadout> = { ...loadouts };
    next[player] = {
      ...loadouts[player],
      equipments: loadouts[player].equipments.map((e, i) =>
        i === slotIndex ? null : e
      ),
    };
    storage.saveLoadout(player === "p1" ? 1 : 2, next[player]);
    set({ loadouts: next });
  },

  spendFragments: (bag) => {
    const cur = get().fragments;
    const next: FragmentBag = { ...cur };
    for (const k of ["iron", "steel", "mithril"] as const) {
      const cost = bag[k] ?? 0;
      if (next[k] < cost) return false;
    }
    for (const k of ["iron", "steel", "mithril"] as const) {
      const cost = bag[k] ?? 0;
      next[k] -= cost;
    }
    storage.saveFragments(next);
    set({ fragments: next });
    return true;
  },

  grantFragments: (bag) => {
    const cur = get().fragments;
    const next: FragmentBag = { ...cur };
    for (const k of ["iron", "steel", "mithril"] as const) {
      next[k] += bag[k] ?? 0;
    }
    storage.saveFragments(next);
    set({ fragments: next });
  },

  setBossIndex: (n) => {
    storage.saveBestRecord(Math.max(get().bestRecord, n));
    set({ bossIndex: n });
  },

  recordBattle: (result) => {
    // 持久化损耗后的装备状态
    ["p1", "p2"].forEach((p) => {
      const pid = p as PlayerId;
      const eqList = result.players[pid];
      const loadout = get().loadouts[pid];
      const nextEq = loadout.equipments.map((e, i) => {
        if (!e) return null;
        const r = eqList[i];
        if (!r) return e;
        if (r.broken) return null;
        return { ...e, durability: r.durabilityAfter };
      });
      const next: PlayerLoadout = {
        ...loadout,
        hp: PLAYER_BASE_HP, // 每场战斗后回满血
        hpMax: PLAYER_BASE_HP,
        equipments: nextEq,
      };
      storage.saveLoadout(pid === "p1" ? 1 : 2, next);
    });
    // 回收碎片
    const cur = get().fragments;
    const rec = result.recoveredFragments;
    const next: FragmentBag = {
      iron: cur.iron + rec.iron,
      steel: cur.steel + rec.steel,
      mithril: cur.mithril + rec.mithril,
    };
    storage.saveFragments(next);
    // 更新最佳记录
    if (result.victory) {
      const newBest = Math.max(get().bestRecord, get().bossIndex + 1);
      storage.saveBestRecord(newBest);
      set({
        fragments: next,
        lastResult: result,
        bestRecord: newBest,
      });
    } else {
      set({ fragments: next, lastResult: result });
    }
  },

  resetAll: () => {
    storage.reset();
    set({
      equipments: [],
      fragments: { iron: 30, steel: 12, mithril: 4 },
      bossIndex: 0,
      bestRecord: 0,
      loadouts: initialLoadouts,
      lastResult: null,
    });
  },
}));

/** 工厂：构造一件新装备（耐久按材质计算） */
export function buildEquipment(input: {
  slot: Equipment["slot"];
  name: string;
  material: Equipment["material"];
  design?: Equipment["design"];
  stats: Equipment["stats"];
}): Equipment {
  const cfg = MATERIALS[input.material];
  const max = computeDurabilityMax(input.stats.durabilityMax, input.material);
  return {
    id: nextId("eq"),
    slot: input.slot,
    name: input.name,
    material: input.material,
    design: input.design ?? createEmptyDesign(),
    stats: {
      attack: Math.round(input.stats.attack * cfg.attackMul),
      defense: Math.round(input.stats.defense * cfg.defenseMul),
      durabilityMax: max,
      weight: input.stats.weight,
    },
    durability: max,
  };
}
