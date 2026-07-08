# 技术架构：HOLO-STRIKE

## 1. 架构设计

```mermaid
flowchart TD
    subgraph FE["前端层 (Browser)"]
        UI["React UI 层<br/>菜单/HUD/结算面板"]
        GAME["游戏引擎层<br/>GameLoop + Raycaster + AI"]
        RENDER["渲染层<br/>Canvas 2D 伪3D + DOM HUD"]
    end
    subgraph DATA["数据层 (In-Memory)"]
        STATE["GameState<br/>玩家/敌人/关卡"]
        MAP["MapData<br/>2D网格地图"]
    end
    UI <--> GAME
    GAME <--> STATE
    GAME <--> MAP
    GAME --> RENDER
```

无后端、无外部服务。所有数据驻留浏览器内存，刷新即重置。

## 2. 技术说明

- **前端框架**：React 18 + TypeScript
- **样式方案**：Tailwind CSS 3 + 自定义 CSS 变量（HUD 主题色）
- **构建工具**：Vite 5
- **渲染**：HTML5 Canvas 2D Context（光线投射算法实现伪 3D）
- **HUD 更新策略**：高频数据（生命/弹药/准星/雷达）通过 `useRef` + `requestAnimationFrame` 直接操作 DOM，避免 React 每帧 reconcile；低频 UI（菜单、结算）走 React state
- **字体**：Orbitron（标题）、Share Tech Mono（数据），通过 `@fontsource` 引入
- **资源**：纯程序化绘制，无外部图片资源
- **后端**：无
- **数据库**：无

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 启动菜单页（含自检动画与主菜单） |
| `/combat` | 战斗主界面（伪 3D + 全息 HUD） |
| `/result` | 结算页（胜利/失败共用，参数区分） |

使用 `react-router-dom@6` 管理路由；游戏状态通过 React Context + Zustand 风格的轻量 store 在路由切换间传递（击杀数、生存时间等）。

## 4. 游戏引擎核心模块

### 4.1 Raycaster（光线投射渲染器）

- 输入：玩家 `(x, y, dir)` + 2D 地图网格
- 对屏幕每一列（步长 2px）投射一条光线，DDA 算法求交
- 计算墙壁高度 `lineHeight = screenHeight / perpWallDist`
- 绘制墙壁竖条，按距离明暗衰减 + 朝向阴影
- 绘制地板/天花板线性渐变
- Z-Buffer：保存每列墙壁距离，用于精灵遮挡判定

### 4.2 Sprite Renderer（精灵渲染）

- 敌人/物品作为 billboard 精灵
- 使用 Z-Buffer 做遮挡剔除
- 按距离从远到近排序绘制
- 程序化生成敌人精灵（机械哨兵：八面体 + 红眼 + 描边）

### 4.3 Player Controller

- WASD 移动（碰撞检测：圆形玩家 vs 网格墙）
- 鼠标 X 控制偏航（yaw），鼠标 Y 控制俯仰（pitch，限制范围 ±15°）
- Pointer Lock API 锁定鼠标
- 左键开火（半自动，带射速上限），R 换弹

### 4.4 Enemy AI（状态机）

- `PATROL`：在巡逻点间游走
- `CHASE`：视线/距离触发，向玩家移动
- `ATTACK`：进入射程周期性发射弹幕（hitscan + 视觉射线）
- 受击扣血、闪烁、死亡后从更新列表移除

### 4.5 HUD Controller

- 独立于 React 的 RAF 循环，每帧从 GameState 读取数据
- 直接更新 DOM 节点（通过 ref）：准星缩放、护盾环周长、弹药数字、雷达敌人点位、罗盘偏移
- 损伤方向指示：根据受击来源角度点亮四角对应三角

## 5. 关卡数据结构

```typescript
// 2D 网格地图，1=墙，0=空地，不同数字代表不同纹理
type GameMap = number[][];

// 玩家状态
interface PlayerState {
  x: number; y: number; dir: number; // 朝向弧度
  pitch: number;                     // 俯仰角
  hp: number; maxHp: number;
  shield: number; maxShield: number;
  ammo: number; magSize: number;
  reserveAmmo: number;
  reloading: boolean;
  weapon: 'PULSE' | 'RAILGUN';
}

// 敌人状态
interface EnemyState {
  id: string;
  x: number; y: number;
  hp: number; maxHp: number;
  state: 'PATROL' | 'CHASE' | 'ATTACK' | 'DEAD';
  patrolTarget: { x: number; y: number } | null;
  lastAttack: number;
  hitFlash: number; // 受击闪烁计时
}

// 关卡定义
interface LevelDef {
  map: GameMap;
  playerStart: { x: number; y: number; dir: number };
  enemies: Array<{ x: number; y: number; hp?: number }>;
  exitCell: { x: number; y: number };
}
```

## 6. 性能预算与优化

- 光线投射列宽 2px（1080p 下约 960 列）
- 精灵数量上限 16，超出按距离裁剪
- HUD 高频更新走 `useRef` 直操 DOM，不进 React 调度
- Canvas 使用 `imageSmoothingEnabled = false` 保持像素感
- 雾化通过预计算的距离色阶 LUT 实现，避免每像素 hsl 转换
- 移动端检测后展示引导页，不启动游戏循环
