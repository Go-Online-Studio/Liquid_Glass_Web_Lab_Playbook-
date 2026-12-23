/**
 * Zero-dependency WebGL 2 (#version 300 es) shaders & procedural texture helper
 * for Lesson 3: Fragment Shaders, IOR refraction & chromatic dispersion.
 */

export const VERTEX_SHADER = `#version 300 es
in vec2 aPos;
out vec2 vUv;

void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uTime;
uniform float uScrollSpeed;
uniform float uIor;          // Base green-channel IOR (e.g. 1.24, water 1.333, diamond 2.42)
uniform float uDispersion;   // Half-spread between R, G, B IORs (e.g. 0.06)
uniform float uStrength;     // Refraction UV offset multiplier (e.g. 0.075)
uniform float uRadius;       // Lens size / outer radius control
uniform float uEdgeBlur;     // Progressive edge blur strength (px)
uniform int uMode;           // 0 = SDF Pill + 6-sample dispersion, 1 = Beginner Circle, 2 = Normal Debug

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Early-exit 9-tap blur so sharp center pays only 1 texture fetch
vec3 sampleBlurred(vec2 uv, float radius) {
  if (radius < 0.25) return texture(uTexture, uv).rgb;
  vec2 s = radius / max(uResolution, vec2(1.0));
  vec3 acc = texture(uTexture, uv).rgb * 0.22;
  acc += texture(uTexture, uv + vec2(s.x, 0.0)).rgb * 0.13;
  acc += texture(uTexture, uv - vec2(s.x, 0.0)).rgb * 0.13;
  acc += texture(uTexture, uv + vec2(0.0, s.y)).rgb * 0.13;
  acc += texture(uTexture, uv - vec2(0.0, s.y)).rgb * 0.13;
  acc += texture(uTexture, uv + s).rgb * 0.065;
  acc += texture(uTexture, uv - s).rgb * 0.065;
  acc += texture(uTexture, uv + vec2(s.x, -s.y)).rgb * 0.065;
  acc += texture(uTexture, uv + vec2(-s.x, s.y)).rgb * 0.065;
  return acc;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (vUv - uMouse) * vec2(aspect, 1.0);
  vec2 baseUv = vec2(fract(vUv.x + uTime * uScrollSpeed), clamp(vUv.y, 0.002, 0.998));
  float edgeMask = 1.0 - smoothstep(0.0, 0.16, min(vUv.x, 1.0 - vUv.x));
  float blurPx = edgeMask * uEdgeBlur;

  float iorR = max(1.01, uIor - uDispersion);
  float iorG = max(1.01, uIor);
  float iorB = max(1.01, uIor + uDispersion);
  vec3 viewDir = vec3(0.0, 0.0, -1.0);

  // Mode 1: Beginner circular lens (matches Lesson 3 Level 3 snippet)
  if (uMode == 1) {
    float dist = length(p);
    float innerR = uRadius * 0.36;
    float outerR = uRadius;
    float mask = 1.0 - smoothstep(innerR, outerR, dist);
    vec3 normal = normalize(vec3(p * mask * 5.0, 1.0));
    vec2 offR = refract(viewDir, normal, 1.0 / iorR).xy * uStrength;
    vec2 offG = refract(viewDir, normal, 1.0 / iorG).xy * uStrength;
    vec2 offB = refract(viewDir, normal, 1.0 / iorB).xy * uStrength;
    float r = sampleBlurred(vec2(fract(baseUv.x + offR.x), clamp(baseUv.y + offR.y, 0.002, 0.998)), blurPx * (1.0 - mask)).r;
    float g = sampleBlurred(vec2(fract(baseUv.x + offG.x), clamp(baseUv.y + offG.y, 0.002, 0.998)), blurPx * (1.0 - mask)).g;
    float b = sampleBlurred(vec2(fract(baseUv.x + offB.x), clamp(baseUv.y + offB.y, 0.002, 0.998)), blurPx * (1.0 - mask)).b;
    vec3 col = vec3(r, g, b);
    vec3 lightDir = normalize(vec3(-0.35, 0.65, 0.8));
    float spec = pow(max(dot(normal, lightDir), 0.0), 22.0) * smoothstep(outerR + 0.01, innerR, dist) * (1.0 - smoothstep(outerR - 0.025, outerR, dist) * 0.3);
    float rimLine = smoothstep(outerR - 0.009, outerR - 0.002, dist) * (1.0 - smoothstep(outerR - 0.002, outerR + 0.004, dist));
    col += spec * 0.25 + rimLine * 0.48;
    fragColor = vec4(col, 1.0);
    return;
  }

  // Modes 0 & 2: SDF Rounded Pill lens
  vec2 halfSize = vec2(uRadius * 1.42, uRadius * 0.66);
  float cornerRadius = halfSize.y;
  float d = sdRoundedBox(p, halfSize, cornerRadius);

  float eps = 0.002;
  vec2 grad = vec2(
    sdRoundedBox(p + vec2(eps, 0.0), halfSize, cornerRadius) -
    sdRoundedBox(p - vec2(eps, 0.0), halfSize, cornerRadius),
    sdRoundedBox(p + vec2(0.0, eps), halfSize, cornerRadius) -
    sdRoundedBox(p - vec2(0.0, eps), halfSize, cornerRadius)
  ) / (2.0 * eps);

  float inside = 1.0 - smoothstep(-0.0025, 0.0025, d);
  float bezelWidth = halfSize.y * 0.72;
  float bezel = smoothstep(-bezelWidth, 0.0, d) * inside;
  float bend = bezel * bezel;
  vec3 normal = normalize(vec3(grad * bend * 2.6, 1.0));

  // Mode 2: Normal map debug visualization (connects Lesson 2 RGB 128 map to Lesson 3 GPU normal!)
  if (uMode == 2) {
    vec3 dbg = normal * 0.5 + 0.5;
    vec3 bg = sampleBlurred(baseUv, blurPx) * 0.35;
    fragColor = vec4(mix(bg, dbg, inside), 1.0);
    return;
  }

  vec3 col;
  if (inside > 0.001) {
    vec2 refrR = refract(viewDir, normal, 1.0 / iorR).xy * uStrength;
    vec2 refrG = refract(viewDir, normal, 1.0 / iorG).xy * uStrength;
    vec2 refrB = refract(viewDir, normal, 1.0 / iorB).xy * uStrength;

    // 6-sample alternating chromatic dispersion loop suppresses rainbow striping
    vec3 disp = vec3(0.0);
    for (int i = 0; i < 6; i++) {
      float t = (float(i) / 5.0) - 0.5;
      float signFlip = (i % 2 == 0) ? 1.0 : -1.0;
      float spread = t * uDispersion * 0.32 * bend * signFlip;
      vec2 uvR = vec2(fract(baseUv.x + refrR.x + spread), clamp(baseUv.y + refrR.y, 0.002, 0.998));
      vec2 uvG = vec2(fract(baseUv.x + refrG.x), clamp(baseUv.y + refrG.y, 0.002, 0.998));
      vec2 uvB = vec2(fract(baseUv.x + refrB.x - spread), clamp(baseUv.y + refrB.y, 0.002, 0.998));
      disp.r += sampleBlurred(uvR, blurPx * 0.25).r;
      disp.g += sampleBlurred(uvG, blurPx * 0.25).g;
      disp.b += sampleBlurred(uvB, blurPx * 0.25).b;
    }
    col = disp / 6.0;

    // Asymmetric top-lit specular highlight + thin outer rim edge
    vec3 lightDir = normalize(vec3(-0.35, 0.65, 0.8));
    float spec = pow(max(dot(normal, lightDir), 0.0), 18.0);
    float rimBorder = smoothstep(-0.008, -0.001, d) * inside;
    col += spec * bezel * 0.45 + rimBorder * 0.42 + vec3(0.04) * inside;
  } else {
    col = sampleBlurred(baseUv, blurPx);
  }

  fragColor = vec4(col, 1.0);
}
`;

