# 技术架构 - 粒子音乐播放器

## 1. 架构设计

纯前端单页应用，无后端服务。所有音频/视频处理在浏览器本地完成。

```mermaid
flowchart TD
    subgraph Frontend["前端层 (React + Vite)"]
        A["UI 浮层 (播放器/控制面板)"]
        B["状态管理 (Zustand)"]
        C["3D 场景 (R3F)"]
    end
    subgraph Engine["渲染引擎层"]
        D["Three.js / R3F"]
        E["@react-three/drei"]
        F["@react-three/postprocessing"]
    end
    subgraph Media["媒体处理层"]
        G["Web Audio API (FFT)"]
        H["Canvas 像素采样"]
        I["FileReader / URL.createObjectURL"]
    end
    A --> B
    B --> C
    C --> D
    D --> E
    D --> F
    B --> G
    B --> H
    B --> I
    G --> C
    H --> C
```

## 2. 技术说明

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite 5
- **样式**：TailwindCSS 3 + CSS 变量
- **3D 引擎**：three + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- **状态管理**：zustand
- **音频处理**：Web Audio API（AnalyserNode FFT）
- **视频处理**：HTMLVideoElement + Canvas 2D 像素采样
- **后端**：无（纯前端）
- **数据库**：无

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 沉浸播放主场景（单页） |

## 4. 模块结构

```
particle-music-player/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── store/
│   │   └── usePlayerStore.ts        # Zustand 全局状态
│   ├── audio/
│   │   └── AudioEngine.ts           # Web Audio FFT 分析封装
│   ├── video/
│   │   └── VideoSampler.ts          # 视频帧像素采样
│   ├── three/
│   │   ├── Scene.tsx                # R3F Canvas 主场景
│   │   ├── ParticleCloud.tsx        # 粒子云核心组件
│   │   ├── Lights.tsx               # 多光源 + 阴影
│   │   ├── PostProcessing.tsx       # Bloom/Vignette/Noise
│   │   └── shaders/
│   │       ├── particle.vert        # 粒子顶点着色器
│   │       └── particle.frag        # 粒子片元着色器
│   ├── components/
│   │   ├── PlayerPanel.tsx          # 左侧播放器面板
│   │   ├── ControlPanel.tsx         # 右侧控制台
│   │   ├── ProgressBar.tsx          # 底部进度条
│   │   ├── TopBar.tsx               # 顶部标题栏
│   │   ├── FileDropZone.tsx         # 文件拖拽上传
│   │   └── SpectrumBars.tsx         # 频谱条可视化
│   ├── hooks/
│   │   ├── useAudioAnalyzer.ts      # 音频分析 hook
│   │   ├── useVideoSampler.ts       # 视频采样 hook
│   │   └── useMouseParallax.ts      # 鼠标视差 hook
│   └── utils/
│       ├── colors.ts                # 配色方案
│       └── math.ts                  # 数学工具
```

## 5. 核心数据流

### 5.1 音频驱动粒子

```mermaid
flowchart LR
    A["AudioElement"] --> B["MediaElementSource"]
    B --> C["AnalyserNode (FFT 1024)"]
    C --> D["Uint8Array 频谱数据"]
    D --> E["按频段映射到粒子属性"]
    E --> F["Shader Uniform 更新"]
    F --> G["GPU 渲染"]
```

### 5.2 视频转粒子

```mermaid
flowchart LR
    A["VideoElement"] --> B["drawImage 到 Canvas"]
    B --> C["getImageData 像素"]
    C --> D["采样像素 RGB"]
    D --> E["映射到 3D 坐标 (x,y → 平面 / z → 亮度)"]
    E --> F["更新 Points geometry color/position"]
    F --> G["GPU 渲染"]
```

## 6. 着色器设计

### 6.1 粒子顶点着色器

- 接收：位置、颜色、大小、音频强度 uniform
- 计算：基于音频强度沿法线方向位移、点大小衰减
- 输出：gl_PointSize、vColor

### 6.2 粒子片元着色器

- 圆形软边粒子（discard 角点）
- 颜色 = vColor × 音频强度
- 发光增强（用于 bloom 后处理）

## 7. 阴影系统

- 主方向光开启 `castShadow`，shadowMapSize 2048
- 粒子云使用自定义 ShadowMaterial 投影到地面平面
- 两个彩色点光源（青/品红）产生体积感光晕（通过 bloom 模拟）
- 地面平面接收阴影，形成"全面立体阴影"

## 8. 性能策略

- 粒子使用 `THREE.Points` + BufferGeometry + 自定义 ShaderMaterial（GPU 渲染）
- 粒子数量动态调节：5k（低端）/ 20k（默认）/ 50k（高端）
- 视频采样降采样到 128×128 网格
- 后处理 EffectComposer 限制 pixelRatio 为 1.5
- requestAnimationFrame 帧率监控，自动降级

## 9. 部署

- `npm run dev` 本地开发
- `npm run build` 生成静态资源到 `dist/`
- 可直接部署到任意静态托管（Vercel / Netlify / GitHub Pages）
