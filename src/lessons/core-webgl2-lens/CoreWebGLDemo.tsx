// CoreWebGLDemo.tsx — EDIT presets below & save to watch all 4 GPU lenses update!
import { useEffect, useRef } from "react";
import { CORE_FRAGMENT, CORE_VERTEX, type CoreShaderVariant } from "./coreShader";

interface TileConfig {
  id: CoreShaderVariant;
  label: string;
  inner: number;
  outer: number;
  iorR: number;
  iorG: number;
  iorB: number;
  strength: number;
  debugNormal: 0 | 1;
}

// TRY: tweak smoothstep (inner/outer) or widen IOR gap (iorR / iorG / iorB)!
const TILES: TileConfig[] = [
  { id: "subtle", label: "V1 · 1.18 / 1.24 / 1.30", inner: 0.08, outer: 0.28, iorR: 1.18, iorG: 1.24, iorB: 1.30, strength: 0.08, debugNormal: 0 },
  { id: "prism", label: "V2 · prism 1.06 / 1.24 / 1.52", inner: 0.08, outer: 0.28, iorR: 1.06, iorG: 1.24, iorB: 1.52, strength: 0.11, debugNormal: 0 },
  { id: "wide", label: "V3 · wide 0.14 → 0.42", inner: 0.14, outer: 0.42, iorR: 1.14, iorG: 1.24, iorB: 1.36, strength: 0.09, debugNormal: 0 },
  { id: "normal", label: "V4 · normal RGB debug", inner: 0.08, outer: 0.28, iorR: 1.18, iorG: 1.24, iorB: 1.30, strength: 0.08, debugNormal: 1 },
];

function makeGridTexture(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 300;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  ctx.fillStyle = "#070b14";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "rgba(148,163,184,0.28)";
  for (let x = 0; x <= c.width; x += 28) {
    ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, c.height); ctx.stroke();
  }
  for (let y = 0; y <= c.height; y += 28) {
    ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(c.width, y + 0.5); ctx.stroke();
  }
  ctx.fillStyle = "rgba(56,189,248,0.55)";
  ctx.beginPath(); ctx.arc(190, 150, 74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(244,114,182,0.5)";
  ctx.beginPath(); ctx.arc(450, 150, 74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(0, 142, c.width, 12);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 58px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GLSL", c.width / 2, c.height / 2 + 2);
  return c;
}

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

function ShaderTile({ cfg }: { cfg: TileConfig }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const target = useRef({ x: 0.5, y: 0.5 });
  const current = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2");
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, CORE_VERTEX);
    const fs = compile(gl, gl.FRAGMENT_SHADER, CORE_FRAGMENT);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, makeGridTexture());

    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uRes = gl.getUniformLocation(prog, "uResolution");
    gl.uniform1i(gl.getUniformLocation(prog, "uTexture"), 0);
    gl.uniform1f(gl.getUniformLocation(prog, "uInner"), cfg.inner);
    gl.uniform1f(gl.getUniformLocation(prog, "uOuter"), cfg.outer);
    gl.uniform1f(gl.getUniformLocation(prog, "uIorR"), cfg.iorR);
    gl.uniform1f(gl.getUniformLocation(prog, "uIorG"), cfg.iorG);
    gl.uniform1f(gl.getUniformLocation(prog, "uIorB"), cfg.iorB);
    gl.uniform1f(gl.getUniformLocation(prog, "uStrength"), cfg.strength);
    gl.uniform1i(gl.getUniformLocation(prog, "uDebugNormal"), cfg.debugNormal);

    const syncSize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    let raf = 0;
    const draw = () => {
      current.current.x += (target.current.x - current.current.x) * 0.16;
      current.current.y += (target.current.y - current.current.y) * 0.16;
      gl.uniform2f(uMouse, current.current.x, current.current.y);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteTexture(tex);
      gl.deleteProgram(prog);
    };
  }, [cfg]);

  return (
    <div className="relative h-[210px] w-full overflow-hidden rounded-2xl border border-white/15 bg-slate-950 select-none">
      <canvas
        ref={ref}
        aria-hidden="true"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          target.current.x = (e.clientX - r.left) / r.width;
          target.current.y = 1.0 - (e.clientY - r.top) / r.height;
        }}
        className="block h-full w-full cursor-crosshair"
      />
      <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md border border-white/15 bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-200">
        {cfg.label}
      </span>
    </div>
  );
}

export function CoreWebGLDemo() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {TILES.map((t) => (
        <ShaderTile key={t.id} cfg={t} />
      ))}
    </div>
  );
}
