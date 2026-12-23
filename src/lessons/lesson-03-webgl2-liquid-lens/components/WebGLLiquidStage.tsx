import { useEffect, useRef, useState } from "react";
import {
  FRAGMENT_SHADER,
  VERTEX_SHADER,
  createStageTextureCanvas,
  createWebGLProgram,
} from "../shaders/liquidLens";

type ShaderMode = 0 | 1 | 2; // 0 = SDF Pill, 1 = Beginner Circle, 2 = Normal Debug

const IOR_PRESETS = [
  { label: "UI Glass", ior: 1.21, dispersion: 0.045 },
  { label: "Water", ior: 1.333, dispersion: 0.055 },
  { label: "Crystal", ior: 1.52, dispersion: 0.095 },
  { label: "Diamond", ior: 2.42, dispersion: 0.16 },
];

export function WebGLLiquidStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<WebGLTexture | null>(null);
  const glRef = useRef<WebGL2RenderingContext | null>(null);

  const [webglReady, setWebglReady] = useState(true);
  const [mode, setMode] = useState<ShaderMode>(0);
  const [ior, setIor] = useState(1.24);
  const [dispersion, setDispersion] = useState(0.06);
  const [strength, setStrength] = useState(0.075);
  const [radius, setRadius] = useState(0.2);
  const [edgeBlur, setEdgeBlur] = useState(10);
  const [scrollSpeed, setScrollSpeed] = useState(0.025);
  const [lightMode, setLightMode] = useState(false);

  // Store mutable uniform values in refs so rAF runs at 60fps with zero React re-renders
  const targetMouseRef = useRef({ x: 0.42, y: 0.56 });
  const smoothMouseRef = useRef({ x: 0.42, y: 0.56 });
  const paramsRef = useRef({ mode, ior, dispersion, strength, radius, edgeBlur, scrollSpeed });

  useEffect(() => {
    paramsRef.current = { mode, ior, dispersion, strength, radius, edgeBlur, scrollSpeed };
  }, [mode, ior, dispersion, strength, radius, edgeBlur, scrollSpeed]);

  // Upload updated procedural canvas texture when light/dark mode toggles
  useEffect(() => {
    const gl = glRef.current;
    const tex = textureRef.current;
    if (!gl || !tex) return;
    const texCanvas = createStageTextureCanvas(lightMode);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texCanvas);
  }, [lightMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
    if (!gl) {
      setWebglReady(false);
      return;
    }
    glRef.current = gl;

    const program = createWebGLProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
    if (!program) {
      setWebglReady(false);
      return;
    }

    gl.useProgram(program);

    // Full-screen quad (2 triangles)
    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // Repeating horizontal texture for seamless marquee drift
    const tex = gl.createTexture();
    textureRef.current = tex;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, createStageTextureCanvas(false));

    const uTex = gl.getUniformLocation(program, "uTexture");
    const uRes = gl.getUniformLocation(program, "uResolution");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uScroll = gl.getUniformLocation(program, "uScrollSpeed");
    const uIor = gl.getUniformLocation(program, "uIor");
    const uDisp = gl.getUniformLocation(program, "uDispersion");
    const uStr = gl.getUniformLocation(program, "uStrength");
    const uRad = gl.getUniformLocation(program, "uRadius");
    const uBlur = gl.getUniformLocation(program, "uEdgeBlur");
    const uMode = gl.getUniformLocation(program, "uMode");

    gl.uniform1i(uTex, 0);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      const p = paramsRef.current;
      const elapsed = reduceMotion ? 0 : (now - start) * 0.001;

      smoothMouseRef.current.x += (targetMouseRef.current.x - smoothMouseRef.current.x) * 0.14;
      smoothMouseRef.current.y += (targetMouseRef.current.y - smoothMouseRef.current.y) * 0.14;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, smoothMouseRef.current.x, smoothMouseRef.current.y);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uScroll, reduceMotion ? 0 : p.scrollSpeed);
      gl.uniform1f(uIor, p.ior);
      gl.uniform1f(uDisp, p.dispersion);
      gl.uniform1f(uStr, p.strength);
      gl.uniform1f(uRad, p.radius);
      gl.uniform1f(uBlur, p.edgeBlur);
      gl.uniform1i(uMode, p.mode);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteBuffer(buffer);
      if (tex) gl.deleteTexture(tex);
      gl.deleteProgram(program);
      glRef.current = null;
      textureRef.current = null;
    };
  }, []);

  const iorR = Math.max(1.01, ior - dispersion).toFixed(3);
  const iorG = ior.toFixed(3);
  const iorB = (ior + dispersion).toFixed(3);

  return (
    <section className="rounded-2xl border border-indigo-500/35 bg-slate-900/80 p-5 shadow-xl">
      {/* Header + Mode Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
              Live Lesson 3 Component · WebGL 2 (#version 300 es)
            </span>
            <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-medium text-cyan-200">
              Cross-Browser Parity: Chrome · Safari · Firefox
            </span>
          </div>
          <h2 className="mt-1.5 text-lg font-semibold text-white">
            &lt;WebGLLiquidStage /&gt; — Real GPU Shader Refraction &amp; RGB Dispersion
          </h2>
          <p className="mt-0.5 max-w-2xl text-xs text-slate-400">
            Zero-dependency WebGL 2 fragment shader in{" "}
            <code className="text-cyan-300">src/lessons/lesson-03-webgl2-liquid-lens/shaders/liquidLens.ts</code>.
            Move your cursor across the canvas to bend pixels with <code className="text-indigo-300">refract(view, normal, 1.0 / IOR)</code>!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-slate-950 p-1 text-xs">
          {(
            [
              { id: 0 as ShaderMode, label: "SDF Pill + Dispersion" },
              { id: 1 as ShaderMode, label: "Beginner Circle" },
              { id: 2 as ShaderMode, label: "Normal Debug" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-lg px-2.5 py-1.5 font-medium transition ${
                mode === m.id
                  ? "bg-indigo-500/25 text-indigo-100 border border-indigo-400/35"
                  : "text-slate-400 hover:text-white border border-transparent"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive WebGL 2 Canvas Stage */}
      <div className="relative mt-4 h-[360px] w-full overflow-hidden rounded-2xl border border-white/15 bg-slate-950 sm:h-[400px]">
        {webglReady ? (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              targetMouseRef.current.x = (e.clientX - rect.left) / rect.width;
              // Flip Y because WebGL UV (0,0) is bottom-left
              targetMouseRef.current.y = 1.0 - (e.clientY - rect.top) / rect.height;
            }}
            className="h-full w-full cursor-crosshair block"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-amber-200">
            WebGL 2 context could not be initialized on this device/browser. The static CSS fallback remains active.
          </div>
        )}

        <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/20 bg-slate-950/75 px-2.5 py-0.5 font-mono text-[10px] text-cyan-200">
          Move cursor · DPR capped at 2x
        </span>
      </div>

      {/* Live GLSL Uniform Readout + Optical Controls */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* Live IOR Presets & Uniform Values */}
        <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3.5 lg:col-span-4 flex flex-col justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-white">IOR Material Presets</div>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Higher IOR bends light steeper. Wider split exaggerates the R/G/B prism rim.
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              {IOR_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setIor(preset.ior);
                    setDispersion(preset.dispersion);
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                    Math.abs(ior - preset.ior) < 0.01
                      ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:border-white/25"
                  }`}
                >
                  <div className="font-semibold">{preset.label}</div>
                  <div className="font-mono text-[10px] opacity-75">IOR {preset.ior}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-slate-900/90 p-2.5 font-mono text-[11px] space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Live Shader Uniforms</div>
            <div className="flex justify-between">
              <span className="text-rose-300">R IOR (1/eta):</span>
              <span className="text-slate-100">{iorR}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-emerald-300">G IOR (base):</span>
              <span className="text-slate-100">{iorG}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sky-300">B IOR (1/eta):</span>
              <span className="text-slate-100">{iorB}</span>
            </div>
          </div>
        </div>

        {/* Sliders matching Lesson 2 UI */}
        <div className="grid gap-3 rounded-xl border border-white/10 bg-slate-950/75 p-3.5 sm:grid-cols-2 lg:col-span-8">
          <label className="rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Base IOR</span>
              <span className="font-mono text-cyan-300">{ior.toFixed(3)}</span>
            </div>
            <input
              type="range"
              min={1.05}
              max={2.42}
              step={0.01}
              value={ior}
              onChange={(e) => setIor(Number(e.target.value))}
              className="mt-2 w-full accent-cyan-400"
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              1.333 water · 1.52 crystal · 2.42 diamond
            </span>
          </label>

          <label className="rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>RGB Dispersion Split</span>
              <span className="font-mono text-pink-300">±{dispersion.toFixed(3)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.28}
              step={0.005}
              value={dispersion}
              onChange={(e) => setDispersion(Number(e.target.value))}
              className="mt-2 w-full accent-pink-400"
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              Gap between Red, Green &amp; Blue IORs
            </span>
          </label>

          <label className="rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Refraction Strength</span>
              <span className="font-mono text-indigo-300">{strength.toFixed(3)}</span>
            </div>
            <input
              type="range"
              min={0.01}
              max={0.18}
              step={0.005}
              value={strength}
              onChange={(e) => setStrength(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-400"
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              Multiplier applied to refract().xy offset
            </span>
          </label>

          <label className="rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Lens Size / Radius</span>
              <span className="font-mono text-emerald-300">{radius.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.34}
              step={0.01}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-400"
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              Controls smoothstep() / sdRoundedBox() size
            </span>
          </label>

          <label className="rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Edge Blur</span>
              <span className="font-mono text-amber-300">{edgeBlur}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={18}
              step={1}
              value={edgeBlur}
              onChange={(e) => setEdgeBlur(Number(e.target.value))}
              className="mt-2 w-full accent-amber-400"
            />
          </label>

          <div className="flex flex-col justify-between gap-2 rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
            <label className="block">
              <div className="flex justify-between text-slate-300">
                <span>Scroll Speed</span>
                <span className="font-mono text-sky-300">{scrollSpeed.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.12}
                step={0.005}
                value={scrollSpeed}
                onChange={(e) => setScrollSpeed(Number(e.target.value))}
                className="mt-1.5 w-full accent-sky-400"
              />
            </label>
            <button
              type="button"
              onClick={() => setLightMode((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                lightMode
                  ? "border-amber-400/50 bg-amber-400/20 text-amber-200"
                  : "border-white/10 bg-slate-950 text-slate-300 hover:text-white"
              }`}
            >
              {lightMode ? "☀ Light Texture (Active)" : "🌙 Switch to Light Texture"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
