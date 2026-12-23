// CoreWebGPUDemo.tsx — EDIT the 4 presets below & save to see live TSL updates!
import { useEffect, useRef } from "react";
import * as THREE from "three/webgpu";
import { pass, uniform } from "three/tsl";
import { createCoreTslLens, type CoreTslConfig } from "./coreTslLens";

// TRY: tweak strength, outer radius, rgbSplit, or waveMode below!
const PRESETS: CoreTslConfig[] = [
  { id: "v1", label: "V1 · subtle wobble", inner: 0.08, outer: 0.24, strength: 0.08, rgbSplit: 0.15, waveMode: false, debugMask: false },
  { id: "v2", label: "V2 · strong lens", inner: 0.08, outer: 0.30, strength: 0.18, rgbSplit: 0.26, waveMode: false, debugMask: false },
  { id: "v3", label: "V3 · wave ripple", inner: 0.10, outer: 0.38, strength: 0.10, rgbSplit: 0.18, waveMode: true, debugMask: false },
  { id: "v4", label: "V4 · mask RGB debug", inner: 0.08, outer: 0.28, strength: 0.08, rgbSplit: 0.15, waveMode: false, debugMask: true },
];

function makeBackdrop(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 300;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#060a14";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "rgba(148,163,184,0.28)";
    for (let x = 0; x <= c.width; x += 28) {
      ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, c.height); ctx.stroke();
    }
    for (let y = 0; y <= c.height; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(c.width, y + 0.5); ctx.stroke();
    }
    ctx.fillStyle = "rgba(56,189,248,0.55)";
    ctx.beginPath(); ctx.arc(190, 150, 72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(52,211,153,0.48)";
    ctx.beginPath(); ctx.arc(450, 150, 72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fillRect(0, 143, c.width, 10);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 58px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TSL", c.width / 2, c.height / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function TslTile({ cfg }: { cfg: CoreTslConfig }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef(new THREE.Vector2(0.5, 0.5));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let raf = 0;
    const renderer = new THREE.WebGPURenderer({ canvas, antialias: true });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const tex = makeBackdrop();
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    scene.add(plane);

    const uMouse = uniform(new THREE.Vector2(0.5, 0.5));
    const uTime = uniform(0);
    const pipeline = new THREE.RenderPipeline(renderer);
    const sceneTex = pass(scene, camera).getTextureNode("output");
    pipeline.outputNode = createCoreTslLens(sceneTex, uMouse, uTime, cfg);

    const syncSize = () => {
      const r = canvas.getBoundingClientRect();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false);
    };

    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    const start = performance.now();
    // HINT: await renderer.init() once, then call pipeline.render() (no renderAsync!)
    renderer.init().then(() => {
      if (disposed) return;
      syncSize();
      const tick = (now: number) => {
        if (disposed) return;
        uMouse.value.lerp(pointer.current, 0.16);
        uTime.value = (now - start) * 0.001;
        pipeline.render();
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }).catch(() => {
      // Fallback handled silently if context fails in restricted environment
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      pipeline.dispose();
      plane.geometry.dispose();
      plane.material.dispose();
      tex.dispose();
      renderer.dispose();
    };
  }, [cfg]);

  return (
    <div className="relative h-[210px] w-full overflow-hidden rounded-2xl border border-white/15 bg-slate-950 select-none">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          // HINT: TSL QuadMesh / RenderPipeline uv() is top-left (0, 0), matching DOM clientX/clientY (no 1 - y!)
          pointer.current.set(
            (e.clientX - r.left) / r.width,
            (e.clientY - r.top) / r.height
          );
        }}
        className="block h-full w-full cursor-crosshair"
      />
      <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md border border-white/15 bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-200">
        {cfg.label}
      </span>
    </div>
  );
}

export function CoreWebGPUDemo() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {PRESETS.map((cfg) => (
        <TslTile key={cfg.id} cfg={cfg} />
      ))}
    </div>
  );
}
