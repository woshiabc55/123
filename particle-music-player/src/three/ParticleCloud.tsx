import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePlayerStore } from "@/store/usePlayerStore";
import { PALETTES } from "@/utils/colors";
import {
  bandEnergies,
  cubeDistribution,
  fibonacciSphere,
  galaxyDistribution,
  torusDistribution,
  waveDistribution,
} from "@/utils/math";
import { particleVertexShader, particleFragmentShader } from "./shaders";

interface ParticleCloudProps {
  videoEl: HTMLVideoElement | null;
}

const RADIUS = 3.2;
const VIDEO_GRID_W = 96;
const VIDEO_GRID_H = 54;

export default function ParticleCloud({ videoEl }: ParticleCloudProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const shape = usePlayerStore((s) => s.shape);
  const particleCount = usePlayerStore((s) => s.particleCount);
  const colorScheme = usePlayerStore((s) => s.colorScheme);
  const rotationSpeed = usePlayerStore((s) => s.rotationSpeed);
  const parallaxStrength = usePlayerStore((s) => s.parallaxStrength);
  const mode = usePlayerStore((s) => s.mode);
  const mouse = usePlayerStore((s) => s.mouse);

  const palette = PALETTES[colorScheme];

  // 视频采样 canvas（懒创建，仅在视频模式使用）
  const sampler = useMemo(() => {
    if (mode !== "video") return null;
    const canvas = document.createElement("canvas");
    canvas.width = VIDEO_GRID_W;
    canvas.height = VIDEO_GRID_H;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    return { canvas, ctx };
  }, [mode]);

  // 音频模式几何（按 shape 重新生成）
  const audioGeometry = useMemo(() => {
    const count = particleCount;
    let positions: Float32Array;
    switch (shape) {
      case "sphere":
        positions = fibonacciSphere(count, RADIUS);
        break;
      case "galaxy":
        positions = galaxyDistribution(count, RADIUS, 5, 1.8);
        break;
      case "torus":
        positions = torusDistribution(count, RADIUS * 0.85, RADIUS * 0.32);
        break;
      case "cube":
        positions = cubeDistribution(count, RADIUS * 1.6);
        break;
      case "wave":
      default:
        positions = waveDistribution(count, RADIUS * 2.4);
        break;
    }

    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const bandIndex = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const x = positions[i * 3];
      const y = positions[i * 3 + 1];
      const z = positions[i * 3 + 2];
      const dist = Math.sqrt(x * x + y * y + z * z) / RADIUS;
      let band = 0;
      if (dist > 0.66) band = 2;
      else if (dist > 0.33) band = 1;
      bandIndex[i] = band;

      const col = band === 0 ? palette.low : band === 1 ? palette.mid : palette.high;
      const jitter = 0.12;
      colors[i * 3] = Math.max(0, Math.min(1, col[0] + (Math.random() - 0.5) * jitter));
      colors[i * 3 + 1] = Math.max(0, Math.min(1, col[1] + (Math.random() - 0.5) * jitter));
      colors[i * 3 + 2] = Math.max(0, Math.min(1, col[2] + (Math.random() - 0.5) * jitter));

      sizes[i] = 0.6 + Math.random() * 0.8;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aBasePos", new THREE.BufferAttribute(positions.slice(), 3));
    geo.setAttribute("aBaseColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aBandIndex", new THREE.BufferAttribute(bandIndex, 1));
    return geo;
  }, [shape, particleCount, palette]);

  // 视频模式几何（固定网格）
  const videoGeo = useMemo(() => {
    const count = VIDEO_GRID_W * VIDEO_GRID_H;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const bandIndex = new Float32Array(count);
    const w = RADIUS * 2.4;
    const h = w * (VIDEO_GRID_H / VIDEO_GRID_W);
    const stepX = w / VIDEO_GRID_W;
    const stepY = h / VIDEO_GRID_H;
    const startX = -w / 2;
    const startY = h / 2;
    for (let y = 0; y < VIDEO_GRID_H; y++) {
      for (let x = 0; x < VIDEO_GRID_W; x++) {
        const i = y * VIDEO_GRID_W + x;
        positions[i * 3] = startX + x * stepX + stepX / 2;
        positions[i * 3 + 1] = startY - y * stepY - stepY / 2;
        positions[i * 3 + 2] = 0;
        colors[i * 3] = 0.5;
        colors[i * 3 + 1] = 0.5;
        colors[i * 3 + 2] = 0.5;
        sizes[i] = 1.0;
        bandIndex[i] = (x / VIDEO_GRID_W) < 0.33 ? 0 : (x / VIDEO_GRID_W) < 0.66 ? 1 : 2;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aBasePos", new THREE.BufferAttribute(positions.slice(), 3));
    geo.setAttribute("aBaseColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aBandIndex", new THREE.BufferAttribute(bandIndex, 1));
    return geo;
  }, []);

  // ShaderMaterial
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uAudioLow: { value: 0 },
        uAudioMid: { value: 0 },
        uAudioHigh: { value: 0 },
        uAudioOverall: { value: 0 },
        uPixelRatio: { value: 1.5 },
        uSizeScale: { value: 1.0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uParallax: { value: parallaxStrength },
        uGlow: { value: 0.5 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [parallaxStrength]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime;
    const u = material.uniforms;
    u.uTime.value = t;
    u.uParallax.value = parallaxStrength;
    u.uMouse.value.set(mouse.x, mouse.y);

    // 旋转
    pointsRef.current.rotation.y += delta * rotationSpeed;
    const targetX = shape === "wave" ? -0.25 : 0;
    pointsRef.current.rotation.x += (targetX - pointsRef.current.rotation.x) * 0.05;

    // 视频模式：更新位置/颜色
    if (mode === "video" && videoEl && sampler) {
      const { ctx, canvas } = sampler;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (videoEl.videoWidth) {
        ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      }
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const posAttr = videoGeo.getAttribute("position") as THREE.BufferAttribute;
      const basePosAttr = videoGeo.getAttribute("aBasePos") as THREE.BufferAttribute;
      const colAttr = videoGeo.getAttribute("aBaseColor") as THREE.BufferAttribute;
      const sizeAttr = videoGeo.getAttribute("aSize") as THREE.BufferAttribute;
      const posArr = posAttr.array as Float32Array;
      const baseArr = basePosAttr.array as Float32Array;
      const colArr = colAttr.array as Float32Array;
      const sizeArr = sizeAttr.array as Float32Array;
      const w = RADIUS * 2.4;
      const h = w * (VIDEO_GRID_H / VIDEO_GRID_W);
      const stepX = w / VIDEO_GRID_W;
      const stepY = h / VIDEO_GRID_H;
      const startX = -w / 2;
      const startY = h / 2;
      const depthScale = 1.4;
      for (let y = 0; y < VIDEO_GRID_H; y++) {
        for (let x = 0; x < VIDEO_GRID_W; x++) {
          const i = y * VIDEO_GRID_W + x;
          const px = i * 4;
          const r = img[px] / 255;
          const g = img[px + 1] / 255;
          const b = img[px + 2] / 255;
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          posArr[i * 3] = startX + x * stepX + stepX / 2;
          posArr[i * 3 + 1] = startY - y * stepY - stepY / 2;
          posArr[i * 3 + 2] = (luma - 0.5) * 2 * depthScale;
          baseArr[i * 3] = posArr[i * 3];
          baseArr[i * 3 + 1] = posArr[i * 3 + 1];
          baseArr[i * 3 + 2] = posArr[i * 3 + 2];
          colArr[i * 3] = r;
          colArr[i * 3 + 1] = g;
          colArr[i * 3 + 2] = b;
          sizeArr[i] = 0.5 + luma * 1.5;
        }
      }
      posAttr.needsUpdate = true;
      basePosAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
      sizeAttr.needsUpdate = true;
    }

    // 频谱驱动（音频模式或视频模式都叠加）
    const spec = usePlayerStore.getState().spectrum;
    if (spec && spec.length > 0) {
      const e = bandEnergies(spec);
      u.uAudioLow.value = e.low;
      u.uAudioMid.value = e.mid;
      u.uAudioHigh.value = e.high;
      u.uAudioOverall.value = e.overall;
    } else {
      // 无音频时使用时间驱动的伪频谱
      const slow = (Math.sin(t * 0.4) * 0.5 + 0.5) * 0.18;
      u.uAudioLow.value = slow;
      u.uAudioMid.value = slow * 0.7;
      u.uAudioHigh.value = slow * 0.5;
      u.uAudioOverall.value = slow * 0.7;
    }
  });

  const geometry = mode === "video" ? videoGeo : audioGeometry;

  return (
    <points ref={pointsRef} geometry={geometry} material={material} />
  );
}
