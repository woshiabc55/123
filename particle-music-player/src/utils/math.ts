// 数学与几何工具

export const TWO_PI = Math.PI * 2;
export const HALF_PI = Math.PI / 2;

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function mapRange(
  v: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  return outMin + ((v - inMin) * (outMax - outMin)) / (inMax - inMin);
}

// 频谱分桶：将 N 个 FFT bin 分成 buckets 段，返回每段平均能量 0..1
export function bucketizeSpectrum(
  data: Uint8Array,
  buckets: number
): Float32Array {
  const out = new Float32Array(buckets);
  const binPerBucket = Math.max(1, Math.floor(data.length / buckets));
  for (let i = 0; i < buckets; i++) {
    let sum = 0;
    const start = i * binPerBucket;
    for (let j = 0; j < binPerBucket; j++) {
      sum += data[start + j] || 0;
    }
    out[i] = sum / binPerBucket / 255;
  }
  return out;
}

// 三段能量：低 / 中 / 高
export function bandEnergies(data: Uint8Array): {
  low: number;
  mid: number;
  high: number;
  overall: number;
} {
  const n = data.length;
  const lowEnd = Math.floor(n * 0.1);
  const midEnd = Math.floor(n * 0.4);
  let low = 0,
    mid = 0,
    high = 0;
  for (let i = 0; i < lowEnd; i++) low += data[i];
  for (let i = lowEnd; i < midEnd; i++) mid += data[i];
  for (let i = midEnd; i < n; i++) high += data[i];
  low = low / lowEnd / 255;
  mid = mid / (midEnd - lowEnd) / 255;
  high = high / (n - midEnd) / 255;
  return { low, mid, high, overall: (low + mid + high) / 3 };
}

// 在球面上生成点（Fibonacci 球面分布）
export function fibonacciSphere(count: number, radius: number): Float32Array {
  const positions = new Float32Array(count * 3);
  const offset = 2 / count;
  const increment = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = i * offset - 1 + offset / 2;
    const r = Math.sqrt(1 - y * y);
    const phi = i * increment;
    const x = Math.cos(phi) * r;
    const z = Math.sin(phi) * r;
    positions[i * 3] = x * radius;
    positions[i * 3 + 1] = y * radius;
    positions[i * 3 + 2] = z * radius;
  }
  return positions;
}

// 银河螺旋分布
export function galaxyDistribution(
  count: number,
  radius: number,
  arms: number = 4,
  spin: number = 1.5
): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const r = Math.pow(t, 0.6) * radius;
    const armOffset = (i % arms) / arms * TWO_PI;
    const angle = r * spin + armOffset;
    const randomness = (Math.random() - 0.5) * 0.4 * (1 - t);
    positions[i * 3] = Math.cos(angle) * r + randomness * r;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 0.6 * (1 - t) * radius * 0.3;
    positions[i * 3 + 2] = Math.sin(angle) * r + randomness * r;
  }
  return positions;
}

// 立方体表面分布
export function cubeDistribution(
  count: number,
  size: number
): Float32Array {
  const positions = new Float32Array(count * 3);
  const half = size / 2;
  for (let i = 0; i < count; i++) {
    const face = Math.floor(Math.random() * 6);
    const u = (Math.random() - 0.5) * size;
    const v = (Math.random() - 0.5) * size;
    if (face === 0) {
      positions[i * 3] = half;
      positions[i * 3 + 1] = u;
      positions[i * 3 + 2] = v;
    } else if (face === 1) {
      positions[i * 3] = -half;
      positions[i * 3 + 1] = u;
      positions[i * 3 + 2] = v;
    } else if (face === 2) {
      positions[i * 3] = u;
      positions[i * 3 + 1] = half;
      positions[i * 3 + 2] = v;
    } else if (face === 3) {
      positions[i * 3] = u;
      positions[i * 3 + 1] = -half;
      positions[i * 3 + 2] = v;
    } else if (face === 4) {
      positions[i * 3] = u;
      positions[i * 3 + 1] = v;
      positions[i * 3 + 2] = half;
    } else {
      positions[i * 3] = u;
      positions[i * 3 + 1] = v;
      positions[i * 3 + 2] = -half;
    }
  }
  return positions;
}

// 环面分布
export function torusDistribution(
  count: number,
  R: number,
  r: number
): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = Math.random() * TWO_PI;
    const v = Math.random() * TWO_PI;
    positions[i * 3] = (R + r * Math.cos(v)) * Math.cos(u);
    positions[i * 3 + 1] = r * Math.sin(v);
    positions[i * 3 + 2] = (R + r * Math.cos(v)) * Math.sin(u);
  }
  return positions;
}

// 平面波形分布（用于初始 wave 形态）
export function waveDistribution(
  count: number,
  size: number
): Float32Array {
  const positions = new Float32Array(count * 3);
  const side = Math.ceil(Math.sqrt(count));
  const step = size / side;
  for (let i = 0; i < count; i++) {
    const x = (i % side) * step - size / 2;
    const z = Math.floor(i / side) * step - size / 2;
    positions[i * 3] = x;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = z;
  }
  return positions;
}
