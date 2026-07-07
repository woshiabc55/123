## 1. 架构设计

```mermaid
flowchart TD
    subgraph Frontend["前端层（浏览器）"]
        A1["React UI 层"]
        A2["Canvas 渲染层（竞技场 + 粒子）"]
        A3["游戏状态机（Redux/Zustand）"]
    end
    subgraph Data["数据层"]
        B1["localStorage 持久化"]
        B2["内存游戏状态"]
    end
    subgraph External["外部资源"]
        C1["Press Start 2P / VT323 字体 CDN"]
        C2["8-bit 音效（Web Audio 合成）"]
    end
    A1 --> A3
    A2 --> A3
    A3 --> B2
    B2 --> B1
    A1 --> C1
    A2 --> C2
```

无后端服务，所有数据本地持久化。前端单页应用 + Canvas 双层渲染：React 负责菜单与工坊 UI，Canvas 负责战斗场景与像素粒子（性能与像素精度需求）。

## 2. 技术栈

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式**：TailwindCSS@3（像素风工具类 + CSS 变量主题）
- **状态管理**：Zustand（轻量，适合游戏状态机）
- **Canvas**：原生 Canvas 2D API（不引入重型游戏引擎，保持像素精度与体积可控）
- **字体**：Google Fonts CDN（Press Start 2P + VT323）
- **音效**：Web Audio API 合成 8-bit 音效，无外部音频文件
- **持久化**：localStorage（装备设计、碎片库存、最高记录）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 主菜单页 |
| `/workshop` | 装备工坊页（设计 + 管理） |
| `/battle` | 战斗竞技场页 |
| `/result` | 战斗结算页 |

## 4. 游戏状态数据模型

### 4.1 核心 TypeScript 类型

```typescript
type Material = 'iron' | 'steel' | 'mithril';

interface PixelDesign {
  grid: string[][];        // 8x8 颜色码二维数组，空为 null
}

interface Equipment {
  id: string;
  slot: 'weapon' | 'armor' | 'accessory';
  name: string;
  material: Material;
  design: PixelDesign;
  stats: {
    attack: number;
    defense: number;
    durabilityMax: number;
    weight: number;
  };
  durability: number;      // 当前耐久
  totalPointCost: number;  // 用于平衡校验
}

interface PlayerState {
  hp: number;
  hpMax: number;
  equipments: Equipment[]; // 长度 3
  fragments: Record<Material, number>;
}

interface PixelParticle {
  x: number; y: number;
  vx: number; vy: number;
  size: number;            // 1 或 2
  color: string;
  life: number;            // 帧数
  material: Material;
  state: 'fly' | 'bounce' | 'attract';
}

interface BossState {
  hp: number;
  hpMax: number;
  attackPattern: number;
  x: number; y: number;
}
```

### 4.2 材质配置表

| 材质 | 耐久上限系数 | 攻击系数 | 防御系数 | 锻造碎片成本 | 碎片掉落色 |
|------|--------------|----------|----------|--------------|------------|
| 铁 iron | ×1.0 | ×1.0 | ×1.0 | 5 铁碎片 | `#8b5e3c` |
| 钢 steel | ×1.4 | ×1.1 | ×1.2 | 5 钢碎片 | `#6b7280` |
| 秘银 mithril | ×2.0 | ×1.3 | ×1.4 | 5 秘银碎片 | `#3ad6c2` |

### 4.3 耐久度规则

- 玩家普通攻击：自身武器 -1 耐久
- 玩家受击：所装备护甲 -2 耐久（无护甲则扣血）
- 玩家破防（连续受击）：所有装备 -3 耐久
- 装备耐久归零：破碎，立即从装备槽消失，按材质掉落对应像素碎片（数量 = 锻造成本的 50%）
- 战斗结算：未破碎装备保留当前耐久，需回工坊消耗碎片修复

### 4.4 像素粒子系统

