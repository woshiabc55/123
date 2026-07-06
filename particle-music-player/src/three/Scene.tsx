import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Suspense } from "react";
import ParticleCloud from "./ParticleCloud";
import Lights from "./Lights";
import PostProcessing from "./PostProcessing";
import CameraRig, { StarField } from "./CameraRig";

interface SceneProps {
  videoEl: HTMLVideoElement | null;
}

export default function Scene({ videoEl }: SceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
      camera={{ fov: 60, near: 0.1, far: 100, position: [0, 0, 8] }}
      onCreated={({ scene }) => {
        scene.background = new THREE.Color("#05060A");
        scene.fog = new THREE.FogExp2("#05060A", 0.045);
      }}
    >
      <Suspense fallback={null}>
        <CameraRig />
        <StarField />
        <Lights />
        <ParticleCloud videoEl={videoEl} />
        <PostProcessing />
        <OrbitControls
          enablePan={false}
          enableZoom
          minDistance={3}
          maxDistance={14}
          enableRotate
          rotateSpeed={0.5}
          zoomSpeed={0.6}
          autoRotate={false}
        />
      </Suspense>
    </Canvas>
  );
}
