import { create } from "zustand";

export type ParticleShape = "sphere" | "galaxy" | "wave" | "torus" | "cube";
export type ColorScheme = "neon" | "sunset" | "aurora" | "ember" | "mono";
export type Mode = "audio" | "video";

export interface PlayerState {
  // 模式
  mode: Mode;
  setMode: (m: Mode) => void;

  // 文件
  audioUrl: string | null;
  audioName: string;
  videoUrl: string | null;
  videoName: string;
  setAudio: (url: string, name: string) => void;
  setVideo: (url: string, name: string) => void;

  // 播放状态
  isPlaying: boolean;
  setIsPlaying: (p: boolean) => void;
  currentTime: number;
  duration: number;
  setCurrentTime: (t: number) => void;
  setDuration: (d: number) => void;
  volume: number;
  setVolume: (v: number) => void;

  // 粒子参数
  particleCount: number;
  setParticleCount: (n: number) => void;
  shape: ParticleShape;
  setShape: (s: ParticleShape) => void;
  colorScheme: ColorScheme;
  setColorScheme: (c: ColorScheme) => void;
  shadowIntensity: number;
  setShadowIntensity: (n: number) => void;
  bloomIntensity: number;
  setBloomIntensity: (n: number) => void;
  rotationSpeed: number;
  setRotationSpeed: (n: number) => void;
  parallaxStrength: number;
  setParallaxStrength: (n: number) => void;

  // 实时频谱（非 React 状态，仅作为引用传递）
  spectrum: Uint8Array | null;
  setSpectrum: (s: Uint8Array) => void;

  // 鼠标位置（归一化 -1..1）
  mouse: { x: number; y: number };
  setMouse: (x: number, y: number) => void;

  // UI
  panelOpen: boolean;
  togglePanel: () => void;
  fullscreen: boolean;
  setFullscreen: (f: boolean) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  mode: "audio",
  setMode: (mode) => set({ mode }),

  audioUrl: null,
  audioName: "",
  videoUrl: null,
  videoName: "",
  setAudio: (audioUrl, audioName) => set({ audioUrl, audioName }),
  setVideo: (videoUrl, videoName) => set({ videoUrl, videoName }),

  isPlaying: false,
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  currentTime: 0,
  duration: 0,
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  volume: 0.8,
  setVolume: (volume) => set({ volume }),

  particleCount: 20000,
  setParticleCount: (particleCount) => set({ particleCount }),
  shape: "galaxy",
  setShape: (shape) => set({ shape }),
  colorScheme: "neon",
  setColorScheme: (colorScheme) => set({ colorScheme }),
  shadowIntensity: 0.7,
  setShadowIntensity: (shadowIntensity) => set({ shadowIntensity }),
  bloomIntensity: 1.2,
  setBloomIntensity: (bloomIntensity) => set({ bloomIntensity }),
  rotationSpeed: 0.15,
  setRotationSpeed: (rotationSpeed) => set({ rotationSpeed }),
  parallaxStrength: 0.6,
  setParallaxStrength: (parallaxStrength) => set({ parallaxStrength }),

  spectrum: null,
  setSpectrum: (spectrum) => set({ spectrum }),

  mouse: { x: 0, y: 0 },
  setMouse: (x, y) => set({ mouse: { x, y } }),

  panelOpen: true,
  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
  fullscreen: false,
  setFullscreen: (fullscreen) => set({ fullscreen }),
}));
