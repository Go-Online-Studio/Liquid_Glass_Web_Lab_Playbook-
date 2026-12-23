import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three/webgpu";
import { pass, uniform } from "three/tsl";
import {
  buildLiquidEdgeLensNode,
  createHeroBackdropTexture,
} from "../tsl/liquidEdgeLens";

type TslMode = 0 | 1 | 2; // 0 = Edge Lens, 1 = Wave Wobble, 2 = Debug

interface StageErrorBoundaryState {
  hasError: boolean;
}

class StageErrorBoundary extends Component<{ children: ReactNode }, StageErrorBoundaryState> {
  state: StageErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(): StageErrorBoundaryState {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-amber-200">
          WebGPU / WebGL 2 renderer could not start in this browser context. Static CSS hero fallback stays active.
        </div>
      );
    }
    return this.props.children;
  }
}

function HeroSceneContent({
  lightMode,
  wobbleSpeed,
}: {
  lightMode: boolean;
  wobbleSpeed: number;
}) {
  const knotRef = useRef<THREE.Mesh>(null);
  const orbARef = useRef<THREE.Mesh>(null);
  const orbBRef = useRef<THREE.Mesh>(null);

  const backdropTex = useMemo(() => createHeroBackdropTexture(lightMode), [lightMode]);

  useEffect(() => {
    return () => {
      backdropTex.dispose();
    };
  }, [backdropTex]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) * wobbleSpeed;
    if (knotRef.current) {
      knotRef.current.rotation.y += dt * 0.55;
      knotRef.current.rotation.x += dt * 0.28;
    }
    if (orbARef.current) {
      orbARef.current.position.y = Math.sin(performance.now() * 0.0014 * Math.max(wobbleSpeed, 0.01)) * 0.32;
    }
    if (orbBRef.current) {
      orbBRef.current.position.y = Math.cos(performance.now() * 0.0011 * Math.max(wobbleSpeed, 0.01)) * 0.36;
    }
  });

  return (
    <>
      <color attach="background" args={[lightMode ? "#e2e8f0" : "#050914"]} />
      <ambientLight intensity={lightMode ? 1.15 : 0.7} />
      <directionalLight position={[4, 5, 6]} intensity={2.2} color="#ffffff" />
      <pointLight position={[-4, -2, 3]} intensity={12} color="#38bdf8" />
      <pointLight position={[4, -1, 3]} intensity={12} color="#f472b6" />

      {/* Crisp grid & typography plane (2:1 matches texture so squares stay square on ultrawide stages) */}
      <mesh position={[0, 0, -2.4]}>
        <planeGeometry args={[20, 10]} />
        <meshBasicMaterial map={backdropTex} />
      </mesh>

      {/* Center sculpted torus knot */}
      <mesh ref={knotRef} position={[0, 0, 0]}>
        <torusKnotGeometry args={[0.92, 0.3, 128, 24]} />
        <meshPhysicalMaterial
          color="#7dd3fc"
          roughness={0.14}
          metalness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Flanking accent orbs */}
      <mesh ref={orbARef} position={[-2.6, 0.2, -0.5]}>
        <sphereGeometry args={[0.62, 32, 32]} />
        <meshStandardMaterial color="#818cf8" roughness={0.22} metalness={0.45} />
      </mesh>
      <mesh ref={orbBRef} position={[2.6, -0.1, -0.4]}>
        <sphereGeometry args={[0.58, 32, 32]} />
        <meshStandardMaterial color="#f472b6" roughness={0.2} metalness={0.35} />
      </mesh>
    </>
  );
}

interface PipelineProps {
  pointerRef: React.RefObject<THREE.Vector2>;
  strength: number;
  radius: number;
  dispersion: number;
  wobbleSpeed: number;
  mode: TslMode;
}

