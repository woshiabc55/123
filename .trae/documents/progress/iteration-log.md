# 迭代总日志

每一轮迭代的摘要记录。最新在顶部。

| 版本 | 日期 | 主题 | 关键交付 | 状态 |
|------|------|------|----------|------|
| u40 | 2026-07-07 | 深度 UI 美化第二轮（u21-u40） | SkillCard 科技角点/RadarChart 旋转扫描环/BattleResult 流光/Tutorial 箭头引导/OperatorPortrait 能量环+扫描线/EventLog 入场/Replay 信息卡/MultiAnglePreview IconBadge/Home 特性卡光晕/Archive 属性条流光/全局工具类补充/SettingsPanel 美化/滚动条 Firefox 适配+焦点态/按钮系统补全（紫玉+图标+块级）/色彩矩阵补全（紫玉渐变文字+玻璃面板）/HUD/DeployPanel/BattleLog/ReplayTimeline 细节打磨 | ✅ 完成 |
| u20 | 2026-07-07 | 全面 UI 美化（u1-u20） | 设计令牌/字体层级/玻璃面板/按钮系统/3D tilt/导航重做/首页粒子/HUD 徽章/部署面板流光/技能能量环/视角控制/战报时间轴/回放轨道/技能预览弹窗/加载状态/微交互涟漪/图标一致性 IconBadge/统一面板标题栏 | ✅ 完成 |
| v22 | 2026-07-07 | 最终细节统一打磨 | DeployPanel 快捷键角标 / BattleResult 错峰动画 / Nav v2.2 | ✅ 完成 |
| v21 | 2026-07-07 | 视觉风格切换 | 4 主题滤镜（默认/暖光/暗夜/简约）全局应用 | ✅ 完成 |
| v20 | 2026-07-07 | 成就统计面板 | AchievementsPanel + localStorage 持久化 + 6 成就 | ✅ 完成 |
| v19 | 2026-07-07 | 设置面板 | 粒子质量/震动/扫描线/FPS/主题 实时生效 | ✅ 完成 |
| v18 | 2026-07-07 | 键盘快捷键 | 空格暂停·1-3倍速·Q-Y选干员·V切视角·Esc取消 | ✅ 完成 |
| v17 | 2026-07-07 | 移动端响应式适配 | DeployPanel 可折叠 / HUD 响应式 flex-wrap | ✅ 完成 |
| v16 | 2026-07-07 | FPS 监控 + 自适应粒子 | updateFps 采样 + pq() 缩放 + bgParticles 频率 | ✅ 完成 |
| v15 | 2026-07-07 | 战报回放事件视觉 | EventLog 类型色条/干员头像/LIVE 标记/类型计数 | ✅ 完成 |
| v14 | 2026-07-07 | 干员详情面板增强 | Archive 六维属性条 StatBars | ✅ 完成 |
| v13 | 2026-07-07 | 战斗结算页 | BattleResult 含战报统计/BOSS 徽章/重启 | ✅ 完成 |
| v12 | 2026-07-07 | BOSS 专属演出 | playBossIntro 登场过场 + playBossDeath 击杀演出 | ✅ 完成 |
| v11 | 2026-07-07 | 演出慢动作 | timeScale 0.3 技能演出期间 | ✅ 完成 |
| v10 | 2026-07-07 | 按钮微交互 | 全局 :active scale / focus-visible / fade-in-up | ✅ 完成 |
| v9 | 2026-07-07 | 路径流光 | createPathFlow 3 点沿路径循环 | ✅ 完成 |
| v8 | 2026-07-07 | 攻击反馈 | 命中脉冲 scale 1.12 yoyo | ✅ 完成 |
| v7 | 2026-07-07 | 敌人多样化 | 源石虫方形/重装六角/默认菱形 | ✅ 完成 |
| v6 | 2026-07-07 | 朝向与镜像 | 干员按格子朝向翻转 | ✅ 完成 |
| v5 | 2026-07-07 | block 单元纹理 | cell_block 斜线深色纹理 | ✅ 完成 |
| v4 | 2026-07-07 | 构建优化 | manualChunks 拆分 phaser/react/icons/gsap | ✅ 完成 |
| v3 | 2026-07-07 | 演出时长分层 | 修复 tween bug + range 分层时长 | ✅ 完成 |
| v2 | 2026-07-07 | 视觉差异化与体验打磨 | 演出 5 形态 / 立绘职业装备 / 引导层 / 节奏调优 / 粒子池 | ✅ 完成 |
| v1 | 2026-07-07 | 初版交付 | 4 页面 + Phaser 战场 + 技能演出 | ✅ 完成 |