- 最大同屏粒子数：300（超出后丢弃最远或合并）
- 物理：初速 (随机 ±3, -4~-7)、重力 0.25/帧、地面反弹系数 0.4、空气阻力 0.99
- 拾取：角色 80px 范围内粒子切换为 attract 状态，向角色中心加速
- 寿命：未拾取 90 帧后淡出消失

## 5. 渲染分层

| 层 | 技术 | 内容 | 帧率 |
|----|------|------|------|
| UI 层 | React + Tailwind | 菜单、工坊、HUD、结算 | 按需重渲染 |
| 场景层 | Canvas 2D | 竞技场背景、角色、Boss | 60 FPS |
| 粒子层 | Canvas 2D（同场景 canvas 叠加） | 像素掉落粒子 | 60 FPS |

战斗页面采用单一 Canvas，先绘制场景再绘制粒子，每帧 clear + redraw。UI HUD 用 React 绝对定位覆盖在 Canvas 上方。

## 6. 双人键位

| 操作 | 玩家1（战士） | 玩家2（游侠） |
|------|---------------|---------------|
| 移动 | W A S D | 方向键 |
| 攻击 | F | / |
| 防御 | G | . |
| 闪避 | H | , |
| 拾取碎片 | 自动靠近吸附 | 自动靠近吸附 |

## 7. 持久化设计

localStorage 键：

- `pixelforge.equipments`：已设计装备列表
- `pixelforge.fragments`：`{ iron, steel, mithril }` 数量
- `pixelforge.bestRecord`：击败 Boss 数最高记录
- `pixelforge.player1.loadout` / `pixelforge.player2.loadout`：当前装备槽

## 8. 目录结构

```
pixelforge-arena/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── store/
│   │   └── gameStore.ts          # Zustand 全局状态
│   ├── data/
│   │   ├── materials.ts          # 材质配置表
│   │   └── bosses.ts            # Boss 配置
│   ├── types/
│   │   └── game.ts              # 核心类型定义
│   ├── components/
│   │   ├── menu/
│   │   │   ├── MainMenu.tsx
│   │   │   └── PixelRain.tsx    # 主菜单背景像素雨
│   │   ├── workshop/
│   │   │   ├── PixelCanvas.tsx  # 8x8 设计画板
│   │   │   ├── MaterialPicker.tsx
│   │   │   ├── StatSliders.tsx
│   │   │   ├── EquipmentSlots.tsx
│   │   │   └── FragmentStock.tsx
│   │   ├── battle/
│   │   │   ├── BattleCanvas.tsx # 战斗主 canvas
│   │   │   ├── BattleHUD.tsx    # 双人 HUD
│   │   │   └── Player.ts        # 玩家逻辑
│   │   └── result/
│   │       ├── ResultReport.tsx
│   │       └── FragmentRecycle.tsx
│   ├── engine/
│   │   ├── particleSystem.ts    # 像素粒子系统
│   │   ├── durabilitySystem.ts # 耐久度规则
│   │   ├── bossAI.ts            # Boss AI 状态机
│   │   └── audio.ts             # Web Audio 8-bit 合成
│   ├── hooks/
│   │   ├── useGameLoop.ts       # requestAnimationFrame 封装
│   │   └── useKeyboard.ts       # 双人键位映射
│   └── utils/
│       ├── pixel.ts             # 像素绘制工具
│       └── storage.ts          # localStorage 封装
└── .trae/
    └── documents/
        ├── PRD.md
        └── TechnicalArchitecture.md
```

## 9. 关键性能与体验约束

- 首屏加载 < 2s（无重型依赖，字体走 CDN display=swap）
- 战斗场景稳定 60 FPS（粒子峰值时降级到 50 FPS 仍可接受）
- 像素绘制禁用浏览器抗锯齿：`ctx.imageSmoothingEnabled = false`
- Canvas 分辨率适配 devicePixelRatio 但不超过 2，避免高分屏掉帧
- 所有音效用 Web Audio 合成方波/三角波，避免音频文件加载
