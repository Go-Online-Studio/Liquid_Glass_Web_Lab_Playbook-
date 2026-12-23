import { useState } from "react";
import edgeBlurImg from "../../assets/lessons/edge-blur-layers.jpg";
import { ExerciseDeck } from "../../components/exercises/ExerciseDeck";
import { BlurCostChart } from "../../components/visuals/BlurCostChart";
import { MarqueeHero } from "./components/MarqueeHero";
import { lesson01Data } from "./data/lesson01Data";

export function Lesson01Page() {
  const [durationSec, setDurationSec] = useState<number>(50);
  const [outerBlurPx, setOuterBlurPx] = useState<number>(8);
  const [paused, setPaused] = useState<boolean>(false);
  const [showMaskGuides, setShowMaskGuides] = useState<boolean>(false);
  const [lightPreview, setLightPreview] = useState<boolean>(false);

  return (
    <div className="space-y-6">
      {/* Live Preserved Lesson 1 Component + Interactive Parameter Sandbox */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
              Your Original Lesson 1 Component · Live Stage
            </span>
            <h2 className="mt-1.5 text-lg font-semibold text-white">
              &lt;MarqueeHero /&gt; Interactive Sandbox
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Stored in <code className="text-cyan-300">src/lessons/lesson-01-edge-blur-marquee/components/MarqueeHero.tsx</code>. Tweak live parameters below to test your Week 1 exercise!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDurationSec(50);
              setOuterBlurPx(8);
              setPaused(false);
              setShowMaskGuides(false);
              setLightPreview(false);
            }}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
          >
            Reset to Original Defaults
          </button>
        </div>

        <MarqueeHero
          durationSec={durationSec}
          outerBlurPx={outerBlurPx}
          paused={paused}
          showMaskGuides={showMaskGuides}
          lightPreview={lightPreview}
        />

        {/* Sandbox Controls */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="rounded-xl border border-white/10 bg-slate-950/65 p-3 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Scroll Duration</span>
              <span className="font-mono text-cyan-300">{durationSec}s</span>
            </div>
            <input
              type="range"
              min={10}
              max={70}
              value={durationSec}
              onChange={(e) => setDurationSec(Number(e.target.value))}
              className="mt-2 w-full accent-cyan-400"
            />
          </label>

          <label className="rounded-xl border border-white/10 bg-slate-950/65 p-3 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Outer Blur Radius</span>
              <span className={`font-mono ${outerBlurPx < 20 ? "text-emerald-300" : "text-amber-300"}`}>
                {outerBlurPx}px {outerBlurPx < 20 ? "(Safe)" : "(>20px!)"}
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={24}
              value={outerBlurPx}
              onChange={(e) => setOuterBlurPx(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-400"
            />
          </label>

          <button
            type="button"
            onClick={() => setShowMaskGuides((v) => !v)}
            className={`rounded-xl border p-3 text-left text-xs transition ${
              showMaskGuides
                ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-100"
                : "border-white/10 bg-slate-950/65 text-slate-300 hover:border-white/20"
            }`}
          >
            <div className="font-semibold">Mask Strip Guides</div>
            <div className="mt-0.5 text-[11px] opacity-80">
              {showMaskGuides ? "Showing 100px edge-blur strips" : "Click to visualize edge strips"}
            </div>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              className={`rounded-xl border p-2.5 text-center text-xs font-medium transition ${
                paused
                  ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                  : "border-white/10 bg-slate-950/65 text-slate-300 hover:border-white/20"
              }`}
            >
              {paused ? "▶ Resume" : "⏸ Reduce Motion"}
            </button>
            <button
              type="button"
              onClick={() => setLightPreview((v) => !v)}
              className={`rounded-xl border p-2.5 text-center text-xs font-medium transition ${
                lightPreview
                  ? "border-white bg-white text-slate-900"
                  : "border-white/10 bg-slate-950/65 text-slate-300 hover:border-white/20"
              }`}
            >
              {lightPreview ? "☀ Light Stage" : "🌙 Dark Stage"}
            </button>
          </div>
        </div>
      </section>

      {/* Graphics, Visual Diagram & Blur Cost Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg lg:col-span-5">
          <span className="inline-flex rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
            Visual Architecture · 3-Layer Stack
          </span>
          <h3 className="mt-1.5 text-base font-semibold text-white">
            Stepped Mask-Image Progressive Blur
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Three overlapping planes stagger their <code className="text-cyan-300">mask-image</code> stops so blur ramps up invisibly without a hard cutoff line.
          </p>
          <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
            <img
              src={edgeBlurImg}
              alt="Isometric diagram showing 2px, 6px, and 14px stacked translucent planes over a card grid"
              className="w-full object-cover"
            />
          </div>
          <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
            <li>• Layer 1: <code className="text-cyan-300">2px</code> blur fading 0% → 45%</li>
            <li>• Layer 2: <code className="text-cyan-300">6px</code> blur fading 28% → 72%</li>
            <li>• Layer 3: <code className="text-cyan-300">8–14px</code> blur fading 40–55% → 100%</li>
          </ul>
        </div>

        <div className="lg:col-span-7">
          <BlurCostChart />
        </div>
      </div>

      {/* 3-Level Progressive Learning Notes */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
        <span className="inline-flex rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-medium text-cyan-300">
          3-Level Guided Study Notes
        </span>
        <h3 className="mt-1.5 text-lg font-semibold text-white">From Analogy to Production CSS</h3>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {lesson01Data.levels.map((lvl) => (
            <div key={lvl.level} className="flex flex-col rounded-xl border border-white/10 bg-slate-950/65 p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                {lvl.badge}
              </span>
              <h4 className="mt-1 text-sm font-semibold text-white">{lvl.title}</h4>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{lvl.summary}</p>
              {lvl.bullets && (
                <ul className="mt-3 space-y-1.5 text-xs text-slate-400">
                  {lvl.bullets.map((b, i) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
              )}
              {lvl.codeSnippet && (
                <pre className="mt-3 overflow-x-auto rounded-lg border border-white/10 bg-slate-900 p-3 font-mono text-[11px] text-cyan-100">
                  {lvl.codeSnippet}
                </pre>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Exercises */}
      <ExerciseDeck exercises={lesson01Data.exercises} heading="Lesson 1 · Exercises & Code Challenges" />
    </div>
  );
}
