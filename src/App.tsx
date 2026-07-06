import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "@/pages/Home";
import Battle from "@/pages/Battle";
import Archive from "@/pages/Archive";
import Replay from "@/pages/Replay";
import Nav from "@/components/Nav";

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
  return (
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
  );
}