详细复盘见各版本 `vN-retrospective.md`，计划见 `vN-plan.md`，路线图见 `v3-v22-roadmap.md`。

## 跨版本进步看板

| 指标 | v1 | v2 | v3 | v11 | v22 | u20 | u40 |
|------|----|----|----|-----|-----|-----|-----|
| TS 错误数 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 构建产物 (kB) | 1913.77 | 1932.58 | ~1900 | ~2050 | 2017 (gzip 471) | 2017 (gzip 469) | 2048 (gzip 470) |
| CSS 产物 (kB) | — | — | — | — | ~38 | 46.08 (gzip 9.28) | 49.06 (gzip 9.90) |
| 设计令牌体系 | 无 | 无 | 无 | 无 | 无 | 完整（色/距/圆/影/曲/时） | 完整 + 紫玉色矩阵 |
| 字体层级类 | 无 | 无 | 无 | 无 | 无 | 6 级（t-display-xl→t-eyebrow） | 6 级 |
| 玻璃面板深度 | 1 层 | 1 层 | 1 层 | 1 层 | 1 层 | 3 层（panel/elev/inset） | 3 层 + 5 色变体 |
| 按钮系统 | 无 | 无 | 无 | 无 | 无 | 4 色 ×3 尺寸 + 扫光 | 6 色 + 图标/块级 + 统一按下态 |
| 3D tilt 卡片 | 无 | 无 | 无 | 无 | 无 | useTilt hook + glow-follow | useTilt + glow-follow |
| 统一图标徽章 | 无 | 无 | 无 | 无 | 无 | IconBadge 组件 | IconBadge（13+ 组件应用） |
| 统一面板标题栏 | 无 | 无 | 无 | 无 | 无 | panel-header/section-title | panel-header/section-title |
| 微交互（涟漪/扫光/角点） | 无 | 无 | 无 | 无 | 无 | 4 类 | 4 类 + 统一 hover-lift |
| 首页粒子背景 | 无 | 无 | 无 | 无 | 无 | 14 粒子 + 标题渐入 | 14 粒子 + 特性卡光晕 |
| 战报时间轴 | 无 | 无 | 无 | 无 | 无 | 竖线+节点+入场 | 竖线+节点+tag+tnum |
| 回放轨道流光 | 无 | 无 | 无 | 无 | 无 | 凹陷底+流光+刻度 | 凹陷底+流光+刻度+tech-corners |
| 加载过渡状态 | 无 | 无 | 无 | 无 | 无 | 六边形旋转+进度条 | 六边形旋转+进度条 |
| 全局滚动条 | 默认 | 默认 | 默认 | 默认 | 默认 | webkit 基础 | webkit+Firefox+悬浮发光 |
| 焦点态 | 默认 | 默认 | 默认 | 默认 | 默认 | 仅 button | button/a/input/textarea 统一 |
| 渐变文字 | 1 色 | 1 色 | 1 色 | 1 色 | 1 色 | 3 色（青/金/品红） | 5 色（+紫/玉） |
| 玻璃面板色彩变体 | 0 | 0 | 0 | 0 | 0 | 1（magenta） | 4（+violet/gold/jade） |
| 干员数 | 6 | 6 | 6 | 6 | 6 | 6 | 6 |
| 技能演出形态数 | 1 | 5 | 5 | 5 | 5 | 5 | 5 |
| 立绘职业特征 | 0 | 6 | 6 | 6 | 6 | 6 | 6 |
| 视角模式数 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| 新手引导 | 无 | 3 步 | 3 步 | 3 步 | 4 步（含快捷键） | 4 步（含快捷键） | 4 步 + 箭头引导 |
| 开局准备时间 | 0s | 3s | 3s | 3s | 3s | 3s | 3s |
| objectiveHp 同步 | 否 | 是 | 是 | 是 | 是 | 是 | 是 |
| 粒子池化 | 否 | 是 | 是 | 是 | 是 | 是 | 是 |
| 演出时长分层 | 无 | 无 | 有 | 有 | 有 | 有 | 有 |
| BOSS 演出 | 无 | 无 | 无 | 无 | 登场+击杀 | 登场+击杀 | 登场+击杀 |
| 战斗结算页 | 无 | 无 | 无 | 无 | 有 | 有 | 有 + 流光顶带 |
| 干员属性条 | 无 | 无 | 无 | 无 | 六维条 | 六维条 | 六维条 + 流光 |
| FPS 监控 | 无 | 无 | 无 | 无 | 有（自适应） | 有（自适应） | 有（自适应） |
| 移动端适配 | 无 | 无 | 无 | 无 | 可折叠+响应式 | 可折叠+响应式 | 可折叠+响应式 |
| 键盘快捷键 | 无 | 无 | 无 | 无 | 6 组 | 6 组 | 6 组 |
| 设置面板 | 无 | 无 | 无 | 无 | 5 项 | 5 项 | 5 项 + IconBadge |
| 成就系统 | 无 | 无 | 无 | 无 | 6 成就+持久化 | 6 成就+持久化 | 6 成就+持久化 |
| 视觉风格 | 1 | 1 | 1 | 1 | 4 主题 | 4 主题 | 4 主题 |
| 演出慢动作 | 无 | 无 | 无 | 有 | 有 | 有 | 有 |
| RadarChart 动效 | 无 | 无 | 无 | 无 | 无 | 静态 | 旋转扫描环+顶点脉冲 |
| OperatorPortrait 装饰 | 无 | 无 | 无 | 无 | 无 | 基础 | 能量环+扫描线+稀有度徽章 |
| 部署面板标签 | 内联 | 内联 | 内联 | 内联 | 内联 | 内联 | 统一 tag 类 |

