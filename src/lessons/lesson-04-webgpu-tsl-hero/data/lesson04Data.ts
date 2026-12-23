import type { LessonDefinition } from "../../../types/lesson";

export const lesson04Data: LessonDefinition = {
  id: "lesson-04",
  number: 4,
  shortTitle: "WebGPU & TSL",
  title: "Lesson 4 · WebGPU, Three.js Shading Language (TSL) & Production QA",
  subtitle:
    "Live Three.js 0.188 + React Three Fiber + WebGPURenderer + TSL node graph with automatic WebGL 2 fallback, forced-fallback testing, and the pre-deploy hero QA checklist.",
  weekLabel: "Week 4",
  hoursLabel: "4.5 hrs",
  status: "active",
  tier: "Tier 3 · WebGPU + TSL",
  folderPath: "src/lessons/lesson-04-webgpu-tsl-hero/",
  codeReady: true,
  tags: ["WebGPU", "TSL", "Three.js", "R3F v9", "WCAG 2.2 AA"],
  learningGoals: [
    "Understand how TSL compiles a single TypeScript node graph into both WGSL (WebGPU) and GLSL (WebGL 2 fallback).",
    "Use WebGPURenderer + RenderPipeline (renamed from PostProcessing in r183) with pass(scene, camera).getTextureNode('output').",
    "Know when to stop at Tier 1 CSS or Tier 2 WebGL 2 instead of shipping Three.js/R3F bundle weight.",
    "Run the 3-item pre-deploy QA check across Chromium, Safari, and Firefox 159+ including WCAG 2.2 AA 4.5:1 contrast over scrolling text.",
  ],
  levels: [
    {
      level: 1,
      badge: "Level 1 · Explain Like I'm 5",
      title: "One Picture-Card Recipe for New & Old Ovens",
      summary:
        "Imagine baking cookies with two ovens in the kitchen: an older reliable oven everyone already owns (WebGL) and a shiny new super-fast oven (WebGPU). Instead of rewriting every recipe twice, developers use picture-card building blocks (TSL) that automatically work in whichever oven is on the counter!",
      bullets: [
        "WebGL 2 = The dependable older oven that works on almost every device.",
        "WebGPU = The faster modern oven that can also run extra factory chores (like fluid simulations).",
        "TSL (Three.js Shading Language) = One friendly recipe book that cooks properly in both ovens.",
      ],
    },
    {
      level: 2,
      badge: "Level 2 · How It Actually Works",
      title: "WebGPURenderer Fallback, pass(), dpr & When to Stop Early",
      summary:
        "Like a cross-generation game engine targeting both current consoles and older hardware, Three.js's WebGPURenderer initializes with await renderer.init() and auto-falls back to WebGL 2 when WebGPU is missing (MDN still lists WebGPU as Limited availability). TSL compiles node graphs to both WGSL and GLSL.",
      bullets: [
        "pass(scene, camera).getTextureNode('output') captures the live 3D frame so RenderPipeline post-processing can warp its UVs cleanly.",
        "Always cap pixel ratio at dpr={[1, 2]} and test WCAG 2.2 AA (4.5:1 body / 3:1 large text) contrast over the brightest scrolling content underneath glass.",
        "Stop at Tier 1 CSS for SEO/marketing heroes and Tier 2 WebGL 2 for lightweight media lenses—use Three.js/R3F only when 3D optics, caustics, or compute physics earn the bundle cost.",
      ],
    },
    {
      level: 3,
      badge: "Level 3 · Beginner-Friendly Real Code",
      title: "Minimal TSL Liquid Edge Wobble Node (three/tsl)",
      summary:
        "Under 20 lines of pure TypeScript that offsets UV coordinates near a mouse uniform to create a clean liquid edge lens. Open Core Code Lab → L4 · WebGPU / TSL to tweak 4 live versions side by side!",
      codeTitle: "liquidEdgeLens.ts (three/tsl)",
      codeSnippet: `const liquidEdgeLens = Fn(([tex, uMouse]: [TextureNode, UniformNode<THREE.Vector2>]) => {
  const _uv = uv();                                    // Current pixel UV (0..1)
  const diff = _uv.sub(uMouse);                        // Vector from mouse to pixel
  const dist = diff.length();                          // Distance from cursor
  const mask = float(1.0).sub(smoothstep(0.08, 0.22, dist)); // 1 inside, 0 outside
  const offset = diff.mul(mask.mul(0.08));             // Edge wobble strength (TRY: 0.14)
  const r = tex.sample(_uv.sub(offset.mul(1.15))).r;   // Shift Red slightly further
  const g = tex.sample(_uv.sub(offset)).g;             // Base Green sample
  const b = tex.sample(_uv.sub(offset.mul(0.85))).b;   // Shift Blue slightly less
  return vec4(r, g, b, 1.0);                           // Return final RGBA pixel
});`,
    },
  ],
  exercises: [
    {
      id: "l4-ex1",
      lessonId: "lesson-04",
      kind: "challenge",
      title: "Mini-Challenge · Tweak TSL Lens Strength or Radius",
      difficulty: "Starter",
      targetFile: "src/lessons/core-webgpu-tsl/coreTslLens.ts",
      prompt:
        "Change one number in the TSL snippet: raise offset strength from 0.08 to 0.18 OR widen smoothstep(0.08, 0.22, dist) to smoothstep(0.12, 0.36, dist) and compare V1 vs V2/V3 in Core Code Lab → L4!",
      hint: "In WebGPUHeroStage above, drag Lens Strength or Lens Radius—then mirror the change in coreTslLens.ts.",
      starterSnippet: `const mask = float(1.0).sub(smoothstep(0.08, 0.22, dist));
const offset = diff.mul(mask.mul(0.08));`,
      solutionSnippet: `// Wider radius + stronger liquid edge pull:
const mask = float(1.0).sub(smoothstep(0.12, 0.36, dist));
const offset = diff.mul(mask.mul(0.16));`,
    },
    {
      id: "l4-ex2",
      lessonId: "lesson-04",
      kind: "quiz",
      title: "Check 2 · Picking the Right Tier Without Over-Engineering",
      difficulty: "Starter",
      prompt: "Match the project requirement to the leanest effective tier from the Roadmap.",
      hint: "Keep text-heavy SEO marketing pages lightweight and accessible.",
      question: "Which tier should you pick for a text-heavy marketing hero with strict Lighthouse & INP budgets?",
      options: [
        {
          id: "a",
          label: "Tier 1 · Pure CSS masks, scroll timelines & optional Chromium-gated SVG accent.",
          isCorrect: true,
          explanation:
            "Correct! Zero Three.js bundle weight, instant SSR HTML text, and universal browser compatibility.",
        },
        {
          id: "b",
          label: "Tier 3 · Full Three.js + R3F + 3D bloom post-processing.",
          isCorrect: false,
          explanation: "Pulling in a 3D engine for a text-heavy marketing strip hurts bundle size and INP unnecessarily.",
        },
      ],
    },
    {
      id: "l4-ex3",
      lessonId: "lesson-04",
      kind: "quiz",
      title: "Check 3 · Three.js r183+ Post-Processing API",
      difficulty: "Intermediate",
      prompt: "Remember our installed three@0.188.0 type check when migrating older tutorials or AI snippets.",
      hint: "Look at WebGPUHeroStage.tsx line where the post pipeline is constructed.",
      question: "Which class replaced the deprecated PostProcessing wrapper in Three.js r183+ (used with three/webgpu + three/tsl)?",
      options: [
        {
          id: "a",
          label: "RenderPipeline (with await renderer.init() + pipeline.render(), not renderAsync()).",
          isCorrect: true,
          explanation:
            "Exact! Three.js r183 deprecated PostProcessing in favor of RenderPipeline, and deprecated renderAsync() in favor of await renderer.init() + render().",
        },
        {
          id: "b",
          label: "@react-three/postprocessing EffectComposer",
          isCorrect: false,
          explanation: "EffectComposer wraps legacy WebGL passes rather than native WebGPU/TSL node pipelines.",
        },
      ],
    },
    {
      id: "l4-ex4",
      lessonId: "lesson-04",
      kind: "audit",
      title: "Audit 4 · 3-Item Pre-Deploy Hero QA Check (+ Extended)",
      difficulty: "Deep Dive",
      prompt: "Run through the 3 core pre-deploy checks for your hero section (plus full cross-engine & mobile checks from the PDF roadmap).",
      hint: "Click 'Test WebGL 2 Fallback (forceWebGL)' on the live stage above to verify graceful fallback.",
      checklistSteps: [
        "1. Cross-browser fallback: Verify WebGPU backend works AND WebGL 2 fallback (forceWebGL) renders cleanly with zero blank frames.",
        "2. WCAG 2.2 AA contrast: Confirm >=4.5:1 body text / >=3:1 large text over the busiest, brightest card sliding under glass.",
        "3. Reduced motion & DPR cap: Respect OS Reduce Motion / Transparency toggles and cap Canvas dpr={[1, 2]}.",
        "Bonus: Confirm RenderPipeline.dispose() and CanvasTexture.dispose() run cleanly on unmount.",
        "Bonus: Profile on mobile/throttled DevTools — zero React setState inside useFrame.",
      ],
    },
  ],
  resources: [
    { label: "Maxime Heckel · Field Guide to TSL and WebGPU", url: "https://blog.maximeheckel.com/posts/field-guide-to-tsl-and-webgpu/", tag: "TSL" },
    { label: "Fragments · Post-Processing in R3F with TSL", url: "https://www.fragments.supply/writing/43-react-three-fiber-post-processing-tsl", tag: "R3F" },
    { label: "Yuri Artiukh · Folding Meshes with TSL Shaders", url: "https://www.youtube.com/watch?v=JBkkqDKoccU", tag: "Video" },
    { label: "MDN · WebGPU API", url: "https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API", tag: "Spec" },
  ],
};
