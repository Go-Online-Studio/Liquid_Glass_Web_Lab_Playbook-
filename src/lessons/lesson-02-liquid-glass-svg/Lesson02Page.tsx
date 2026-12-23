import liquidGlassImg from "../../assets/lessons/liquid-glass-anatomy.jpg";
import { ExerciseDeck } from "../../components/exercises/ExerciseDeck";
import { BrowserParityChart } from "../../components/visuals/BrowserParityChart";
import { OpticsPipelineDiagram } from "../../components/visuals/OpticsPipelineDiagram";
import { SdfBezelChart } from "../../components/visuals/SdfBezelChart";
import { LiquidGlassStage } from "./components/LiquidGlassStage";
import { lesson02Data } from "./data/lesson02Data";

export function Lesson02Page() {
  return (
    <div className="space-y-6">
      {/* Live Optical Liquid Glass + SDF Displacement + Spring Cursor Stage */}
      <LiquidGlassStage />

      {/* Visual Side-by-Side Image + Interactive SDF & RGB 128 Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg lg:col-span-5">
          <span className="inline-flex rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-medium text-cyan-300">
            Visual Comparison · WWDC 2025 Shift
          </span>
          <h3 className="mt-1.5 text-base font-semibold text-white">
            Glassmorphism (Left) vs. Liquid Glass (Right)
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Flat frosted cards blur pixels uniformly. Liquid Glass keeps the inner area crisp while curving refraction along the perimeter and catching an asymmetric top-lit specular highlight.
          </p>
          <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
            <img
              src={liquidGlassImg}
              alt="Comparison between flat frosted glassmorphism rectangle on the left and curved refractive Liquid Glass pill on the right"
              className="w-full object-cover"
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-white/10 bg-slate-950/60 p-2.5">
              <div className="font-semibold text-slate-200">Glassmorphism</div>
              <div className="mt-0.5 text-[11px] text-slate-400">Uniform blur(), flat 1px border, zero ray bending.</div>
            </div>
            <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-2.5">
              <div className="font-semibold text-cyan-200">Liquid Glass</div>
              <div className="mt-0.5 text-[11px] text-cyan-100/80">SDF rim refraction + saturate(170%) + top specular rim.</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <SdfBezelChart />
        </div>
      </div>

      {/* Optical Ray Diagram & Cross-Browser Matrix */}
      <OpticsPipelineDiagram />
      <BrowserParityChart />

      {/* 3-Level Conceptual Study Guide */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
        <span className="inline-flex rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
          3-Level Guided Study Notes
        </span>
        <h3 className="mt-1.5 text-lg font-semibold text-white">Understanding Liquid Glass (Analogy → Live Code)</h3>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {lesson02Data.levels.map((lvl) => (
            <div key={lvl.level} className="flex flex-col rounded-xl border border-white/10 bg-slate-950/65 p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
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
                <pre className="mt-3 overflow-x-auto rounded-lg border border-dashed border-cyan-400/30 bg-slate-900 p-3 font-mono text-[11px] text-cyan-200">
                  {lvl.codeSnippet}
                </pre>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Lesson 2 Exercises */}
      <ExerciseDeck exercises={lesson02Data.exercises} heading="Lesson 2 · Liquid Glass Understanding & Exercises" />
    </div>
  );
}
