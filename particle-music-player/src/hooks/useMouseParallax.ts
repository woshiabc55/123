import { useEffect } from "react";
import { usePlayerStore } from "@/store/usePlayerStore";

/** 全局鼠标视差：监听窗口鼠标移动，归一化到 -1..1 写入 store */
export function useMouseParallax() {
  const setMouse = usePlayerStore((s) => s.setMouse);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -((e.clientY / window.innerHeight) * 2 - 1);
      setMouse(x, y);
    };
    window.addEventListener("mousemove", handler);
    return () => window.removeEventListener("mousemove", handler);
  }, [setMouse]);
}
