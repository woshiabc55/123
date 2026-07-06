import type { StageConfig, GridCell } from "../types";

// ===== 生成 8 列 x 10 行的关卡网格 =====
const COLS = 8;
const ROWS = 10;

function buildCells(): GridCell[] {
  const cells: GridCell[] = [];
  // 敌方路径：沿第 4 列从顶部一直走到底部
  const pathCol = 4;
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      let type: GridCell["type"] = "block";
      // 路径单元
      if (x === pathCol) {
        type = "path";
      } else {
        // 部署区：路径两侧 1-2 格内可部署
        const dist = Math.abs(x - pathCol);
        if (dist <= 2 && y >= 1 && y <= ROWS - 2) {
          type = "deploy";
        }
      }
      cells.push({ x, y, type });
    }
  }
  // 设置目标点（终点）
  cells.forEach((c) => {
    if (c.x === pathCol && c.y === ROWS - 1) c.type = "objective";
  });
  return cells;
}

// 敌方路径（网格坐标）
const enemyPath = Array.from({ length: ROWS }, (_, y) => ({ x: 4, y }));

export const STAGE: StageConfig = {
  id: "stage_01",
  name: "残烬走廊",
  codename: "STAGE-01 / ASH CORRIDOR",
  gridSize: { cols: COLS, rows: ROWS },
  cells: buildCells(),
  deployPoints: 12,
  enemyPath,
  waves: [
    {
      index: 0,
      spawns: [
        { id: "e1", name: "感染者", hp: 600, atk: 80, speed: 38, pathIndex: 0, delay: 0, color: "#ff2e63" },
        { id: "e2", name: "感染者", hp: 600, atk: 80, speed: 38, pathIndex: 0, delay: 1200, color: "#ff2e63" },
        { id: "e3", name: "感染者", hp: 600, atk: 80, speed: 38, pathIndex: 0, delay: 2400, color: "#ff2e63" },
        { id: "e4", name: "源石虫", hp: 380, atk: 50, speed: 52, pathIndex: 0, delay: 3000, color: "#ffd166" },
      ],
    },
    {
      index: 1,
      spawns: [
        { id: "e5", name: "重装卫士", hp: 1400, atk: 120, speed: 30, pathIndex: 0, delay: 0, color: "#8b5cf6" },
        { id: "e6", name: "源石虫", hp: 380, atk: 50, speed: 52, pathIndex: 0, delay: 800, color: "#ffd166" },
        { id: "e7", name: "源石虫", hp: 380, atk: 50, speed: 52, pathIndex: 0, delay: 1400, color: "#ffd166" },
        { id: "e8", name: "狙击手", hp: 720, atk: 180, speed: 42, pathIndex: 0, delay: 2200, color: "#00d4ff" },
      ],
    },
    {
      index: 2,
      spawns: [
        { id: "e9", name: "重装卫士", hp: 1400, atk: 120, speed: 30, pathIndex: 0, delay: 0, color: "#8b5cf6" },
        { id: "e10", name: "重装卫士", hp: 1400, atk: 120, speed: 30, pathIndex: 0, delay: 1500, color: "#8b5cf6" },
        { id: "e11", name: "术师", hp: 980, atk: 240, speed: 36, pathIndex: 0, delay: 2500, color: "#ff2e63" },
        { id: "e12", name: "BOSS · 焚骨者", hp: 4800, atk: 320, speed: 26, pathIndex: 0, delay: 4000, color: "#ffd166" },
      ],
    },
  ],
};

// 视角配置
export const CAMERA_VIEWS = [
  { id: "tactical", label: "战术俯视", labelEn: "TACTICAL", icon: "grid" },
  { id: "isometric", label: "等距侧视", labelEn: "ISOMETRIC", icon: "box" },
  { id: "closeup", label: "近景特写", labelEn: "CLOSEUP", icon: "zoom-in" },
  { id: "free", label: "自由旋转", labelEn: "FREE", icon: "orbit" },
] as const;
