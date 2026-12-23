import { useState } from "react";
import { CoreWebGLDemo } from "./CoreWebGLDemo";
import coreShaderRaw from "./coreShader.ts?raw";
import coreDemoRaw from "./CoreWebGLDemo.tsx?raw";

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
        <code className="font-mono text-xs text-indigo-300">{filename}</code>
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

/** Pure Code + Live Result view for Lesson 3 (zero reading text). */
export function CoreWebGLPage() {
  return (
    <div className="space-y-5">
      <CoreWebGLDemo />
      <div className="grid gap-4 lg:grid-cols-2">
        <RawBlock filename="src/lessons/core-webgl2-lens/coreShader.ts" code={coreShaderRaw} />
        <RawBlock filename="src/lessons/core-webgl2-lens/CoreWebGLDemo.tsx" code={coreDemoRaw} />
      </div>
    </div>
  );
}
