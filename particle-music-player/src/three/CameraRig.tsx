import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { usePlayerStore } from "@/store/usePlayerStore";

/**
 * 相机鼠标视差："跟随屏幕"效果
 * 鼠标移动时相机轻微偏移，产生立体深度感
 */
export default function CameraRig() {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0, 8));

  const parallaxStrength = usePlayerStore((s) => s.parallaxStrength);

  useFrame((state, delta) => {
    const mouse = usePlayerStore.getState().mouse;
    // 相机基础位置 + 鼠标视差偏移
    targetPos.current.x = mouse.x * parallaxStrength * 1.4;
    targetPos.current.y = mouse.y * parallaxStrength * 1.0;
    targetPos.current.z = 8;

    // 平滑插值
    camera.position.lerp(targetPos.current, Math.min(1, delta * 2.5));
    camera.lookAt(0, 0, 0);
  });

  return null;
}

/** 远处星点背景 */
export function StarField() {
  const ref = useRef<THREE.Points>(null);
  const rotationSpeed = usePlayerStore((s) => s.rotationSpeed);

  const geo = (() => {
    const count = 1500;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 25 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  })();

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * rotationSpeed * 0.1;
    }
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        size={0.05}
        color="#88aaff"
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
