import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode | ((error: Error, reset: () => void) => ReactNode);
}

interface State {
  error: Error | null;
}

// u42：全局错误边界 —— 捕获渲染异常，避免整树白屏
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (typeof this.props.fallback === "function") {
      return this.props.fallback(error, this.reset);
    }
    if (this.props.fallback) return this.props.fallback;
    return (
      <div className="glass-panel clip-corner tech-corners max-w-md mx-auto mt-20 p-6 text-center fade-in-up">
        <div className="text-neon-magenta font-display font-bold text-2xl tracking-widest mb-2">
          SYSTEM ERROR
        </div>
        <div className="text-white/60 text-sm mb-4 font-mono break-all">
          {error.message}
        </div>
        <button
          onClick={this.reset}
          className="btn btn-primary btn-md btn-shine"
        >
          重试
        </button>
      </div>
    );
  }
}