/**
 * Generates a crisp, tileable high-contrast 2D canvas texture for WebGL 2
 * so the fragment shader refracts real grids, geometric orbs, typography, and cards
 * without needing external image assets.
 */
export function createStageTextureCanvas(lightMode: boolean): HTMLCanvasElement {
  const w = 1280;
  const h = 560;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (lightMode) {
    bg.addColorStop(0, "#f1f5f9");
    bg.addColorStop(0.5, "#e0f2fe");
    bg.addColorStop(1, "#fef3c7");
  } else {
    bg.addColorStop(0, "#050914");
    bg.addColorStop(0.5, "#0b1124");
    bg.addColorStop(1, "#070c18");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Sharp optical grid lines
  ctx.strokeStyle = lightMode ? "rgba(15,23,42,0.14)" : "rgba(148,163,184,0.24)";
  ctx.lineWidth = 1;
  const step = 40;
  for (let x = 0; x <= w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
    ctx.stroke();
  }

  // Vibrant geometric orbs (wrapped so horizontal REPEAT tiles cleanly)
  const orbs = [
    { x: 220, y: 240, r: 105, c: lightMode ? "rgba(14,165,233,0.45)" : "rgba(56,189,248,0.55)" },
    { x: 540, y: 310, r: 88, c: lightMode ? "rgba(139,92,246,0.42)" : "rgba(139,92,246,0.52)" },
    { x: 860, y: 220, r: 112, c: lightMode ? "rgba(251,113,133,0.45)" : "rgba(251,113,133,0.50)" },
    { x: 1120, y: 330, r: 92, c: lightMode ? "rgba(244,114,182,0.40)" : "rgba(34,211,238,0.44)" },
  ];
  for (const orb of orbs) {
    ctx.fillStyle = orb.c;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp horizontal contrast bar running across center
  ctx.fillStyle = lightMode ? "rgba(15,23,42,0.16)" : "rgba(255,255,255,0.22)";
  ctx.fillRect(0, 268, w, 12);

  // Tileable headline typography
  ctx.font = "800 58px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillStyle = lightMode ? "#0f172a" : "#ffffff";
  ctx.fillText("WebGL 2  ·  REFRACT  ·  IOR", 72, 165);
  ctx.font = "700 44px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillStyle = lightMode ? "rgba(15,23,42,0.72)" : "rgba(226,232,240,0.85)";
  ctx.fillText("PRISM DISPERSION", 72, 226);

  // Card row (4 tileable cards across 1280px)
  const cards = [
    { num: "01", title: "vUv & Uniform", color: "#38bdf8" },
    { num: "02", title: "sdRoundedBox", color: "#818cf8" },
    { num: "03", title: "refract(IOR)", color: "#f472b6" },
    { num: "04", title: "RGB Split", color: "#34d399" },
  ];
  const cardW = 276;
  const gap = 36;
  cards.forEach((card, idx) => {
    const x = 34 + idx * (cardW + gap);
    const y = 376;
    const ch = 128;

    ctx.fillStyle = lightMode ? "rgba(255,255,255,0.68)" : "rgba(255,255,255,0.09)";
    ctx.strokeStyle = lightMode ? "rgba(15,23,42,0.16)" : "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, ch, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = card.color;
    ctx.fillRect(x + 22, y + 24, 48, 5);

    ctx.font = "600 14px ui-monospace, SFMono-Regular, monospace";
    ctx.fillStyle = lightMode ? "rgba(15,23,42,0.6)" : "rgba(148,163,184,0.9)";
    ctx.fillText(card.num, x + 22, y + 60);

    ctx.font = "700 22px ui-sans-serif, system-ui, sans-serif";
    ctx.fillStyle = lightMode ? "#0f172a" : "#ffffff";
    ctx.fillText(card.title, x + 22, y + 92);
  });

  return canvas;
}

export function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("Shader compile error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createWebGLProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Program link error:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}
