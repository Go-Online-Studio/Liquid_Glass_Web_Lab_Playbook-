import { useState } from "react";
import { CoreWebGPUDemo } from "./CoreWebGPUDemo";
import coreTslRaw from "./coreTslLens.ts?raw";
import coreDemoRaw from "./CoreWebGPUDemo.tsx?raw";

function RawBlock({ filename, code }: { filename: string; code: string }) {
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
        <code className="font-mono text-xs text-emerald-300">{filename}</code>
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

/** Pure Code + Live Result view for Lesson 4 (zero reading text). */
export function CoreWebGPUPage() {
  return (
    <div className="space-y-5">
      <CoreWebGPUDemo />
      <div className="grid gap-4 lg:grid-cols-2">
        <RawBlock filename="src/lessons/core-webgpu-tsl/coreTslLens.ts" code={coreTslRaw} />
        <RawBlock filename="src/lessons/core-webgpu-tsl/CoreWebGPUDemo.tsx" code={coreDemoRaw} />
      </div>
    </div>
  );
}
