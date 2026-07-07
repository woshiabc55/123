import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import MainMenu from "@/components/menu/MainMenu";
import WorkshopPage from "@/components/workshop/WorkshopPage";
import BattlePage from "@/components/battle/BattlePage";
import ResultPage from "@/components/result/ResultPage";
import { useGameStore } from "@/store/gameStore";

export default function App() {
  const hydrate = useGameStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <Router>
      <div className="relative min-h-screen w-full overflow-x-hidden">
        <Routes>
          <Route path="/" element={<MainMenu />} />
          <Route path="/workshop" element={<WorkshopPage />} />
          <Route path="/battle" element={<BattlePage />} />
          <Route path="/result" element={<ResultPage />} />
        </Routes>
        <div className="crt-overlay" aria-hidden />
        <div className="vignette" aria-hidden />
      </div>
    </Router>
  );
}
