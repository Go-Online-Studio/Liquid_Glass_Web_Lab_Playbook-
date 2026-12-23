import type { CSSProperties } from "react";
import "../styles/marquee-hero.css";

const ITEMS = ["Design", "Motion", "CSS", "Shaders"]; // Original Lesson 1 card labels

export interface MarqueeHeroProps {
  /** Animation duration in seconds (original default: 50s) */
  durationSec?: number;
  /** Outermost blur layer radius in px (original default: 8px) */
  outerBlurPx?: number;
  /** Pause marquee motion (e.g., testing prefers-reduced-motion) */
  paused?: boolean;
  /** Show dashed overlay guides for the stepped mask strips */
  showMaskGuides?: boolean;
  /** Preview light-mode contrast behavior vs dark studio */
  lightPreview?: boolean;
}

export function MarqueeHero({
  durationSec = 50,
  outerBlurPx = 8,
  paused = false,
  showMaskGuides = false,
  lightPreview = false,
}: MarqueeHeroProps) {
  // 3 stepped radii matching the mobile GPU budget (<20px)
  const blurLayers = [
    { r: "2px", s: "0%", e: "45%" },
    { r: "6px", s: "28%", e: "72%" },
    { r: `${outerBlurPx}px`, s: "40%", e: "100%" },
  ];

  const cardSurface = lightPreview
    ? "bg-slate-900/10 text-slate-900 border border-slate-900/15"
    : "bg-white/10 text-white border border-white/15";

  return (
    <div
      className={`marquee-stage relative overflow-hidden w-full rounded-2xl py-8 transition-colors ${
        lightPreview ? "bg-slate-100" : "bg-slate-950/90"
      }`}
      style={
        {
          "--marquee-duration": `${durationSec}s`,
          "--marquee-play-state": paused ? "paused" : "running",
        } as CSSProperties
      }
    >
      {/* Left fade-out stack */}
      <div
        className={`edge-blur left-0 [--dir:to_left] ${
          showMaskGuides ? "border-r-2 border-dashed border-cyan-400/80 bg-cyan-500/10" : ""
        }`}
      >
        {blurLayers.map((l, idx) => (
          <span
            key={`l-${idx}-${l.r}`}
            style={
              {
                "--r": l.r,
                "--s": l.s,
                "--e": l.e,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Moving strip containing duplicated card groups for continuous loop */}
      <div className="track">
        {ITEMS.map((t) => (
          <div key={t} className={`px-6 py-3 text-4xl sm:text-6xl font-bold tracking-tight rounded-xl ${cardSurface}`}>
            {t}
          </div>
        ))}
        {ITEMS.map((t) => (
          <div key={`dup-${t}`} aria-hidden="true" className={`px-6 py-3 text-4xl sm:text-6xl font-bold tracking-tight rounded-xl ${cardSurface}`}>
            {t}
          </div>
        ))}
        {ITEMS.map((t) => (
          <div key={`dup2-${t}`} aria-hidden="true" className={`px-6 py-3 text-4xl sm:text-6xl font-bold tracking-tight rounded-xl ${cardSurface}`}>
            {t}
          </div>
        ))}
      </div>

      {/* Right fade-out stack */}
      <div
        className={`edge-blur right-0 [--dir:to_right] ${
          showMaskGuides ? "border-l-2 border-dashed border-indigo-400/80 bg-indigo-500/10" : ""
        }`}
      >
        {blurLayers.map((l, idx) => (
          <span
            key={`r-${idx}-${l.r}`}
            style={
              {
                "--r": l.r,
                "--s": l.s,
                "--e": l.e,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}

export default MarqueeHero;
