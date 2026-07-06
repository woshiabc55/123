// ===== 干员职业枚举 =====
export type OperatorClass =
  | "guard"
  | "sniper"
  | "caster"
  | "medic"
  | "defender"
  | "support";

// ===== 技能范围类型 =====
export type SkillRange = "self" | "cross" | "aoe" | "line" | "fan";

// ===== 技能演出调色板 =====
export type CinematicPalette = "cyan" | "magenta" | "gold" | "violet" | "jade";

// ===== 技能配置 =====
export interface SkillConfig {
  id: string;
  name: string;
  nameEn: string;
  type: "auto" | "manual" | "awakening";
  cost: number; // 部署点 / 能量消耗
  duration: number; // 持续帧数
  range: SkillRange;
  palette: CinematicPalette;
  description: string;
  tagline: string; // 演出标语
  damage: number;
}

// ===== 干员配置 =====
export interface OperatorConfig {
  id: string;
  codename: string; // 代号
  codenameEn: string;
  rarity: 4 | 5 | 6;
  class: OperatorClass;
  faction: string;
  title: string; // 头衔
  bio: string;
  color: string; // 主色（CSS）
  accent: string; // 副色
  stats: {
    hp: number;
    atk: number;
    def: number;
    res: number; // 法抗
    spd: number;
    crit: number;
  };
  skills: SkillConfig[];
  portraitHue: number; // 立绘色调（用于程序化生成）
}

// ===== 网格单元 =====
export type CellType = "deploy" | "path" | "block" | "objective";

export interface GridCell {
  x: number;
  y: number;
  type: CellType;
}

// ===== 敌方波次 =====
export interface EnemySpawn {
  id: string;
  name: string;
  hp: number;
  atk: number;
  speed: number; // 像素/秒
  pathIndex: number; // 走第几条路径
  delay: number; // 出场延迟（毫秒）
  color: string;
}

export interface WaveConfig {
  index: number;
  spawns: EnemySpawn[];
}

// ===== 关卡配置 =====
export interface StageConfig {
  id: string;
  name: string;
  codename: string;
  gridSize: { cols: number; rows: number };
  cells: GridCell[];
  deployPoints: number;
  enemyPath: { x: number; y: number }[]; // 网格坐标路径
  waves: WaveConfig[];
}

// ===== 视角模式 =====
export type CameraView =
  | "tactical"
  | "isometric"
  | "closeup"
  | "free";

// ===== 干员实体（运行时） =====
export interface RuntimeOperator {
  config: OperatorConfig;
  gridX: number;
  gridY: number;
  facing: "up" | "down" | "left" | "right";
  energy: number; // 0~100
  hp: number;
  maxHp: number;
  skillCooldown: number;
  skillReady: boolean;
}
