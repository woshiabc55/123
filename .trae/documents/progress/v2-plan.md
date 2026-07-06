# v2 计划

## 本轮目标
技能演出与干员立绘的视觉差异化，外加战斗节奏与新手体验打磨，让每个干员/技能都有独特识别度。

## 改进项清单（从 v1 复盘选取）

| ID | 改进项 | 影响文件 | 验收标准 |
|----|--------|----------|----------|
| v2-01 | 技能演出按 range 分 5 种形态 | `SkillCinematicScene.ts` | self=护盾爆发 / cross=十字光柱 / aoe=球形冲击波 / line=贯穿光束 / fan=扇形羽刃，视觉可辨 |
| v2-02 | 干员立绘按 class 注入职业装备 | `BootScene.ts`、`OperatorPortrait.tsx` | 重装有盾牌 / 狙击有弓 / 术师有法杖 / 医疗有十字 / 近卫有双刃 / 辅助有光环 |
| v2-03 | 战斗节奏调优 + objectiveHp 同步 | `BattleScene.ts`、`useGameStore.ts` | 开局 3s 延迟；能量速率可调；HUD 显示真实防御点 |
| v2-04 | 作战页新手引导浮层 | 新增 `battle/Tutorial.tsx` | 首次进入显示 3 步引导，可跳过，localStorage 记忆 |
| v2-05 | 粒子 emitter 池化 | `BattleScene.ts` | 攻击/死亡粒子复用池，无新建 |

## 不做的事（明确边界）
- 不重构路由结构
- 不增加新干员
- 不处理构建体积（v3 再议）
- 不引入音效（需素材资源）

## 风险与回滚
- 风险：SkillCinematicScene 改造可能影响现有触发链路
- 回滚：保留 `playCinematic` 主入口签名不变，仅内部分支
