import { useState } from "react";

const SAMPLE_RADII = [2, 6, 8, 14, 20, 28];

export function BlurCostChart() {
  const [activeRadius, setActiveRadius] = useState<number>(14);
  const [layerCount, setLayerCount] = useState<number>(3);

  const width = 460;
  const height = 210;
  const pad = { top: 20, right: 24, bottom: 34, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxR = 30;
  const maxCost = maxR * maxR; // 900 relative sample units

  const toX = (r: number) => pad.left + (r / maxR) * plotW;
  const toY = (cost: number) => pad.top + plotH - (cost / maxCost) * plotH;

  // Build smooth quadratic path for Cost ~ r^2
  const curvePoints = Array.from({ length: 31 }, (_, r) => `${r === 0 ? "M" : "L"}${toX(r).toFixed(1)},${toY(r * r).toFixed(1)}`).join(" ");
  const areaPath = `${curvePoints} L${toX(maxR).toFixed(1)},${toY(0).toFixed(1)} L${toX(0).toFixed(1)},${toY(0).toFixed(1)} Z`;

  const relativeTo2px = (activeRadius * activeRadius) / 4;
  const withinRadiusBudget = activeRadius < 20;
  const withinLayerBudget = layerCount <= 5;

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-medium text-cyan-300">
            Mobile GPU Rule · O(r²) Cost
          </span>
          <h3 className="mt-1.5 text-base font-semibold text-white">
            Gaussian Blur Radius vs. GPU Work
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Blur cost scales with the square of the radius. Keep mobile radii under 20px and simultaneous layers around 3–5.
          </p>
        </div>

        <div className="flex gap-2 text-right">
          <div className={`rounded-xl border px-3 py-1.5 text-xs ${withinRadiusBudget ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-amber-500/40 bg-amber-500/10 text-amber-300"}`}>
            <div className="text-[10px] uppercase tracking-wider opacity-80">Radius Budget</div>
            <div className="font-mono font-semibold">{activeRadius}px {withinRadiusBudget ? "✓ <20px" : "⚠ Heavy"}</div>
          </div>
          <div className={`rounded-xl border px-3 py-1.5 text-xs ${withinLayerBudget ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300" : "border-rose-500/40 bg-rose-500/10 text-rose-300"}`}>
            <div className="text-[10px] uppercase tracking-wider opacity-80">Layers</div>
            <div className="font-mono font-semibold">{layerCount} {withinLayerBudget ? "✓ Safe (3–5)" : "⚠ Over 5"}</div>
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[540px] select-none" role="img" aria-label="Chart of Gaussian blur cost rising quadratically with radius">
          <defs>
            <linearGradient id="blurCostFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Safe zone shading (0..20px) */}
          <rect
            x={pad.left}
            y={pad.top}
            width={toX(20) - pad.left}
            height={plotH}
            fill="#10b981"
            fillOpacity="0.06"
          />

          {/* Horizontal grid lines */}
          {[0, 225, 450, 675, 900].map((v) => (
            <g key={v}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={toY(v)}
                y2={toY(v)}
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="3 3"
              />
              <text x={pad.left - 8} y={toY(v) + 3} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
                {v === 0 ? "0" : `${Math.round(v / 4)}x`}
              </text>
            </g>
          ))}

          {/* 20px threshold line */}
          <line
            x1={toX(20)}
            x2={toX(20)}
            y1={pad.top}
            y2={pad.top + plotH}
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text x={toX(20) + 5} y={pad.top + 12} className="fill-amber-300 text-[10px] font-medium">
            20px mobile limit
          </text>

          {/* Area and curve */}
          <path d={areaPath} fill="url(#blurCostFill)" />
          <path d={curvePoints} fill="none" stroke="#38bdf8" strokeWidth="2.5" />

          {/* Sample reference points */}
          {SAMPLE_RADII.map((r) => {
            const isSelected = r === activeRadius;
            return (
              <g key={r} className="cursor-pointer" onClick={() => setActiveRadius(r)}>
                <circle
                  cx={toX(r)}
                  cy={toY(r * r)}
                  r={isSelected ? 6 : 4}
                  fill={r >= 20 ? "#f59e0b" : "#38bdf8"}
                  stroke="#0f172a"
                  strokeWidth="2"
                />
                <text x={toX(r)} y={pad.top + plotH + 16} textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
                  {r}px
                </text>
              </g>
            );
          })}

          {/* Active point marker */}
          <line
            x1={toX(activeRadius)}
            x2={toX(activeRadius)}
            y1={toY(activeRadius * activeRadius)}
            y2={pad.top + plotH}
            stroke="#e2e8f0"
            strokeOpacity="0.4"
            strokeDasharray="2 2"
          />
          <circle
            cx={toX(activeRadius)}
            cy={toY(activeRadius * activeRadius)}
            r="6.5"
            fill={withinRadiusBudget ? "#22d3ee" : "#fbbf24"}
            stroke="#ffffff"
            strokeWidth="2"
          />

          <text x={pad.left + plotW / 2} y={height - 4} textAnchor="middle" className="fill-slate-400 text-[10px]">
            Blur Radius (px) — Click a dot or drag slider below
          </text>
        </svg>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block rounded-xl border border-white/10 bg-slate-950/60 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">Test Blur Radius</span>
            <span className="font-mono text-cyan-300">{activeRadius}px ({relativeTo2px.toFixed(1)}× cost of 2px)</span>
          </div>
          <input
            type="range"
            min={2}
            max={30}
            value={activeRadius}
            onChange={(e) => setActiveRadius(Number(e.target.value))}
            className="mt-2 w-full accent-cyan-400"
          />
        </label>

        <label className="block rounded-xl border border-white/10 bg-slate-950/60 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">Simultaneous Blur Layers</span>
            <span className="font-mono text-indigo-300">{layerCount} layer{layerCount > 1 ? "s" : ""}</span>
          </div>
          <input
            type="range"
            min={1}
            max={7}
            value={layerCount}
            onChange={(e) => setLayerCount(Number(e.target.value))}
            className="mt-2 w-full accent-indigo-400"
          />
        </label>
      </div>
    </div>
  );
}
