# 《方舟指令》- 技术架构文档

## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端展示层"
        "React UI 框架" --> "页面路由"
        "页面路由" --> "战术作战页"
        "页面路由" --> "干员档案页"
        "页面路由" --> "战报回放页"
    end
    subgraph "游戏引擎层"
        "战术作战页" --> "Phaser 3 游戏实例"
        "Phaser 3 游戏实例" --> "战场场景 Scene"
        "Phaser 3 游戏实例" --> "技能演出 Scene"
        "战场场景 Scene" --> "节点网格系统"
        "战场场景 Scene" --> "干员实体系统"
        "战场场景 Scene" --> "敌方波次系统"
        "技能演出 Scene" --> "粒子系统"
        "技能演出 Scene" --> "镜头控制系统"
    end
    subgraph "数据层"
        "干员配置数据" --> "战场场景 Scene"
        "技能配置数据" --> "技能演出 Scene"
        "关卡配置数据" --> "战场场景 Scene"
    end
    subgraph "动画与特效"
        "GSAP" --> "React UI 过渡"
        "GSAP" --> "镜头动画"
        "Phaser 粒子" --> "技能演出 Scene"
    end
```

## 2. 技术说明
- **前端框架**：React@18 + tailwindcss@3 + vite
- **初始化工具**：vite-init
- **游戏引擎**：Phaser@3.80（战场渲染、节点逻辑、粒子系统、镜头控制）
- **动画库**：GSAP@3.12（UI 过渡、镜头动画、时间轴）
- **后端**：无（纯前端单机演示，数据使用内置 Mock）
- **数据存储**：内存 + 内置 JSON 配置（干员、技能、关卡）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| `/` | 进入主入口，自动跳转至作战页 |
| `/battle` | 战术作战页（主战场，Phaser 实例挂载点） |
| `/archive` | 干员档案页（立绘、技能图鉴、六维图） |
| `/replay` | 战报回放页（时间轴、多机位回放） |

## 4. 游戏引擎架构

### 4.1 Phaser 场景结构
```
Phaser.Game
├── BootScene        // 资源预加载、全局配置
├── BattleScene      // 主战场（节点网格、干员、敌方）
│   ├── GridSystem        // 节点网格管理
│   ├── OperatorManager   // 干员实体与攻击逻辑
│   ├── EnemyWaveManager  // 敌方波次与路径
│   ├── CameraRig         // 多视角镜头控制
│   └── SelectionSystem   // 部署/选中交互
└── SkillCinematicScene // 技能演出覆盖层
    ├── ParticleDirector  // 粒子编排
    ├── CameraFX          // 震动、缩放、淡入淡出
    └── TextDirector      // 演出文字、技能名
```

### 4.2 节点网格数据结构
```typescript
interface GridCell {
  x: number;            // 列
  y: number;            // 行
  type: 'deploy' | 'path' | 'block' | 'objective';
  occupant?: OperatorId | EnemyId;
  highlight?: 'range' | 'deployable' | 'target';
}

interface OperatorEntity {
  id: string;
  codename: string;       // 代号
  class: 'guard' | 'sniper' | 'caster' | 'medic' | 'defender' | 'support';
  position: { x: number; y: number };
  facing: 'up' | 'down' | 'left' | 'right';
  stats: { hp, atk, def, res, spd, crit };
  skills: SkillSlot[];
  energy: number;         // 0~100，满 100 可释放
  sprite: Phaser.GameObjects.Container;
}

interface SkillSlot {
  id: string;
  name: string;
  type: 'auto' | 'manual' | 'awakening';
  cost: number;
  duration: number;       // 持续/触发时长（帧）
  range: 'self' | 'cross' | 'aoe' | 'line';
  cinematic: CinematicDef;// 演出定义
}
```

### 4.3 多视角镜头系统
| 视角模式 | 实现 | 触发 |
|----------|------|------|
| 俯视 Tactical | 默认正交缩放，全局可见 | 默认/战斗中 |
| 侧视 Isometric | 摄像机旋转 30°，倾斜 | 切换按钮 |
| 特写 CloseUp | 推近至目标干员，浅景深 | 技能预览 |
| 自由旋转 Free | 拖拽旋转 + 滚轮缩放 | 玩家操作 |

## 5. 数据模型

### 5.1 干员配置（Mock 数据）
```typescript
interface OperatorConfig {
  id: string;
  codename: string;        // 例如「烬羽」
  rarity: 4 | 5 | 6;
  class: OperatorClass;
  faction: string;
  portrait: string;        // 立绘 key
  stats: { hp, atk, def, res, spd, crit };
  skills: SkillConfig[];
  bio: string;
}
```

### 5.2 关卡配置
```typescript
interface StageConfig {
  id: string;
  name: string;
  gridSize: { cols: number; rows: number };
  cells: GridCell[];
  deployPoints: number;
  waves: WaveConfig[];
}
```

## 6. 视觉特效技术栈
- **Phaser ParticleEmitter**：技能粒子爆发、拖尾、辉光
- **Phaser Camera shake/zoom/pan**：镜头震动、推拉、平移
- **Custom Shader（GLSL）**：扫描线、色差、暗角后处理
- **GSAP Timeline**：UI 入场、技能演出编排、时间轴回放
- **SVG + CSS**：六维雷达图、技能图标、HUD 装饰
- **Canvas 噪点纹理**：背景胶片质感叠加

## 7. 性能与构建
- Vite 构建，开发热更新
- Phaser 场景按需加载
- 粒子数量上限 500，避免帧率波动
- 目标 60fps（桌面），30fps 兜底