## v3-v22 批次总结

20 批优化全部完成，覆盖五大维度：
1. **战斗演出**（v3/v8/v9/v11/v12）：时长分层、攻击反馈、路径流光、慢动作、BOSS 专属演出
2. **信息架构**（v13/v14/v15）：结算页、属性条、事件视觉
3. **性能与可访问性**（v4/v16/v17/v18）：chunk 拆分、FPS 自适应、移动端、快捷键
4. **个性化**（v19/v21）：设置面板、视觉风格切换
5. **留存**（v20）：成就统计与持久化

构建验证：TS 0 错误，生产构建成功，chunk 合理拆分。

## u1-u20 全面 UI 美化批次总结

20 批高强度 UI 美化全部完成，专注视觉表现力与交互质感，覆盖五大层面：

1. **设计基础（u1-u5）**：CSS 设计令牌体系（色/距/圆/影/曲/时）、6 级字体层级、3 层玻璃面板深度、4 色按钮系统 + 扫光、3D tilt 卡片 + 鼠标光晕跟随 + 稀有度边框
2. **导航与首页（u6-u7）**：Nav 旋转环 logo + 编号徽章 + 激活流光、首页 14 粒子背景 + 标题错峰渐入 + 干员墙 tilt
3. **战斗 HUD 全套（u8-u13）**：干员选择器稀有度光、HUD 统计徽章、部署面板选中流光、技能能量环 +12 刻度 + READY 弹跳、视角圆形按钮 + 度数胶囊、战报时间轴竖线 + 类型节点 + 入场动画
4. **回放与弹窗（u14-u17）**：立绘发光底座 + 数据流光带、回放凹陷轨道 + 流光进度 + 刻度变色、技能预览径向光晕 + 色带流光 + 粒子爆发、启动加载六边形旋转 + 进度条
5. **微交互与统一（u18-u20）**：涟漪点击 + 边框扫光 + 科技角点 + 发光下划线、IconBadge 统一图标组件（5 组件应用）、panel-header/section-title/kbd/divider 统一工具类 + 文字选中色 + 滚动条预留

