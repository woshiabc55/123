import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePlayerStore } from "@/store/usePlayerStore";
import { PALETTES, rgbToHex } from "@/utils/colors";

/**
 * 多光源立体阴影系统：
 * - 主方向光（暖白）castShadow
 * - 两个彩色点光源（青/品红）做体积感光晕
 * - 地面接收阴影平面
 */
export default function Lights() {
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const pointARef = useRef<THREE.PointLight>(null);
  const pointBRef = useRef<THREE.PointLight>(null);

  const colorScheme = usePlayerStore((s) => s.colorScheme);
  const shadowIntensity = usePlayerStore((s) => s.shadowIntensity);
  const palette = PALETTES[colorScheme];

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // 点光源轨道运动，产生动态体积感
    if (pointARef.current) {
      pointARef.current.position.x = Math.cos(t * 0.6) * 4;
      pointARef.current.position.z = Math.sin(t * 0.6) * 4;
      pointARef.current.position.y = Math.sin(t * 0.4) * 1.5 + 2;
    }
    if (pointBRef.current) {
      pointBRef.current.position.x = Math.cos(t * 0.6 + Math.PI) * 4;
      pointBRef.current.position.z = Math.sin(t * 0.6 + Math.PI) * 4;
      pointBRef.current.position.y = Math.cos(t * 0.5) * 1.5 + 2;
    }
  });

  return (
    <>
      <ambientLight intensity={0.25} color={rgbToHex(palette.ambient)} />

      <directionalLight
        ref={dirRef}
        position={[5, 8, 4]}
        intensity={1.4 * (0.5 + shadowIntensity)}
        color={rgbToHex(palette.keyLight)}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0005}
      />

      <pointLight
        ref={pointARef}
        position={[4, 2, 0]}
        intensity={2.2 * (0.5 + shadowIntensity)}
        distance={12}
        decay={1.5}
        color={rgbToHex(palette.pointA)}
      />

      <pointLight
        ref={pointBRef}
        position={[-4, 2, 0]}
        intensity={2.2 * (0.5 + shadowIntensity)}
        distance={12}
        decay={1.5}
        color={rgbToHex(palette.pointB)}
      />

      {/* 接收阴影的地面平面 */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -3.4, 0]}
        receiveShadow
      >
        <planeGeometry args={[24, 24]} />
        <shadowMaterial transparent opacity={0.35 * shadowIntensity} />
      </mesh>
    </>
  );
}
