import { useMemo, useState } from "react";

/**
 * Interactive visualizer for Liquid Glass Signed Distance Field (SDF),
 * quadratic bezel falloff (t^2), and Red/Green 128-centered displacement maps.
 * Formula grounded in Modern Visual Web Design Roadmap.pdf (pp. 5, 18-19).
 */
export function SdfBezelChart() {
  const [probeOffset, setProbeOffset] = useState<number>(84); // 0 = center, 100 = outer rim
  const [bezelWidth, setBezelWidth] = useState<number>(22);
  const [scale, setScale] = useState<number>(28);
  const [linearBugDemo, setLinearBugDemo] = useState<boolean>(false);

  const halfSize = 100; // Half pill width in diagram units
  // Map probeOffset (0..100) to signed distance sd (-100..0)
  const sd = -(halfSize - probeOffset);

  const calc = useMemo(() => {
    const insideBezel = sd <= 0 && sd > -bezelWidth;
    const t = insideBezel ? Math.max(0, Math.min(1, 1 + sd / bezelWidth)) : 0;
    const falloff = t * t;
    const nx = 1; // Right-edge probe horizontal normal
    const outR = Math.max(0, Math.min(255, Math.round(128 + nx * falloff * 127)));
    const outG = 128; // Horizontal edge probe has ny = 0
    const normalizedR = outR / 255;
    // If color-interpolation-filters="sRGB" is omitted, 128/255 (~0.502) converts to linear (~0.216) -> shifts neutral off-center!
    const linearShiftDemo = Math.pow(normalizedR, 2.2);
    const effectiveFactor = linearBugDemo ? linearShiftDemo - 0.5 : normalizedR - 0.5;
    const pixelShift = scale * effectiveFactor;
    return { insideBezel, t, falloff, outR, outG, pixelShift, normalizedR };
  }, [sd, bezelWidth, scale, linearBugDemo]);

  // SVG plot for falloff curve across -40px .. 0px
  const plotW = 420;
  const plotH = 155;
  const pad = { left: 40, right: 20, top: 18, bottom: 28 };
  const innerW = plotW - pad.left - pad.right;
  const innerH = plotH - pad.top - pad.bottom;

  const minSd = -50;
  const sdToX = (val: number) => pad.left + ((val - minSd) / (0 - minSd)) * innerW;
  const falloffToY = (f: number) => pad.top + innerH - f * innerH;

  const curveD = Array.from({ length: 51 }, (_, idx) => {
    const s = minSd + idx;
    const inB = s <= 0 && s > -bezelWidth;
    const tt = inB ? 1 + s / bezelWidth : 0;
    const f = tt * tt;
    return `${idx === 0 ? "M" : "L"}${sdToX(s).toFixed(1)},${falloffToY(f).toFixed(1)}`;
  }).join(" ");

  const clampedProbeSd = Math.max(minSd, Math.min(0, sd));

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
            Liquid Glass Optics · SDF + feDisplacementMap
          </span>
          <h3 className="mt-1.5 text-base font-semibold text-white">
            Interactive SDF Bezel Falloff &amp; RGB 128 Displacement Probe
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Slide the probe from center to rim. Neutral <code className="text-cyan-300">128</code> keeps text sharp in the middle while <code className="text-indigo-300">falloff = t²</code> bends light smoothly at the edge.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLinearBugDemo((v) => !v)}
          className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
            linearBugDemo
              ? "border-rose-400/50 bg-rose-500/15 text-rose-200"
              : "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          {linearBugDemo ? "⚠ Missing sRGB (Linear Drift Bug)" : "✓ color-interpolation-filters=\"sRGB\""}
        </button>
      </div>

      {/* Visual Pill Cross-Section + Live RGB Channel Readout */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-white/10 bg-slate-950/70 p-4 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
            <span>Pill Cross-Section (Center → Bezel → Rim)</span>
            <span className="font-mono text-slate-200">sd = {sd.toFixed(0)}px</span>
          </div>

          {/* Pill Strip Visualizer */}
          <div className="relative h-20 w-full overflow-hidden rounded-full border border-white/25 bg-slate-900">
            {/* Bezel zone left & right */}
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-rose-500/45 via-indigo-500/20 to-transparent"
              style={{ width: `${Math.min(45, (bezelWidth / halfSize) * 50)}%` }}
            />
            <div
              className="absolute inset-y-0 right-0 bg-gradient-to-l from-emerald-400/45 via-cyan-500/20 to-transparent"
              style={{ width: `${Math.min(45, (bezelWidth / halfSize) * 50)}%` }}
            />

            {/* Center label */}
            <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-slate-300 pointer-events-none">
              Flat Interior (R=128, G=128 · Readable Text)
            </div>

            {/* Probe marker along right half */}
            <div
              className="absolute inset-y-1 w-1 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]"
              style={{ left: `${50 + (probeOffset / 100) * 50}%` }}
            />
          </div>

          {/* Curve SVG */}
          <svg viewBox={`0 0 ${plotW} ${plotH}`} className="mt-3 w-full" role="img" aria-label="Quadratic bezel falloff curve t squared">
            <rect
              x={sdToX(-bezelWidth)}
              y={pad.top}
              width={sdToX(0) - sdToX(-bezelWidth)}
              height={innerH}
              fill="#818cf8"
              fillOpacity="0.12"
            />
            <line x1={pad.left} x2={plotW - pad.right} y1={falloffToY(0)} y2={falloffToY(0)} stroke="rgba(255,255,255,0.12)" />
            <line x1={pad.left} x2={plotW - pad.right} y1={falloffToY(1)} y2={falloffToY(1)} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
            <path d={curveD} fill="none" stroke="#818cf8" strokeWidth="2.5" />
            <circle
              cx={sdToX(clampedProbeSd)}
              cy={falloffToY(calc.falloff)}
              r="5.5"
              fill="#22d3ee"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <text x={pad.left - 6} y={falloffToY(1) + 3} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">1.0</text>
            <text x={pad.left - 6} y={falloffToY(0) + 3} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">0.0</text>
            <text x={sdToX(-bezelWidth)} y={plotH - 6} textAnchor="middle" className="fill-indigo-300 text-[10px] font-mono">-{bezelWidth}px bezel</text>
            <text x={sdToX(0)} y={plotH - 6} textAnchor="end" className="fill-cyan-300 text-[10px] font-mono">0px rim</text>
          </svg>
        </div>

        {/* Live Channel Metrics & Swatch */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/70 p-4 lg:col-span-5">
          <div>
            <div className="text-xs font-medium text-slate-300">Encoded Displacement Pixel</div>
            <div className="mt-2 flex items-center gap-3">
              <div
                className="h-12 w-12 shrink-0 rounded-xl border border-white/20 shadow-inner"
                style={{ backgroundColor: `rgb(${calc.outR}, ${calc.outG}, 128)` }}
                title={`rgb(${calc.outR}, ${calc.outG}, 128)`}
              />
              <div className="font-mono text-xs text-slate-200 space-y-0.5">
                <div>R (X shift): <span className="text-rose-300 font-semibold">{calc.outR}</span> / 255</div>
                <div>G (Y shift): <span className="text-emerald-300 font-semibold">{calc.outG}</span> / 255</div>
                <div>B (unused): <span className="text-slate-400">128</span></div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-slate-900/90 p-3 font-mono text-xs space-y-1">
            <div className="flex justify-between text-slate-400">
              <span>Bezel t = 1 + sd/bezel:</span>
              <span className="text-slate-200">{calc.t.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Falloff (t²):</span>
              <span className="text-indigo-300">{calc.falloff.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Pixel Shift P'(x):</span>
              <span className={linearBugDemo ? "text-rose-300 font-semibold" : "text-cyan-300 font-semibold"}>
                {calc.pixelShift >= 0 ? `+${calc.pixelShift.toFixed(1)}` : calc.pixelShift.toFixed(1)} px
              </span>
            </div>
            {linearBugDemo && (
              <p className="pt-1 font-sans text-[11px] leading-snug text-rose-300">
                Bug active: without <code>sRGB</code>, neutral 128 becomes ~0.216 in linear space, shifting even the flat center by {calc.pixelShift.toFixed(1)}px!
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Probe Position (Center → Rim)</span>
                <span className="font-mono text-cyan-300">{probeOffset}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={probeOffset}
                onChange={(e) => setProbeOffset(Number(e.target.value))}
                className="mt-1 w-full accent-cyan-400"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block text-[11px] text-slate-400">
                Bezel: <span className="font-mono text-slate-200">{bezelWidth}px</span>
                <input
                  type="range"
                  min={8}
                  max={45}
                  value={bezelWidth}
                  onChange={(e) => setBezelWidth(Number(e.target.value))}
                  className="mt-1 w-full accent-indigo-400"
                />
              </label>
              <label className="block text-[11px] text-slate-400">
                Scale: <span className="font-mono text-slate-200">{scale}</span>
                <input
                  type="range"
                  min={5}
                  max={60}
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="mt-1 w-full accent-cyan-400"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