function TslPostPipeline({
  pointerRef,
  strength,
  radius,
  dispersion,
  wobbleSpeed,
  mode,
}: PipelineProps) {
  const { gl, scene, camera, size } = useThree();

  // Store TSL uniforms in a ref so useFrame updates stay clean and mutation-safe
  const uniformsRef = useRef({
    uMouse: uniform(new THREE.Vector2(0.5, 0.5)),
    uAspect: uniform(1.8),
    uStrength: uniform(0.08),
    uRadius: uniform(0.24),
    uDispersion: uniform(0.15),
    uTime: uniform(0),
    uMode: uniform(0),
  });

  // Build Three.js r183+ RenderPipeline inside an effect (replaces deprecated PostProcessing!)
  const pipelineRef = useRef<THREE.RenderPipeline | null>(null);

  useEffect(() => {
    const renderer = gl as unknown as THREE.WebGPURenderer;
    const rp = new THREE.RenderPipeline(renderer);
    const scenePass = pass(scene, camera);
    const sceneTex = scenePass.getTextureNode("output");
    rp.outputNode = buildLiquidEdgeLensNode(sceneTex, uniformsRef.current);
    pipelineRef.current = rp;
    return () => {
      pipelineRef.current = null;
      rp.dispose();
    };
  }, [gl, scene, camera]);

  // Keep uniform values synced via refs without rebuilding the node graph
  useFrame((_, delta) => {
    const u = uniformsRef.current;
    u.uMouse.value.lerp(pointerRef.current, 0.14);
    u.uAspect.value = size.width / Math.max(size.height, 1);
    u.uStrength.value = strength;
    u.uRadius.value = radius;
    u.uDispersion.value = dispersion;
    u.uMode.value = mode;
    u.uTime.value += Math.min(delta, 0.05) * wobbleSpeed;
    pipelineRef.current?.render();
  }, 1);

  return null;
}