新增可复用资产：`useTilt` hook、`IconBadge` 组件、12 个 CSS 工具类。
构建验证：TS 0 错误，生产构建成功（CSS 46.08 kB / gzip 9.28 kB）。

## u21-u40 深度 UI 美化第二轮批次总结

20 批深度美化全部完成，专注此前未深入打磨的组件 + 全局系统补全，覆盖五大层面：

1. **组件深度美化（u21-u32）**：
   - SkillCard 科技角点 + 边框扫光 + 序列徽章渐变
   - RadarChart 旋转虚线刻度环 + 扫描扇区 + 顶点脉冲
   - BattleResult 顶带流光 + 统计卡 IconBadge + tech-corners
   - Tutorial 步骤 IconBadge + 进度条流光 + 箭头引导动画
   - OperatorPortrait 旋转能量环 + 扫描线 + 稀有度星徽
   - EventLog 干员头像渐变 + 非操作图标统一容器 + 入场动画
   - Replay 页面 IconBadge 信息卡 + STAGE 标签 + 时间发光
   - MultiAnglePreview IconBadge + tech-corners + border-sweep
   - Home 特性卡 glow-follow 鼠标光晕 + IconBadge + 流光下划线
   - Archive StatBars IconBadge + 属性条流光 + 错峰入场
   - 全局工具类补充：tag/chip/input/text-dim/text-faint/is-disabled/tnum
   - SettingsPanel SettingRow 改用 LucideIcon + IconBadge + hover-lift

2. **全局系统统一（u33-u35）**：
   - 滚动条：Firefox `scrollbar-width/color` 支持 + webkit 渐变拇指 + 悬浮发光 + corner 透明
   - 焦点态：button/a/[role=button]/input/textarea/select 统一发光描边 + ring
   - 按钮系统补全：`.btn-violet` / `.btn-jade` / `.btn-icon` / `.btn-block` + 统一 `:active` 按下态
   - 色彩矩阵补全：`text-gradient-violet` / `text-gradient-jade` + `glass-panel-violet/gold/jade` + tailwind `shadow-glow-violet/jade/cyan`

3. **细节打磨（u36-u38）**：
   - HUD：tech-corners + border-sweep + 移除孤立 FastForward + Stat hover-lift
   - DeployPanel：tech-corners + border-sweep + class 标签/deployed 徽章统一用 `tag`
   - BattleLog：tech-corners + 类型标签用 `tag` + 时间用 `tnum` + 行 hover-lift
   - ReplayTimeline：tech-corners + 时间显示 `tnum`

4. **最终验证（u39）**：TS 0 错误，生产构建成功（JS 2048 kB gzip 470 / CSS 49.06 kB gzip 9.90），lint 仅剩 3 个游戏引擎预存错误（ParticlePool/BattleScene，非本轮引入）。

5. **迭代日志（u40）**：版本表 + 看板 + 批次总结同步更新。

新增可复用资产：7 个 CSS 工具类（u31）、6 个按钮变体（u34）、4 个玻璃面板变体 + 2 个渐变文字（u35）、3 个 tailwind shadow（u35）。
IconBadge 应用扩展至 13+ 组件，形成全局图标一致性体系。

