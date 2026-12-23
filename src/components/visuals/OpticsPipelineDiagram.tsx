import { useState } from "react";

type PipelineMode = "css" | "svg" | "shader";

const MODE_COPY: Record<
  PipelineMode,
  {
    badge: string;
    title: string;
    how: string;
    refraction: string;
    browsers: string;
    watchout: string;
  }
> = {
  css: {
    badge: "Tier 1 · Universal Baseline",
    title: "CSS Progressive Blur & Glassmorphism",
    how: "Stacks 3+ layers with increasing blur radii (2px → 6px → 14px) and staggered mask-image linear gradients.",
    refraction: "None — blurs and saturates background pixels uniformly without bending coordinates.",
    browsers: "Universal (Chrome 76+, Edge 79+, Firefox 103+, Safari 9+).",
    watchout: "Single blur() stops at a hard seam; never exceed ~20px blur on mobile GPUs.",
  },
  svg: {
    badge: "Tier 1+ · Chromium Refraction",
    title: "Liquid Glass via SVG <feDisplacementMap>",
    how: "Reads an SDF R/G canvas map (<feImage>) and offsets SourceGraphic pixels around the rim while keeping center flat (128).",
    refraction: "2D pixel displacement along Red (X) & Green (Y) channels + top-lit inset specular rims.",
    browsers: "Chromium only for backdrop-filter: url(#id). Safari (WebKit Bug 245510) & Firefox fall back to frosted blur.",
    watchout: "Never use plain @supports (backdrop-filter: url(#id)) — Safari/Firefox evaluate it true yet paint nothing!",
  },
  shader: {
    badge: "Tier 2 / 3 · Optical Physics",
    title: "WebGL 2 & WebGPU/TSL Fragment Refraction",
    how: "Computes surface normals from sdRoundedBox() and bends rays with refract(viewDir, normal, 1/IOR) + RGB dispersion loop.",
    refraction: "True Snell's-law IOR refraction (1.333 water, 1.18–1.24 glass) and chromatic aberration.",
    browsers: "Identical optics across Chrome, Safari, and Firefox (WebGPURenderer auto-falls back to WebGL 2).",
    watchout: "Compositor isolation blocks live DOM sampling — pass images, video, offscreen canvas, or 3D FBO pass() textures.",
  },
};

