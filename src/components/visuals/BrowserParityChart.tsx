import { useState } from "react";

interface TierRow {
  id: string;
  tier: string;
  liveDom: number; // 0..100 score
  refraction: number;
  parity: number;
  lightweight: number;
  note: string;
}

const ROWS: TierRow[] = [
  {
    id: "css",
    tier: "Tier 1 · CSS backdrop-filter",
    liveDom: 100,
    refraction: 10,
    parity: 100,
    lightweight: 100,
    note: "Zero JS. Universal blur + saturation across Chrome, Safari, Firefox. No coordinate refraction.",
  },
  {
    id: "svg",
    tier: "Tier 1+ · SVG feDisplacementMap",
    liveDom: 85,
    refraction: 62,
    parity: 38,
    lightweight: 92,
    note: "Live DOM refraction works in Chromium only; Safari (Bug 245510) & Firefox drop SVG backdrop chains.",
  },
  {
    id: "webgl2",
    tier: "Tier 2 · Vanilla WebGL 2 Shader",
    liveDom: 20,
    refraction: 88,
    parity: 98,
    lightweight: 85,
    note: "~2–8 KB zero-dep shader. Identical refraction & RGB dispersion across Safari, Firefox, Chrome (needs texture).",
  },
  {
    id: "webgpu",
    tier: "Tier 3 · R3F + WebGPU / TSL",
    liveDom: 25,
    refraction: 100,
    parity: 95,
    lightweight: 28,
    note: "~86.8% full + 1.8% partial WebGPU support (Nov 2026); WebGPURenderer auto-falls back to WebGL 2.",
  },
];

type MetricKey = "refraction" | "parity" | "liveDom" | "lightweight";

const METRICS: { key: MetricKey; label: string; color: string }[] = [
  { key: "parity", label: "Cross-Browser Parity", color: "bg-cyan-400" },
  { key: "refraction", label: "Optical Refraction", color: "bg-indigo-400" },
  { key: "liveDom", label: "Live DOM Sampling", color: "bg-emerald-400" },
  { key: "lightweight", label: "Bundle Lightness", color: "bg-amber-400" },
];

export function BrowserParityChart() {
  const [selectedMetric, setSelectedMetric] = useState<MetricKey | "all">("all");
  const [browserSim, setBrowserSim] = useState<"chrome" | "safari" | "firefox">("chrome");

  const visibleMetrics = selectedMetric === "all" ? METRICS : METRICS.filter((m) => m.key === selectedMetric);

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
            Dec 2026 Engineering Trade-Offs
          </span>
          <h3 className="mt-1.5 text-base font-semibold text-white">
            Refraction Tier Comparison &amp; Cross-Browser Trap Simulator
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Why production teams layer CSS as the universal baseline and gate SVG <code className="text-cyan-300">backdrop-filter: url()</code> at runtime.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-slate-950 p-1 text-[11px]">
          <button
            type="button"
            onClick={() => setSelectedMetric("all")}
            className={`rounded-lg px-2.5 py-1 font-medium transition ${selectedMetric === "all" ? "bg-white/15 text-white" : "text-slate-400"}`}
          >
            All Metrics
          </button>
          {METRICS.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setSelectedMetric(m.key)}
              className={`rounded-lg px-2.5 py-1 font-medium transition ${selectedMetric === m.key ? "bg-white/15 text-white" : "text-slate-400"}`}
            >
              {m.label.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Bar Chart Matrix */}
      <div className="mt-4 space-y-3">
        {ROWS.map((row) => (
          <div key={row.id} className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white">{row.tier}</span>
              <span className="text-[11px] text-slate-400">{row.note}</span>
            </div>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {visibleMetrics.map((m) => (
                <div key={m.key}>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>{m.label}</span>
                    <span className="font-mono text-slate-200">{row[m.key]}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className={`h-full rounded-full ${m.color} transition-all duration-300`} style={{ width: `${row[m.key]}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive @supports Trap Simulator */}
      <div className="mt-4 rounded-xl border border-cyan-500/20 bg-cyan-950/20 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-semibold text-cyan-200">
              Interactive Trap Check: Why plain <code className="font-mono">@supports (backdrop-filter: url(#id))</code> fails
            </h4>
            <p className="text-[11px] text-slate-400">
              Switch browser engine to see what CSS <code className="font-mono">@supports</code> evaluates vs. what actually renders on screen.
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-white/10 bg-slate-950 p-1 text-xs">
            {(["chrome", "safari", "firefox"] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBrowserSim(b)}
                className={`rounded-md px-2.5 py-1 capitalize transition ${
                  browserSim === b ? "bg-cyan-500/20 text-cyan-200" : "text-slate-400 hover:text-white"
                }`}
              >
                {b === "chrome" ? "Chromium" : b === "safari" ? "Safari" : "Firefox"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-white/10 bg-slate-950/75 p-3 text-xs">
            <div className="text-[10px] uppercase tracking-wider text-rose-300">❌ Naive CSS @supports(backdrop-filter: url(#id))</div>
            <p className="mt-1 text-slate-300">
              {browserSim === "chrome" && "Evaluates TRUE → Chromium paints SVG refraction + blur."}
              {browserSim === "safari" && "Evaluates TRUE (syntactically valid!) → wipes out your blur() fallback and paints NOTHING (WebKit Bug 245510)!"}
              {browserSim === "firefox" && "Evaluates TRUE → WebRender drops SVG backdrop chain and breaks your working frosted blur fallback!"}
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-3 text-xs">
            <div className="text-[10px] uppercase tracking-wider text-emerald-300">✓ Runtime Chromium Gate (.supports-svg-backdrop)</div>
            <p className="mt-1 text-slate-300">
              {browserSim === "chrome" && "Runtime script adds .supports-svg-backdrop → Layer 2 activates optical SDF displacement cleanly."}
              {browserSim === "safari" && "Runtime script omits class → Layer 1 CSS backdrop-filter: blur(6px) saturate(170%) keeps rich frosted glass intact."}
              {browserSim === "firefox" && "Runtime script omits class → Layer 1 CSS frosted glass renders reliably with zero broken backdrop."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
