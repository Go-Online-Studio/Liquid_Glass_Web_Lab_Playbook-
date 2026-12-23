const WEEKS = [
  { week: "Lesson 1", title: "CSS Edge Blur & Scroll Timelines", hours: 4.5, sessions: 3, status: "Code Live" },
  { week: "Lesson 2", title: "Liquid Glass, SDF & Spring Cursor", hours: 4.5, sessions: 3, status: "Code Live" },
  { week: "Lesson 3", title: "GLSL Fragment Shaders & WebGL 2", hours: 5.0, sessions: 3, status: "Code Live" },
  { week: "Lesson 4", title: "WebGPU, TSL & Production QA", hours: 4.5, sessions: 3, status: "Code Live" },
];

export function RoadmapTimelineChart({ onSelectLesson }: { onSelectLesson?: (index: number) => void }) {
  const maxHours = 5.5;

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* 4-Week Study Hours Bar Chart */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 lg:col-span-7">
        <span className="inline-flex rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
          4-Week Catch-Up Plan · 18.5 Hours Total
        </span>
        <h3 className="mt-1.5 text-base font-semibold text-white">Weekly Study Cadence (3 × 90-min Sessions)</h3>
        <p className="mt-0.5 text-xs text-slate-400">
          Click any week bar to jump straight into that lesson workspace.
        </p>

        <div className="mt-4 space-y-3">
          {WEEKS.map((w, idx) => (
            <button
              key={w.week}
              type="button"
              onClick={() => onSelectLesson?.(idx + 1)}
              className="block w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-left transition hover:border-cyan-400/40 hover:bg-slate-950"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-cyan-300">{w.week}</span>
                  <span className="font-medium text-white">{w.title}</span>
                </div>
                <span className="font-mono text-slate-300">{w.hours.toFixed(1)}h · {w.status}</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full ${
                    idx === 0 ? "bg-emerald-400" : idx === 1 ? "bg-cyan-400" : "bg-indigo-400/70"
                  }`}
                  style={{ width: `${(w.hours / maxHours) * 100}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Platform & Ecosystem Benchmarks from PDF */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/75 p-5 lg:col-span-5">
        <div>
          <span className="inline-flex rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-medium text-cyan-300">
            Late-2026 Ecosystem Signals
          </span>
          <h3 className="mt-1.5 text-base font-semibold text-white">Roadmap Benchmarks</h3>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-white/10 bg-slate-950/65 p-3">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Tailwind CSS v4 Catalyst Build Drop</span>
              <span className="font-mono text-emerald-300">378ms → 100ms</span>
            </div>
            <div className="mt-2 flex items-center gap-2 text-[10px] font-mono text-slate-400">
              <span>v3.4</span>
              <div className="h-2 flex-1 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full w-full bg-slate-500" />
              </div>
              <span>378ms</span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-[10px] font-mono text-emerald-300">
              <span>v4.0</span>
              <div className="h-2 flex-1 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-emerald-400" style={{ width: `${(100 / 378) * 100}%` }} />
              </div>
              <span>100ms</span>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/65 p-3">
            <div className="text-xs text-slate-300">State of CSS Active Usage &amp; WebGPU Reach</div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-white/5 p-2">
                <div className="text-[10px] text-slate-400">Tailwind CSS</div>
                <div className="font-mono text-sm font-semibold text-cyan-300">37.0%</div>
                <div className="text-[10px] text-slate-500">vs 21.6% Bootstrap</div>
              </div>
              <div className="rounded-lg bg-white/5 p-2">
                <div className="text-[10px] text-slate-400">WebGPU Nov 2026</div>
                <div className="font-mono text-sm font-semibold text-indigo-300">~88.6%</div>
                <div className="text-[10px] text-slate-500">86.8% full + 1.8% part</div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/65 p-3 text-xs text-slate-300">
            <strong className="text-white">WCAG 2.2 AA Glass Rule:</strong>{" "}
            <span className="font-mono text-amber-300">4.5:1</span> body text &amp;{" "}
            <span className="font-mono text-amber-300">3:1</span> large text tested against the brightest scrolling card underneath.
          </div>
        </div>
      </div>
    </div>
  );
}
