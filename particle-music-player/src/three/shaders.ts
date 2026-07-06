// 粒子着色器：音频强度驱动位移、颜色渐变、软边圆形粒子

export const particleVertexShader = /* glsl */ `
  precision highp float;

  attribute float aSize;
  attribute float aBandIndex;   // 0=low 1=mid 2=high
  attribute vec3 aBaseColor;
  attribute vec3 aBasePos;      // 原始位置（用于复位）

  uniform float uTime;
  uniform float uAudioLow;
  uniform float uAudioMid;
  uniform float uAudioHigh;
  uniform float uAudioOverall;
  uniform float uPixelRatio;
  uniform float uSizeScale;     // 整体大小倍率
  uniform vec2 uMouse;          // -1..1
  uniform float uParallax;

  varying vec3 vColor;
  varying float vIntensity;
  varying float vBand;

  // 简易 hash 噪声
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vBand = aBandIndex;
    float bandAmp =
      aBandIndex < 0.5 ? uAudioLow :
      aBandIndex < 1.5 ? uAudioMid : uAudioHigh;

    vIntensity = bandAmp;

    // 基础位置 + 沿法线方向音频位移
    vec3 pos = aBasePos;
    vec3 dir = normalize(aBasePos + vec3(0.001));

    // 低频呼吸
    pos += dir * (uAudioLow * 0.6);
    // 高频抖动
    float n = hash(aBasePos * 0.5 + uTime * 0.2);
    pos += dir * (n - 0.5) * uAudioHigh * 0.4;

    // 中频涡旋扰动
    float swirl = uAudioMid * 1.2;
    float ca = cos(swirl * 0.1);
    float sa = sin(swirl * 0.1);
    pos.xz = mat2(ca, -sa, sa, ca) * pos.xz;

    // 鼠标视差（轻微整体偏移）
    pos.xy += uMouse * uParallax * 0.5;

    // 颜色混合：低→中→高 渐变
    vec3 c = aBaseColor;
    // 高频时向白色偏移增强发光
    c += vec3(uAudioHigh * 0.35);
    vColor = c;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float size = aSize * uSizeScale * (0.6 + bandAmp * 2.2);

    gl_PointSize = size * uPixelRatio * (1.0 / -mvPosition.z) * 80.0;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const particleFragmentShader = /* glsl */ `
  precision highp float;

  varying vec3 vColor;
  varying float vIntensity;
  varying float vBand;

  uniform float uAudioOverall;
  uniform float uGlow;

  void main() {
    // 圆形软边粒子
    vec2 uv = gl_PointCoord - 0.5;
    float dist = length(uv);
    if (dist > 0.5) discard;

    // 软核 + 光晕
    float core = smoothstep(0.5, 0.0, dist);
    float glow = smoothstep(0.5, 0.15, dist) * 0.6;

    vec3 col = vColor * (0.7 + vIntensity * 1.6);
    // 中心提亮
    col += vec3(1.0) * pow(core, 4.0) * (0.4 + vIntensity);

    float alpha = (core * 0.9 + glow * 0.5) * (0.55 + vIntensity * 0.6 + uAudioOverall * 0.3);
    alpha *= (0.9 + uGlow * 0.3);

    gl_FragColor = vec4(col, alpha);
  }
`;
