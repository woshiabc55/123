import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "@/pages/Home";
import Battle from "@/pages/Battle";
import Archive from "@/pages/Archive";
import Replay from "@/pages/Replay";
import Nav from "@/components/Nav";
import ErrorBoundary from "@/components/ErrorBoundary";
import { useGameStore } from "@/store/useGameStore";

// v21：视觉风格滤镜映射
const THEME_FILTERS: Record<string, string> = {
  default: "none",
  ember: "hue-rotate(35deg) saturate(1.15) brightness(1.03)",
  void: "hue-rotate(190deg) saturate(1.1)",
  mono: "grayscale(0.7) contrast(1.12) brightness(0.95)",
};

// 档案 / 回放页需要顶部导航包裹
function WithNav({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-bg h-full w-full flex flex-col overflow-hidden">
      <Nav />
      <div className="flex-1 overflow-hidden">{children}</div>
    </div>
  );
}

export default function App() {
  const theme = useGameStore((s) => s.settings.theme);

  // v21：全局应用视觉风格滤镜
  useEffect(() => {
    document.documentElement.style.filter = THEME_FILTERS[theme] ?? "none";
  }, [theme]);

  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/battle" element={<Battle />} />
          <Route
            path="/archive"
            element={
              <WithNav>
                <Archive />
              </WithNav>
            }
          />
          <Route
            path="/replay"
            element={
              <WithNav>
                <Replay />
              </WithNav>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}
