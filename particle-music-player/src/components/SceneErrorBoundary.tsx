import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

/**
 * 捕获 3D 场景渲染错误（如 WebGL 不可用），
 * 退化为静态背景 + 提示，保证 UI 浮层仍可用。
 */
export default class SceneErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || "未知错误",
    };
  }

  componentDidCatch(error: Error) {
    console.warn("Scene error captured:", error?.message);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-void">
          {/* 退化的静态氛围背景 */}
          <div className="grid-bg absolute inset-0 opacity-40" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 30% 40%, rgba(0,240,255,0.15) 0%, transparent 45%), radial-gradient(circle at 70% 60%, rgba(255,46,147,0.15) 0%, transparent 45%)",
            }}
          />
          <div className="relative z-10 max-w-md text-center">
            <div className="mb-3 font-display text-xs tracking-[0.3em] text-neon-cyan">
              WEBGL UNAVAILABLE
            </div>
            <div className="mb-2 text-lg font-medium text-white/90">
              3D 渲染上下文无法创建
            </div>
            <p className="mb-4 text-sm leading-relaxed text-white/50">
              当前环境不支持 WebGL 硬件加速。请在支持 WebGL
              的桌面浏览器（Chrome / Edge / Firefox）中打开本页面以体验完整的粒子场景。
            </p>
            <div className="mx-auto inline-block rounded-md border border-neon-cyan/30 bg-neon-cyan/5 px-3 py-1.5 font-mono text-[10px] text-neon-cyan/80">
              UI 控制面板仍可正常使用
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
