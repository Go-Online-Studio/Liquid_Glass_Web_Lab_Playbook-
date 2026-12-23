import { ExerciseDeck } from "../../components/exercises/ExerciseDeck";
import { BrowserParityChart } from "../../components/visuals/BrowserParityChart";
import { WebGPUHeroStage } from "./components/WebGPUHeroStage";
import { lesson04Data } from "./data/lesson04Data";

const TIER_GUIDE = [
  {
    tier: "Tier 1 · CSS + Masks",
    stack: "React + TS + Tailwind v4 + CSS masks/scroll timelines + SVG accent",
    whenToStop: "Marketing sites, text-heavy heroes, strict INP & Lighthouse budgets.",
    color: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
  },
  {
    tier: "Tier 2 · Vanilla WebGL 2",
    stack: "React + TS + #version 300 es <canvas> (~2–8 KB shader)",
    whenToStop: "Image/video heroes needing identical Safari/FF refraction without Three.js weight.",
    color: "border-cyan-500/30 bg-cyan-500/10 text-cyan-200",
  },
  {
    tier: "Tier 3 · WebGPU + TSL",
    stack: "Three.js 0.188 + R3F v9 + WebGPURenderer + RenderPipeline + TSL",
    whenToStop: "Flagship 3D portfolios, product configurators, caustics, and compute physics.",
    color: "border-indigo-500/30 bg-indigo-500/10 text-indigo-200",
  },
];

export function Lesson04Page() {
  return (
    <div className="space-y-6">
      {/* Live R3F + WebGPURenderer + TSL RenderPipeline Stage */}
      <WebGPUHeroStage />

      {/* When to Stop at Tier 1 / 2 vs Tier 3 */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
        <span className="inline-flex rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
          Architecture Guide · Don&apos;t Over-Engineer
        </span>
        <h3 className="mt-1.5 text-base font-semibold text-white">
          When to Stop at CSS or WebGL 2 vs. Shipping Three.js / R3F
        </h3>

        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {TIER_GUIDE.map((item) => (
            <div key={item.tier} className={`rounded-xl border p-4 ${item.color}`}>
              <div className="text-xs font-bold">{item.tier}</div>
              <div className="mt-1.5 text-[11px] opacity-90">
                <strong>Stack:</strong> {item.stack}
              </div>
              <div className="mt-1.5 text-[11px] opacity-90">
                <strong>Stop here when:</strong> {item.whenToStop}
              </div>
            </div>
          ))}
        </div>
      </section>

      <BrowserParityChart />

      {/* 3-Level Progressive Study Notes */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
        <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
          3-Level Guided Study Notes
        </span>
        <h3 className="mt-1.5 text-lg font-semibold text-white">Understanding WebGPU, TSL &amp; Production Heroes</h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {lesson04Data.levels.map((lvl) => (
            <div key={lvl.level} className="flex flex-col rounded-xl border border-white/10 bg-slate-950/65 p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">{lvl.badge}</span>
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
                <pre className="mt-3 overflow-x-auto rounded-lg border border-white/10 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-emerald-100">
                  {lvl.codeSnippet}
                </pre>
              )}
            </div>
          ))}
        </div>
      </section>

      <ExerciseDeck exercises={lesson04Data.exercises} heading="Lesson 4 · TSL Challenge & Pre-Deploy QA" />
    </div>
  );
}
