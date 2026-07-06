import { create } from "zustand";
import type { CameraView, OperatorConfig, RuntimeOperator, SkillConfig } from "@/game/types";

// ===== 战斗状态 =====
export interface EnemyRuntime {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  progress: number; // 0~1 路径进度
  color: string;
  dead: boolean;
}

export interface BattleLogEntry {
  id: number;
  time: number;
  type: "deploy" | "skill" | "wave" | "kill" | "objective" | "system";
  text: string;
}

interface GameStore {
  // ===== 战斗全局 =====
  battleStarted: boolean;
  battlePaused: boolean;
  battleSpeed: number; // 1, 2, 3
  battleEnded: "victory" | "defeat" | null;

  // ===== 资源 =====
  deployPoints: number;
  currentWave: number;
  totalWaves: number;
  waveInProgress: boolean;
  objectiveHp: number; // 防御目标剩余生命（v2-03 同步）
  objectiveMaxHp: number;
  prepTimer: number; // 开局准备倒计时（秒），>0 时敌方暂停出怪

  // ===== 干员 =====
  selectedOperator: OperatorConfig | null; // 待部署的干员
  deployedOperators: RuntimeOperator[];
  selectedSkillOperatorId: string | null;

  // ===== 敌方 =====
  enemies: EnemyRuntime[];

  // ===== 视角 =====
  cameraView: CameraView;
  cameraRotation: number;

  // ===== 技能演出 =====
  cinematicActive: boolean;
  cinematicSkill: SkillConfig | null;
  cinematicOperator: OperatorConfig | null;

  // ===== 战斗日志 =====
  battleLog: BattleLogEntry[];

  // ===== 设置（v19） =====
  settings: {
    particleQuality: "auto" | "high" | "medium" | "low";
    screenShake: boolean;
    scanline: boolean;
    showFps: boolean;
    theme: "default" | "ember" | "void" | "mono";
  };

  // ===== Actions =====
  startBattle: () => void;
  togglePause: () => void;
  setSpeed: (s: number) => void;
  selectOperatorForDeploy: (op: OperatorConfig | null) => void;
  deployOperator: (rt: RuntimeOperator) => void;
  updateOperator: (id: string, patch: Partial<RuntimeOperator>) => void;
  removeOperator: (id: string) => void;
  setDeployPoints: (n: number) => void;
  setObjectiveHp: (n: number) => void;
  setPrepTimer: (n: number) => void;
  setWave: (n: number, total: number, inProgress: boolean) => void;
  setEnemies: (e: EnemyRuntime[]) => void;
  setCameraView: (v: CameraView) => void;
  setCameraRotation: (r: number) => void;
  triggerCinematic: (skill: SkillConfig, op: OperatorConfig) => void;
  endCinematic: () => void;
  endBattle: (result: "victory" | "defeat") => void;
  addLog: (type: BattleLogEntry["type"], text: string) => void;
  updateSettings: (patch: Partial<GameStore["settings"]>) => void;
  reset: () => void;
}

let logId = 0;

export const useGameStore = create<GameStore>((set) => ({
  battleStarted: false,
  battlePaused: false,
  battleSpeed: 1,
  battleEnded: null,

  deployPoints: 12,
  currentWave: 0,
  totalWaves: 3,
  waveInProgress: false,
  objectiveHp: 10,
  objectiveMaxHp: 10,
  prepTimer: 3,

  selectedOperator: null,
  deployedOperators: [],
  selectedSkillOperatorId: null,

  enemies: [],

  cameraView: "tactical",
  cameraRotation: 0,

  cinematicActive: false,
  cinematicSkill: null,
  cinematicOperator: null,

  battleLog: [],

  settings: {
    particleQuality: "auto",
    screenShake: true,
    scanline: true,
    showFps: true,
    theme: "default",
  },

  startBattle: () => set({ battleStarted: true }),
  togglePause: () => set((s) => ({ battlePaused: !s.battlePaused })),
  setSpeed: (s) => set({ battleSpeed: s }),

  selectOperatorForDeploy: (op) => set({ selectedOperator: op }),

  deployOperator: (rt) =>
    set((s) => ({
      deployedOperators: [...s.deployedOperators, rt],
      deployPoints: s.deployPoints - 2,
      battleLog: [
        { id: logId++, time: Date.now(), type: "deploy" as const, text: `部署干员「${rt.config.codename}」于 (${rt.gridX}, ${rt.gridY})` },
        ...s.battleLog,
      ].slice(0, 30),
    })),

  updateOperator: (id, patch) =>
    set((s) => ({
      deployedOperators: s.deployedOperators.map((o) =>
        o.config.id === id ? { ...o, ...patch } : o
      ),
    })),

  removeOperator: (id) =>
    set((s) => ({
      deployedOperators: s.deployedOperators.filter((o) => o.config.id !== id),
    })),

  setDeployPoints: (n) => set({ deployPoints: n }),

  setObjectiveHp: (n: number) => set({ objectiveHp: Math.max(0, n) }),
  setPrepTimer: (n: number) => set({ prepTimer: Math.max(0, n) }),

  setWave: (n, total, inProgress) =>
    set({ currentWave: n, totalWaves: total, waveInProgress: inProgress }),

  setEnemies: (e) => set({ enemies: e }),

  setCameraView: (v) => set({ cameraView: v }),
  setCameraRotation: (r) => set({ cameraRotation: r }),

  triggerCinematic: (skill, op) =>
    set({ cinematicActive: true, cinematicSkill: skill, cinematicOperator: op }),

  endCinematic: () =>
    set({ cinematicActive: false, cinematicSkill: null, cinematicOperator: null }),

  endBattle: (result) =>
    set((s) => ({
      battleEnded: result,
      battlePaused: true,
      battleLog: [
        { id: logId++, time: Date.now(), type: "system" as const, text: result === "victory" ? "战斗胜利" : "战斗失败" },
        ...s.battleLog,
      ].slice(0, 30),
    })),

  addLog: (type, text) =>
    set((s) => ({
      battleLog: [
        { id: logId++, time: Date.now(), type, text },
        ...s.battleLog,
      ].slice(0, 30),
    })),

  updateSettings: (patch) =>
    set((s) => ({ settings: { ...s.settings, ...patch } })),

  reset: () =>
    set({
      battleStarted: false,
      battlePaused: false,
      battleSpeed: 1,
      battleEnded: null,
      deployPoints: 12,
      currentWave: 0,
      totalWaves: 3,
      waveInProgress: false,
      objectiveHp: 10,
      objectiveMaxHp: 10,
      prepTimer: 3,
      selectedOperator: null,
      deployedOperators: [],
      enemies: [],
      cinematicActive: false,
      cinematicSkill: null,
      cinematicOperator: null,
      battleLog: [],
    }),
}));
