import { useState } from "react";
import shaderPrismImg from "../../assets/lessons/shader-prism-lens.jpg";
import { ExerciseDeck } from "../../components/exercises/ExerciseDeck";
import { BrowserParityChart } from "../../components/visuals/BrowserParityChart";
import { WebGLLiquidStage } from "./components/WebGLLiquidStage";
import { lesson03Data } from "./data/lesson03Data";

const MATERIALS = [
  { name: "Subtle UI Glass", iorR: 1.18, iorG: 1.24, iorB: 1.30, spread: 10, note: "Matches Lesson 3 starter shader values." },
  { name: "Water Droplet", iorR: 1.32, iorG: 1.333, iorB: 1.346, spread: 14, note: "Natural water IOR = 1.333 from the roadmap guide." },
  { name: "Crown Crystal", iorR: 1.48, iorG: 1.52, iorB: 1.57, spread: 22, note: "Noticeable edge prism rainbow along steep curvature." },
  { name: "Diamond Prism", iorR: 2.34, iorG: 2.42, iorB: 2.51, spread: 34, note: "Extreme 2.42 IOR bend — dramatic jewel dispersion." },
];

export function Lesson03Page() {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const mat = MATERIALS[selectedIdx];

  return (
    <div className="space-y-6">
      {/* Live WebGL 2 Shader Stage with full UI options matching Lesson 2 */}
      <WebGLLiquidStage />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 lg:col-span-6">
          <span className="inline-flex rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-medium text-cyan-300">
            Visual Physics · Dispersion Prism
          </span>
          <h3 className="mt-1.5 text-base font-semibold text-white">
            Index of Refraction (IOR) &amp; RGB Split
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Sampling Red, Green, and Blue through slightly different IORs creates physical prism dispersion along curved lens normals.
          </p>
          <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
            <img
              src={shaderPrismImg}
              alt="Crystal dome splitting white beam into Red, Green, and Blue refracted rays"
              className="w-full object-cover"
            />
          </div>
        </div>

        {/* Interactive IOR Angle Preview */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 lg:col-span-6 flex flex-col justify-between">
          <div>
            <span className="inline-flex rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-300">
              Interactive Material IOR Simulator
            </span>
            <h3 className="mt-1.5 text-base font-semibold text-white">Compare Refraction Strengths</h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {MATERIALS.map((m, idx) => (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    selectedIdx === idx
                      ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                      : "border-white/10 bg-slate-950 text-slate-400 hover:text-white"
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-slate-950 p-4">
              <svg viewBox="0 0 380 140" className="w-full" role="img" aria-label="SVG diagram showing RGB ray dispersion angle by IOR">
                <line x1="20" y1="70" x2="170" y2="70" stroke="#ffffff" strokeWidth="3" />
                <circle cx="170" cy="70" r="24" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="1.5" />
                <line x1="170" y1="70" x2="355" y2={70 - mat.spread * 0.9} stroke="#fb7185" strokeWidth="2.5" />
                <line x1="170" y1="70" x2="355" y2={70} stroke="#34d399" strokeWidth="2.5" />
                <line x1="170" y1="70" x2="355" y2={70 + mat.spread * 1.1} stroke="#60a5fa" strokeWidth="2.5" />
                <text x="24" y="58" className="fill-slate-300 text-[10px]">Incident Beam</text>
                <text x="260" y="25" className="fill-rose-300 text-[10px] font-mono">R IOR {mat.iorR}</text>
                <text x="260" y="65" className="fill-emerald-300 text-[10px] font-mono">G IOR {mat.iorG}</text>
                <text x="260" y="128" className="fill-sky-300 text-[10px] font-mono">B IOR {mat.iorB}</text>
              </svg>
            </div>
          </div>

          <p className="mt-3 rounded-lg border border-white/10 bg-slate-950/70 p-3 text-xs text-slate-300">
            <strong className="text-white">{mat.name}:</strong> {mat.note}
          </p>
        </div>
      </div>

      {/* Cross-Browser Parity Matrix */}
      <BrowserParityChart />

      {/* 3-Level Guided Study Notes */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
        <span className="inline-flex rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
          3-Level Guided Study Notes
        </span>
        <h3 className="mt-1.5 text-lg font-semibold text-white">Understanding Fragment Shaders (Analogy → GLSL)</h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {lesson03Data.levels.map((lvl) => (
            <div key={lvl.level} className="flex flex-col rounded-xl border border-white/10 bg-slate-950/65 p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">{lvl.badge}</span>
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
                <pre className="mt-3 overflow-x-auto rounded-lg border border-white/10 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-cyan-100">
                  {lvl.codeSnippet}
                </pre>
              )}
            </div>
          ))}
        </div>
      </section>

      <ExerciseDeck exercises={lesson03Data.exercises} heading="Lesson 3 · WebGL 2 Exercises & Mini-Challenge" />
    </div>
  );
}