export function WebGPUHeroStage() {
  const pointerRef = useRef(new THREE.Vector2(0.45, 0.52));

  const [backendLabel, setBackendLabel] = useState<string>("Initializing…");
  const [isWebGPU, setIsWebGPU] = useState<boolean>(false);
  const [forceWebGL, setForceWebGL] = useState<boolean>(false);
  const [mode, setMode] = useState<TslMode>(0);
  const [strength, setStrength] = useState<number>(0.08);
  const [radius, setRadius] = useState<number>(0.24);
  const [dispersion, setDispersion] = useState<number>(0.15);
  const [wobbleSpeed, setWobbleSpeed] = useState<number>(1.0);
  const [lightMode, setLightMode] = useState<boolean>(false);

  return (
    <section className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-5 shadow-xl">
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
              Live Lesson 4 · Three.js 0.188 + R3F + TSL
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                isWebGPU
                  ? "bg-cyan-500/15 text-cyan-200"
                  : "bg-indigo-500/15 text-indigo-200"
              }`}
            >
              Active Backend: {backendLabel}
            </span>
          </div>
          <h2 className="mt-1.5 text-lg font-semibold text-white">
            &lt;WebGPUHeroStage /&gt; — One TSL Node Graph → WGSL &amp; GLSL
          </h2>
          <p className="mt-0.5 max-w-2xl text-xs text-slate-400">
            Uses <code className="text-cyan-300">WebGPURenderer</code> +{" "}
            <code className="text-emerald-300">RenderPipeline</code> (renamed from deprecated{" "}
            <code>PostProcessing</code> in r183) and{" "}
            <code className="text-indigo-300">pass(scene, camera).getTextureNode(&quot;output&quot;)</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-slate-950 p-1 text-xs">
          {(
            [
              { id: 0 as TslMode, label: "Liquid Edge Lens" },
              { id: 1 as TslMode, label: "Wave Wobble" },
              { id: 2 as TslMode, label: "Mask / Offset Debug" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-lg px-2.5 py-1.5 font-medium transition ${
                mode === m.id
                  ? "border border-emerald-400/40 bg-emerald-500/20 text-emerald-100"
                  : "border border-transparent text-slate-400 hover:text-white"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live R3F + WebGPURenderer Canvas */}
      <div
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          // HINT: Three.js WebGPU/TSL RenderPipeline uv() uses top-left (0, 0) like DOM coordinates — no Y flip!
          pointerRef.current.set(
            (e.clientX - rect.left) / rect.width,
            (e.clientY - rect.top) / rect.height
          );
        }}
        className="relative mt-4 h-[360px] w-full overflow-hidden rounded-2xl border border-white/15 bg-slate-950 sm:h-[400px]"
      >
        <StageErrorBoundary key={forceWebGL ? "webgl-forced" : "auto-webgpu"}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0, 5.1], fov: 44 }}
            gl={async (props) => {
              const renderer = new THREE.WebGPURenderer({
                canvas: props.canvas as HTMLCanvasElement,
                antialias: true,
                forceWebGL,
              });
              await renderer.init();
              const backend = renderer.backend as { isWebGPUBackend?: boolean };
              const usingGpu = Boolean(backend?.isWebGPUBackend);
              setIsWebGPU(usingGpu);
              setBackendLabel(
                usingGpu ? "WebGPU (WGSL)" : forceWebGL ? "WebGL 2 (Forced)" : "WebGL 2 Fallback (GLSL)"
              );
              return renderer;
            }}
          >
            <HeroSceneContent lightMode={lightMode} wobbleSpeed={wobbleSpeed} />
            <TslPostPipeline
              pointerRef={pointerRef}
              strength={strength}
              radius={radius}
              dispersion={dispersion}
              wobbleSpeed={wobbleSpeed}
              mode={mode}
            />
          </Canvas>
        </StageErrorBoundary>

        <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/20 bg-slate-950/75 px-2.5 py-0.5 font-mono text-[10px] text-emerald-200">
          Move cursor · dpr=[1, 2]
        </span>
      </div>

      {/* Node Graph Pipeline Readout + Sliders */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/75 p-3.5 lg:col-span-4">
          <div>
            <div className="text-xs font-semibold text-white">TSL Node Pipeline</div>
            <div className="mt-2 space-y-1.5 font-mono text-[11px]">
              <div className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-slate-300">
                1. pass(scene, camera)
              </div>
              <div className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-cyan-300">
                2. getTextureNode(&quot;output&quot;)
              </div>
              <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/30 px-2.5 py-1.5 text-emerald-200">
                3. liquidEdgeLens(uv, uMouse)
              </div>
              <div className="rounded-lg border border-indigo-500/25 bg-indigo-950/30 px-2.5 py-1.5 text-indigo-200">
                4. RenderPipeline.outputNode
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setBackendLabel("Switching…");
              setForceWebGL((v) => !v);
            }}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
              forceWebGL
                ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-100"
                : "border-white/15 bg-slate-900 text-slate-300 hover:text-white"
            }`}
          >
            {forceWebGL ? "Using Forced WebGL 2 (Click for Auto)" : "Test WebGL 2 Fallback (forceWebGL)"}
          </button>
        </div>

        <div className="grid gap-3 rounded-xl border border-white/10 bg-slate-950/75 p-3.5 sm:grid-cols-2 lg:col-span-8">
          <label className="rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Lens Strength</span>
              <span className="font-mono text-emerald-300">{strength.toFixed(3)}</span>
            </div>
            <input
              type="range"
              min={0.01}
              max={0.22}
              step={0.005}
              value={strength}
              onChange={(e) => setStrength(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-400"
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              UV offset strength inside lens mask
            </span>
          </label>

          <label className="rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Lens Radius</span>
              <span className="font-mono text-cyan-300">{radius.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.42}
              step={0.01}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="mt-2 w-full accent-cyan-400"
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              smoothstep() outer radius in UV space
            </span>
          </label>

          <label className="rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>RGB Edge Dispersion</span>
              <span className="font-mono text-pink-300">{dispersion.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.35}
              step={0.01}
              value={dispersion}
              onChange={(e) => setDispersion(Number(e.target.value))}
              className="mt-2 w-full accent-pink-400"
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              R / G / B offset multiplier (1±dispersion)
            </span>
          </label>

          <div className="flex flex-col justify-between gap-2 rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
            <label className="block">
              <div className="flex justify-between text-slate-300">
                <span>Scene &amp; Wobble Speed</span>
                <span className="font-mono text-indigo-300">{wobbleSpeed.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min={0}
                max={2.5}
                step={0.1}
                value={wobbleSpeed}
                onChange={(e) => setWobbleSpeed(Number(e.target.value))}
                className="mt-1.5 w-full accent-indigo-400"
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
              {lightMode ? "☀ Light Scene (Active)" : "🌙 Switch to Light Scene"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
