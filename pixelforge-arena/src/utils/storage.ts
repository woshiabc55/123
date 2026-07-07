import type {
  Equipment,
  FragmentBag,
  PlayerLoadout,
} from "@/types/game";
import { PLAYER_BASE_HP } from "@/data/materials";

const KEYS = {
  equipments: "pixelforge.equipments",
  fragments: "pixelforge.fragments",
  bestRecord: "pixelforge.bestRecord",
  loadout1: "pixelforge.player1.loadout",
  loadout2: "pixelforge.player2.loadout",
} as const;

const DEFAULT_FRAGMENTS: FragmentBag = { iron: 30, steel: 12, mithril: 4 };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota errors */
  }
}

export const storage = {
  loadEquipments(): Equipment[] {
    return read<Equipment[]>(KEYS.equipments, []);
  },
  saveEquipments(list: Equipment[]): void {
    write(KEYS.equipments, list);
  },
  loadFragments(): FragmentBag {
    return read<FragmentBag>(KEYS.fragments, DEFAULT_FRAGMENTS);
  },
  saveFragments(bag: FragmentBag): void {
    write(KEYS.fragments, bag);
  },
  loadBestRecord(): number {
    return read<number>(KEYS.bestRecord, 0);
  },
  saveBestRecord(n: number): void {
    write(KEYS.bestRecord, n);
  },
  loadLoadout(player: 1 | 2): PlayerLoadout {
    const key = player === 1 ? KEYS.loadout1 : KEYS.loadout2;
    return read<PlayerLoadout>(key, {
      hp: PLAYER_BASE_HP,
      hpMax: PLAYER_BASE_HP,
      equipments: [null, null, null],
    });
  },
  saveLoadout(player: 1 | 2, loadout: PlayerLoadout): void {
    write(player === 1 ? KEYS.loadout1 : KEYS.loadout2, loadout);
  },
  reset(): void {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  },
};

export const STORAGE_KEYS = KEYS;
