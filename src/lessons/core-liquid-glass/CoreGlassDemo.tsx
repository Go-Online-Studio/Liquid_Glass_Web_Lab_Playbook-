// CoreGlassDemo.tsx — EDIT values below (SCALE, BEZEL, BLUR) & watch all 4 tiles update!
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { MotionConfig, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { createCoreGlassMap, type GlassVariant } from "./coreSdfMap";

// TRY: tweak these 4 numbers and save the file!
const LENS_W = 200;
const LENS_H = 88;
const SCALE = 34; // HINT: bend strength in <feDisplacementMap scale={SCALE} />
const BEZEL = 26; // HINT: curved rim thickness in px
const BLUR = 1.2; // HINT: keep low (0–2.5px) for clear watery glass

const VARIANTS: { id: GlassVariant; label: string }[] = [
  { id: "bulge", label: "V1 · +n" },
  { id: "pinch", label: "V2 · -n" },
  { id: "swap", label: "V3 · swap nx↔ny" },
  { id: "wave", label: "V4 · custom curve" },
];

// Minimal Chromium check (Safari/Firefox use counter-translated copy layer below)
const IS_CHROMIUM =
  typeof navigator !== "undefined" &&
  /Chrome|Chromium|Edg/.test(navigator.userAgent) &&
  !/OPR|Opera/.test(navigator.userAgent);

function GridBackdrop({ patternId }: { patternId: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#070b14]">
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
        <defs>
          <pattern id={patternId} width="26" height="26" patternUnits="userSpaceOnUse">
            <path d="M 26 0 L 0 0 0 26" fill="none" stroke="rgba(148,163,184,0.28)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        <circle cx="28%" cy="50%" r="54" fill="rgba(56,189,248,0.55)" />
        <circle cx="72%" cy="50%" r="54" fill="rgba(244,114,182,0.5)" />
        <rect x="0" y="47%" width="100%" height="8" fill="rgba(255,255,255,0.24)" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-3xl font-black tracking-tight text-white/90">
        GLASS
      </div>
    </div>
  );
}

function GlassTile({ id, label }: { id: GlassVariant; label: string }) {
  const uid = useId().replace(/:/g, "");
  const filterId = `core-lg-${uid}-${id}`;
  const tileRef = useRef<HTMLDivElement>(null);
  const [tileW, setTileW] = useState(580);

  const mapUrl = useMemo(
    () => (typeof document === "undefined" ? "" : createCoreGlassMap(LENS_W, LENS_H, LENS_H / 2, BEZEL, id)),
    [id]
  );

  // HINT: spring follows pointer with smooth liquid lag (no React re-renders)
  const mx = useMotionValue(180);
  const my = useMotionValue(61);
  const x = useSpring(mx, { stiffness: 200, damping: 22, mass: 0.7 });
  const y = useSpring(my, { stiffness: 200, damping: 22, mass: 0.7 });
  const negX = useTransform(x, (v) => -v);
  const negY = useTransform(y, (v) => -v);

  // Keep lens centered initially & copy-layer matched to tile width
  useEffect(() => {
    const el = tileRef.current;
    if (!el) return;
    const sync = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) {
        setTileW(w);
        mx.set(w / 2 - LENS_W / 2);
      }
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mx]);

  return (
    <div
      ref={tileRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - rect.left - LENS_W / 2);
        my.set(e.clientY - rect.top - LENS_H / 2);
      }}
      className="relative h-[210px] w-full overflow-hidden rounded-2xl border border-white/15 select-none"
    >
      {/* HINT: filterUnits="userSpaceOnUse" + sRGB keeps map pixels 1:1 with lens */}
      <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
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
                result="map"
              />
            )}
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={SCALE}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <GridBackdrop patternId={`p-bg-${uid}`} />

      {/* Live Liquid Glass pill — MUST be absolute inside relative parent */}
      <motion.div
        style={{
          x,
          y,
          width: LENS_W,
          height: LENS_H,
          backdropFilter: IS_CHROMIUM ? `url(#${filterId}) blur(${BLUR}px) saturate(180%)` : undefined,
        }}
        className="pointer-events-none absolute left-0 top-0 z-10 overflow-hidden rounded-full border border-white/35 bg-white/[0.06] shadow-[0_14px_34px_rgba(0,0,0,0.42),inset_0_1.5px_1.5px_rgba(255,255,255,0.75),inset_0_-1.5px_2px_rgba(255,255,255,0.22)]"
      >
        {!IS_CHROMIUM && (
          <div style={{ width: LENS_W, height: LENS_H, filter: `url(#${filterId}) blur(${BLUR}px) saturate(180%)` }}>
            <motion.div style={{ x: negX, y: negY, width: tileW, height: 210 }} className="absolute left-0 top-0">
              <GridBackdrop patternId={`p-copy-${uid}`} />
            </motion.div>
          </div>
        )}
      </motion.div>

      {/* Variant chip + exact PNG color map thumbnail */}
      <span className="pointer-events-none absolute left-2.5 top-2.5 z-20 rounded-md bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-200 border border-white/15">
        {label}
      </span>
      {mapUrl && (
        <img
          src={mapUrl}
          alt={label}
          className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 h-9 w-auto rounded-full border border-white/30 shadow-lg"
        />
      )}
    </div>
  );
}

export function CoreGlassDemo() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="grid gap-4 md:grid-cols-2">
        {VARIANTS.map((v) => (
          <GlassTile key={v.id} id={v.id} label={v.label} />
        ))}
      </div>
    </MotionConfig>
  );
}
