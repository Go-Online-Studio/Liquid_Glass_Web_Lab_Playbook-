import { useEffect, useId, useMemo, useRef, useState } from "react";
import { MotionConfig, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { createGlassDisplacementMap, type NormalMode } from "../utils/sdfMap";
import "../styles/liquid-glass.css";

function isChromiumRuntime(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isChromium = /Chrome|Chromium|Edg/.test(ua) && !/OPR|Opera/.test(ua);
  const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua);
  return isChromium && !isSafari;
}

type RenderMode = "backdrop" | "copy" | "frost";

const LENS_W = 268;
const LENS_H = 114;

/**
 * Shared high-contrast graphic backdrop (grid + glowing orbs + typography + cards)
 * used both as the live stage background and inside the cross-browser copy-layer mode.
 */
function StageArtwork({ lightBackdrop, patternId }: { lightBackdrop: boolean; patternId: string }) {
  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between p-6 sm:p-8 ${
        lightBackdrop
          ? "bg-gradient-to-br from-slate-100 via-sky-50 to-amber-50 text-slate-900"
          : "bg-[#070b14] text-white"
      }`}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <pattern
            id={patternId}
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 36 0 L 0 0 0 36"
              fill="none"
              stroke={lightBackdrop ? "rgba(15,23,42,0.12)" : "rgba(148,163,184,0.22)"}
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />

        {/* Vibrant geometric shapes to clearly reveal rim bending */}
        <circle
          cx="22%"
          cy="44%"
          r="92"
          fill={lightBackdrop ? "rgba(14,165,233,0.45)" : "rgba(56,189,248,0.52)"}
        />
        <circle
          cx="46%"
          cy="56%"
          r="70"
          fill={lightBackdrop ? "rgba(139,92,246,0.42)" : "rgba(139,92,246,0.5)"}
        />
        <rect
          x="56%"
          y="24%"
          width="110"
          height="110"
          rx="24"
          transform="rotate(-12 61% 45%)"
          fill={lightBackdrop ? "rgba(251,146,60,0.45)" : "rgba(251,113,133,0.48)"}
        />
        <circle
          cx="79%"
          cy="58%"
          r="86"
          fill={lightBackdrop ? "rgba(244,114,182,0.42)" : "rgba(244,114,182,0.44)"}
        />
        {/* Crisp horizontal optical stripe passing through center */}
        <rect
          x="0"
          y="48%"
          width="100%"
          height="10"
          fill={lightBackdrop ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.18)"}
        />
      </svg>

      <div className="relative z-10 flex flex-wrap items-start justify-between gap-2">
        <h3 className="max-w-xl text-2xl font-bold tracking-tight sm:text-3xl">
          SDF Liquid Glass over live grid &amp; graphic layers
        </h3>
        <span
          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
            lightBackdrop
              ? "border-slate-900/20 bg-white/70 text-slate-800"
              : "border-white/20 bg-slate-950/60 text-cyan-200"
          }`}
        >
          Move cursor across stage
        </span>
      </div>

      <div className="relative z-10 grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { num: "01", title: "Refraction", bar: "bg-cyan-400" },
          { num: "02", title: "SDF Rim", bar: "bg-violet-400" },
          { num: "03", title: "Spring Lag", bar: "bg-pink-400" },
        ].map((item) => (
          <div
            key={item.num}
            className={`rounded-2xl border p-3.5 sm:p-5 backdrop-blur-sm ${
              lightBackdrop
                ? "border-slate-900/15 bg-white/55 text-slate-900"
                : "border-white/20 bg-white/10 text-white"
            }`}
          >
            <div className={`mb-2 h-1 w-10 rounded-full ${item.bar}`} />
            <div className="font-mono text-[10px] opacity-70">{item.num}</div>
            <div className="text-sm font-semibold sm:text-base">{item.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LiquidGlassStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const reactId = useId().replace(/:/g, "");

  const [stageSize, setStageSize] = useState({ width: 920, height: 380 });
  const [chromiumDetected] = useState<boolean>(() => isChromiumRuntime());

  // Default to "backdrop" on Chromium, "copy" on Safari/Firefox so refraction is always visible
  const [renderMode, setRenderMode] = useState<RenderMode>(() =>
    isChromiumRuntime() ? "backdrop" : "copy"
  );
  const [normalMode, setNormalMode] = useState<NormalMode>("default");
  const [scale, setScale] = useState<number>(36);
  const [bezel, setBezel] = useState<number>(28);
  const [blurPx, setBlurPx] = useState<number>(1.5);
  const [stiffness, setStiffness] = useState<number>(180);
  const [lightBackdrop, setLightBackdrop] = useState<boolean>(false);

  const mouseX = useMotionValue(320);
  const mouseY = useMotionValue(130);
  const lensX = useSpring(mouseX, { stiffness, damping: 22, mass: 0.8 });
  const lensY = useSpring(mouseY, { stiffness, damping: 22, mass: 0.8 });

  // Counter-translate values for cross-browser copy-layer mode
  const negX = useTransform(lensX, (v) => -v);
  const negY = useTransform(lensY, (v) => -v);

  // Center lens over the hero artwork and track stage dimensions via ResizeObserver

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
        mouseX.set(rect.width * 0.42 - LENS_W / 2);
        mouseY.set(rect.height * 0.48 - LENS_H / 2);
      }
    };

    update();
    const ro = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [mouseX, mouseY]);

  // Regenerate SDF displacement PNG whenever bezel or normal mode changes
  const mapUrl = useMemo(
    () =>
      typeof document === "undefined"
        ? ""
        : createGlassDisplacementMap(LENS_W, LENS_H, LENS_H / 2, bezel, normalMode),
    [bezel, normalMode]
  );

  // Include parameters in filterId so Safari/Chromium never serve a stale cached displacement map
  const filterId = `sdf-liquid-${reactId}-${bezel}-${normalMode}`;

  const effectiveBackdropStyle =
    renderMode === "backdrop" && chromiumDetected
      ? {
          backdropFilter: `url(#${filterId}) blur(${blurPx}px) saturate(180%) brightness(1.06)`,
        }
      : renderMode === "frost"
      ? {
          backdropFilter: `blur(${Math.max(blurPx, 10)}px) saturate(150%)`,
          WebkitBackdropFilter: `blur(${Math.max(blurPx, 10)}px) saturate(150%)`,
        }
      : {};

  return (
    <MotionConfig reducedMotion="user">
      <section className="rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-5 shadow-xl">
        {/* Header + Mode Toggle */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                Live Lesson 2 Component · SDF + feDisplacementMap + Spring
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  chromiumDetected
                    ? "bg-cyan-500/15 text-cyan-200"
                    : "bg-amber-500/15 text-amber-200"
                }`}
              >
                {chromiumDetected
                  ? "Chromium detected (live backdrop-filter: url() supported)"
                  : "Non-Chromium detected (use Copy-Layer mode for refraction)"}
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-semibold text-white">
              &lt;LiquidGlassStage /&gt; — Real Refractive Optical Lens
            </h2>
            <p className="mt-0.5 max-w-2xl text-xs text-slate-400">
              Powered by <code className="text-cyan-300">src/lessons/lesson-02-liquid-glass-svg/utils/sdfMap.ts</code>{" "}
              and <code className="text-cyan-300">motion/react</code> springs. Compare live SDF refraction against the old flat CSS frost placeholder!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-slate-950 p-1 text-xs">
            {(
              [
                { id: "backdrop", label: "Live backdrop-filter" },
                { id: "copy", label: "Cross-Browser Copy" },
                { id: "frost", label: "Old Flat Frost" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setRenderMode(m.id)}
                className={`rounded-lg px-2.5 py-1.5 font-medium transition ${
                  renderMode === m.id
                    ? m.id === "frost"
                      ? "bg-amber-500/20 text-amber-200"
                      : "bg-cyan-500/20 text-cyan-200"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Filter Definition — exact pixel region userSpaceOnUse + sRGB */}
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="pointer-events-none absolute"
        >
          <defs>
            <filter
              id={filterId}
              filterUnits="userSpaceOnUse"
              primitiveUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={LENS_W}
              height={LENS_H}
              colorInterpolationFilters="sRGB"
            >
              {mapUrl && (
                <feImage
                  href={mapUrl}
                  x="0"
                  y="0"
                  width={LENS_W}
                  height={LENS_H}
                  preserveAspectRatio="none"
                  result="sdfMap"
                />
              )}
              <feDisplacementMap
                in="SourceGraphic"
                in2="sdfMap"
                scale={scale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>

        {/* Interactive Stage (uses relative + absolute so pointer coords always match!) */}
        <div
          ref={stageRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            mouseX.set(e.clientX - rect.left - LENS_W / 2);
            mouseY.set(e.clientY - rect.top - LENS_H / 2);
          }}
          className="relative mt-4 h-[360px] w-full cursor-none overflow-hidden rounded-2xl border border-white/15 select-none sm:h-[400px]"
        >
          {/* Main Background Artwork */}
          <StageArtwork lightBackdrop={lightBackdrop} patternId={`grid-bg-${reactId}`} />

          {/* Floating Liquid Glass Pill Lens (absolute inside stage — fixes the fixed-positioning bug!) */}
          <motion.div
            style={{
              x: lensX,
              y: lensY,
              width: LENS_W,
              height: LENS_H,
              ...effectiveBackdropStyle,
            }}
            className={`pointer-events-none absolute left-0 top-0 z-20 overflow-hidden rounded-full ${
              renderMode === "frost" ? "liquid-pill-frost" : "liquid-pill-shell"
            }`}
          >
            {/* Cross-Browser Copy-Layer: counter-translated graphic refracted via regular filter: url() */}
            {renderMode === "copy" && (
              <div
                style={{
                  width: LENS_W,
                  height: LENS_H,
                  filter: `url(#${filterId}) blur(${blurPx}px) saturate(180%) brightness(1.08)`,
                }}
                className="relative overflow-hidden rounded-full"
              >
                <motion.div
                  style={{
                    x: negX,
                    y: negY,
                    width: stageSize.width,
                    height: stageSize.height,
                  }}
                  className="pointer-events-none absolute left-0 top-0"
                >
                  <StageArtwork lightBackdrop={lightBackdrop} patternId={`grid-copy-${reactId}`} />
                </motion.div>
              </div>
            )}

            {/* Non-Chromium notice when user picks live backdrop mode */}
            {renderMode === "backdrop" && !chromiumDetected && (
              <div className="flex h-full w-full items-center justify-center bg-slate-950/35 px-4 text-center text-[11px] font-medium text-amber-200 backdrop-blur-md">
                Safari/Firefox frosted fallback — switch to &ldquo;Cross-Browser Copy&rdquo; to preview refraction
              </div>
            )}

            {/* Specular Optical Rim Overlay */}
            {renderMode !== "frost" && <div className="liquid-pill-specular" />}
          </motion.div>
        </div>

        {/* Live SDF Map Preview + Optical Controls */}
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          {/* Generated PNG Displacement Map Preview */}
          <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3.5 lg:col-span-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">Live SDF Displacement Map</span>
              <span className="font-mono text-[10px] text-cyan-300">
                {LENS_W}×{LENS_H}px
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Neutral blue-gray (<code className="text-slate-200">128,128</code>) stays flat; Red/Green bezels push pixels around the rim.
            </p>
            <div className="mt-2.5 flex justify-center rounded-xl border border-white/10 bg-slate-900 p-2.5">
              {mapUrl && (
                <img
                  src={mapUrl}
                  alt="Generated SDF RGB displacement map showing neutral gray interior and colored bevel rim"
                  className="h-16 w-auto rounded-full border border-white/20"
                />
              )}
            </div>

            {/* Normal Mode Toggle (Interactive Check Question!) */}
            <div className="mt-2.5 flex flex-wrap gap-1">
              {(
                [
                  { id: "default", label: "+n (Bulge)" },
                  { id: "flipped", label: "−n (Pinch)" },
                  { id: "swapped", label: "Swap nx↔ny" },
                ] as const
              ).map((nm) => (
                <button
                  key={nm.id}
                  type="button"
                  onClick={() => setNormalMode(nm.id)}
                  className={`flex-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                    normalMode === nm.id
                      ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-200"
                      : "border-white/10 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {nm.label}
                </button>
              ))}
            </div>
          </div>

          {/* Real-time Sliders */}
          <div className="grid gap-3 rounded-xl border border-white/10 bg-slate-950/75 p-3.5 sm:grid-cols-2 lg:col-span-8">
            <label className="rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Refraction Scale</span>
                <span className="font-mono text-cyan-300">{scale}</span>
              </div>
              <input
                type="range"
                min={0}
                max={64}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="mt-2 w-full accent-cyan-400"
              />
              <span className="mt-1 block text-[10px] text-slate-500">
                Controls &lt;feDisplacementMap scale=&quot;{scale}&quot; /&gt;
              </span>
            </label>

            <label className="rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Bezel Rim Width</span>
                <span className="font-mono text-indigo-300">{bezel}px</span>
              </div>
              <input
                type="range"
                min={10}
                max={50}
                value={bezel}
                onChange={(e) => setBezel(Number(e.target.value))}
                className="mt-2 w-full accent-indigo-400"
              />
              <span className="mt-1 block text-[10px] text-slate-500">
                Narrower = crisp glass lip; wider = thick convex dome
              </span>
            </label>

            <label className="rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Inner Frost Blur</span>
                <span className="font-mono text-emerald-300">{blurPx.toFixed(1)}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={blurPx}
                onChange={(e) => setBlurPx(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-400"
              />
              <span className="mt-1 block text-[10px] text-slate-500">
                Keep low (0–2.5px) for clear watery glass vs heavy frost
              </span>
            </label>

            <div className="flex flex-col justify-between gap-2 rounded-lg border border-white/10 bg-slate-900/70 p-3 text-xs">
              <label className="block">
                <div className="flex justify-between text-slate-300">
                  <span>Spring Stiffness</span>
                  <span className="font-mono text-pink-300">{stiffness}</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={360}
                  step={10}
                  value={stiffness}
                  onChange={(e) => setStiffness(Number(e.target.value))}
                  className="mt-1.5 w-full accent-pink-400"
                />
              </label>
              <button
                type="button"
                onClick={() => setLightBackdrop((v) => !v)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  lightBackdrop
                    ? "border-amber-400/50 bg-amber-400/20 text-amber-200"
                    : "border-white/10 bg-slate-950 text-slate-300 hover:text-white"
                }`}
              >
                {lightBackdrop ? "☀ Light Stage (Active)" : "🌙 Switch to Light Backdrop"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