export function OpticsPipelineDiagram() {
  const [mode, setMode] = useState<PipelineMode>("svg");
  const info = MODE_COPY[mode];

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-medium text-sky-300">
            Visual Ray &amp; Compositor Diagram
          </span>
          <h3 className="mt-1.5 text-base font-semibold text-white">
            How Light &amp; Pixels Flow Through Each Pipeline
          </h3>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-slate-950 p-1 text-xs">
          {(["css", "svg", "shader"] as PipelineMode[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`rounded-lg px-3 py-1.5 font-medium transition ${
                mode === key ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/30" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {key === "css" ? "CSS Frost" : key === "svg" ? "Liquid Glass (SVG)" : "Shader (WebGL/GPU)"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* SVG Optical Ray Diagram */}
        <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3 lg:col-span-7">
          <svg viewBox="0 0 520 200" className="w-full" role="img" aria-label="Optical comparison diagram for CSS, SVG displacement, and Shader refraction">
            {/* Background striped cards being sampled */}
            <g opacity="0.55">
              <rect x="24" y="138" width="96" height="40" rx="8" fill="#1e293b" stroke="#475569" />
              <rect x="134" y="138" width="96" height="40" rx="8" fill="#312e81" stroke="#6366f1" />
              <rect x="244" y="138" width="96" height="40" rx="8" fill="#164e63" stroke="#06b6d4" />
              <rect x="354" y="138" width="136" height="40" rx="8" fill="#1e293b" stroke="#475569" />
              <text x="182" y="162" textAnchor="middle" className="fill-indigo-200 text-[11px] font-semibold">LIVE DOM / TEXTURE</text>
              <text x="292" y="162" textAnchor="middle" className="fill-cyan-200 text-[11px] font-semibold">PIXELS BELOW</text>
            </g>

            {/* Glass panel cross-section */}
            {mode === "css" && (
              <g>
                <rect x="70" y="54" width="380" height="42" rx="10" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
                <text x="260" y="79" textAnchor="middle" className="fill-slate-100 text-xs font-medium">Uniform backdrop-filter: blur() + mask-image</text>
                {[110, 185, 260, 335, 410].map((x) => (
                  <g key={x}>
                    <line x1={x} y1="136" x2={x} y2="96" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
                    <line x1={x} y1="54" x2={x} y2="20" stroke="#38bdf8" strokeWidth="2" />
                    <circle cx={x} cy="20" r="2.5" fill="#38bdf8" />
                  </g>
                ))}
                <text x="260" y="14" textAnchor="middle" className="fill-cyan-300 text-[10px]">Straight rays (no bending — frosted blur only)</text>
              </g>
            )}

            {mode === "svg" && (
              <g>
                <rect x="70" y="50" width="380" height="46" rx="23" fill="rgba(255,255,255,0.09)" stroke="#67e8f9" strokeWidth="1.75" />
                <line x1="92" y1="52" x2="428" y2="52" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="2" />
                <text x="260" y="77" textAnchor="middle" className="fill-slate-100 text-xs font-medium">Center (R=128,G=128 crisp) · Rim Bezel (t² shift)</text>
                {/* Straight center rays */}
                {[210, 260, 310].map((x) => (
                  <line key={x} x1={x} y1="136" x2={x} y2="20" stroke="#e2e8f0" strokeWidth="1.5" />
                ))}
                {/* Bent rim rays */}
                <path d="M90,136 Q95,95 122,50 L132,20" fill="none" stroke="#f472b6" strokeWidth="2.2" />
                <path d="M430,136 Q425,95 398,50 L388,20" fill="none" stroke="#34d399" strokeWidth="2.2" />
                <text x="260" y="14" textAnchor="middle" className="fill-indigo-300 text-[10px]">Center stays readable while R/G displacement curves rim pixels</text>
              </g>
            )}

            {mode === "shader" && (
              <g>
                <path d="M70,74 Q260,34 450,74 Q260,112 70,74 Z" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="1.75" />
                <text x="260" y="78" textAnchor="middle" className="fill-cyan-100 text-xs font-medium">3D / SDF Surface Normal + refract(IOR)</text>
                {/* Dispersed R / G / B rays on left */}
                <path d="M135,136 L145,84 L125,22" fill="none" stroke="#fb7185" strokeWidth="2" />
                <path d="M140,136 L148,84 L142,22" fill="none" stroke="#34d399" strokeWidth="2" />
                <path d="M145,136 L151,84 L158,22" fill="none" stroke="#60a5fa" strokeWidth="2" />
                {/* Dispersed R / G / B rays on right */}
                <path d="M385,136 L375,84 L395,22" fill="none" stroke="#fb7185" strokeWidth="2" />
                <path d="M380,136 L372,84 L378,22" fill="none" stroke="#34d399" strokeWidth="2" />
                <path d="M375,136 L369,84 L362,22" fill="none" stroke="#60a5fa" strokeWidth="2" />
                <text x="260" y="14" textAnchor="middle" className="fill-cyan-300 text-[10px]">Split IOR (e.g. 1.18 / 1.21 / 1.24) creates prism RGB dispersion</text>
              </g>
            )}
          </svg>
        </div>

        {/* Technical Breakdown Card */}
        <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-950/75 p-4 lg:col-span-5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">{info.badge}</span>
            <h4 className="mt-1 text-sm font-semibold text-white">{info.title}</h4>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div>
                <dt className="font-medium text-slate-300">Mechanism</dt>
                <dd className="text-slate-400">{info.how}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-300">Optical Result</dt>
                <dd className="text-slate-400">{info.refraction}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-300">Browser Coverage</dt>
                <dd className="text-slate-400">{info.browsers}</dd>
              </div>
            </dl>
          </div>
          <div className="mt-3 rounded-lg border border-amber-400/25 bg-amber-500/10 p-2.5 text-[11px] text-amber-200">
            <strong>Key Rule:</strong> {info.watchout}
          </div>
        </div>
      </div>
    </div>
  );
}
