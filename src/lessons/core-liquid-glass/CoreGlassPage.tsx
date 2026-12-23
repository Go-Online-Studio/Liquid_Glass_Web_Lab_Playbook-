import { useState } from "react";
import { CoreWebGLPage } from "../core-webgl2-lens/CoreWebGLPage";
import { CoreWebGPUPage } from "../core-webgpu-tsl/CoreWebGPUPage";
import { CoreGlassDemo } from "./CoreGlassDemo";
import coreSdfRaw from "./coreSdfMap.ts?raw";
import coreDemoRaw from "./CoreGlassDemo.tsx?raw";

function CodeBlock({ filename, code }: { filename: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#070b14]">
      <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-4 py-2">
        <code className="font-mono text-xs text-cyan-300">{filename}</code>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-300 hover:bg-white/10"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="max-h-[560px] overflow-auto p-4 font-mono text-[11.5px] leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/**
 * Pure Code + Result Core Lab (zero reading paragraphs).
 * Switches cleanly between L2 (SVG Liquid Glass), L3 (WebGL 2 GLSL), and L4 (WebGPU / TSL).
 * Imports source files via Vite `?raw` so live edits in VS Code update both demos and code panels instantly.
 */
export function CoreGlassPage() {
  const [tab, setTab] = useState<"l2" | "l3" | "l4">("l4");

  return (
    <div className="space-y-4">
      <div className="inline-flex flex-wrap rounded-xl border border-white/10 bg-slate-900/80 p-1 text-xs">
        <button
          type="button"
          onClick={() => setTab("l2")}
          className={`rounded-lg px-3 py-1.5 font-mono font-medium transition ${
            tab === "l2"
              ? "border border-cyan-400/35 bg-cyan-500/20 text-cyan-100"
              : "border border-transparent text-slate-400 hover:text-white"
          }`}
        >
          L2 · SVG Liquid Glass
        </button>
        <button
          type="button"
          onClick={() => setTab("l3")}
          className={`rounded-lg px-3 py-1.5 font-mono font-medium transition ${
            tab === "l3"
              ? "border border-indigo-400/35 bg-indigo-500/25 text-indigo-100"
              : "border border-transparent text-slate-400 hover:text-white"
          }`}
        >
          L3 · WebGL 2 Shader
        </button>
        <button
          type="button"
          onClick={() => setTab("l4")}
          className={`rounded-lg px-3 py-1.5 font-mono font-medium transition ${
            tab === "l4"
              ? "border border-emerald-400/35 bg-emerald-500/20 text-emerald-100"
              : "border border-transparent text-slate-400 hover:text-white"
          }`}
        >
          L4 · WebGPU / TSL
        </button>
      </div>

      {tab === "l2" && (
        <div className="space-y-5">
          <CoreGlassDemo />
          <div className="grid gap-4 lg:grid-cols-2">
            <CodeBlock filename="src/lessons/core-liquid-glass/coreSdfMap.ts" code={coreSdfRaw} />
            <CodeBlock filename="src/lessons/core-liquid-glass/CoreGlassDemo.tsx" code={coreDemoRaw} />
          </div>
        </div>
      )}

      {tab === "l3" && <CoreWebGLPage />}
      {tab === "l4" && <CoreWebGPUPage />}
    </div>
  );
}
