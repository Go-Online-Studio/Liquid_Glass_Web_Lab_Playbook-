import type { LessonDefinition } from "../../../types/lesson";

export const lesson03Data: LessonDefinition = {
  id: "lesson-03",
  number: 3,
  shortTitle: "WebGL 2 Shaders",
  title: "Lesson 3 · Fragment Shaders, IOR & Vanilla WebGL 2 Liquid Lens",
  subtitle:
    "Live zero-dependency WebGL 2 (#version 300 es) refraction stage with IOR presets, RGB chromatic dispersion, normal-map debug view, and cross-browser parity across Chrome, Safari, and Firefox.",
  weekLabel: "Week 3",
  hoursLabel: "5.0 hrs",
  status: "active",
  tier: "Tier 2 · WebGL 2",
  folderPath: "src/lessons/lesson-03-webgl2-liquid-lens/",
  codeReady: true,
  tags: ["GLSL", "WebGL 2", "IOR", "Chromatic Dispersion", "SDF"],
  learningGoals: [
    "Build intuition for fragment shaders running once per pixel in parallel using vUv coordinates (0.0 to 1.0) and uniforms (uMouse, uTexture).",
    "Understand why browser compositor isolation prevents shaders from reading live HTML directly—requiring image, video, or offscreen canvas textures.",
    "Use GLSL's refract(view, normal, 1.0 / IOR) with distinct R, G, and B Index of Refraction values for chromatic dispersion.",
    "Achieve identical Liquid Glass distortion across Chromium, Safari, and Firefox with zero 3D engine overhead.",
  ],
  levels: [
    {
      level: 1,
      badge: "Level 1 · Explain Like I'm 5",
      title: "A Million Tiny Painters & A Rainbow Prism",
      summary:
        "Imagine a giant poster made of a million tiny blank squares, and a million tiny robot painters—one per square—all reading the exact same instruction card at the exact same instant.",
      bullets: [
        "UV Coordinates: Each painter's street address (like '2 from the left, 5 up') so they know which piece of the picture belongs there.",
        "Refraction (IOR): Holding a clear marble or water glass over a picture tells edge painters to peek slightly sideways instead of straight behind them.",
        "Chromatic Aberration: Red, Green, and Blue bend slightly differently through curved glass, painting a subtle rainbow rim.",
      ],
    },
    {
      level: 2,
      badge: "Level 2 · How It Actually Works",
      title: "vUv, smoothstep(), refract() & Compositor Isolation",
      summary:
        "WebGL 2 runs GLSL math directly on the GPU at 60+ fps. Unlike SVG backdrop-filter: url() (where Safari and Firefox fall back to frost), WebGL 2 compiles the exact same #version 300 es shader everywhere.",
      bullets: [
        "sdRoundedBox & smoothstep() turn signed distance into a silky feather-soft lens mask without harsh pixelated edges.",
        "refract(viewDir, normal, 1.0 / IOR) replaces 2D displacement maps with true optical bending (1.333 water, 2.42 diamond).",
        "Compositor isolation blocks shaders from reading live DOM pixels—pass an image, <video>, or offscreen 2D <canvas> texture via uTexture.",
      ],
    },
    {
      level: 3,
      badge: "Level 3 · Beginner-Friendly Real Code",
      title: "Minimal WebGL 2 (#version 300 es) Fragment Shader",
      summary:
        "Runs once per pixel in parallel to bend a texture inside a smooth circular lens near the mouse with RGB dispersion. Open Core Code Lab → L3 WebGL 2 for the live editable version.",
      codeTitle: "liquidLens.frag.glsl (#version 300 es)",
      codeSnippet: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTexture;
uniform vec2 uMouse;

void main() {
  vec2 delta = vUv - uMouse;
  float dist = length(delta);
  float mask = 1.0 - smoothstep(0.08, 0.22, dist);
  vec3 normal = normalize(vec3(delta * mask, 1.0));
  vec3 view = vec3(0.0, 0.0, -1.0);
  float r = texture(uTexture, vUv + refract(view, normal, 1.0 / 1.18).xy * 0.08).r;
  float g = texture(uTexture, vUv + refract(view, normal, 1.0 / 1.24).xy * 0.08).g;
  float b = texture(uTexture, vUv + refract(view, normal, 1.0 / 1.30).xy * 0.08).b;
  fragColor = vec4(r, g, b, 1.0);
}`,
    },
  ],
  exercises: [
    {
      id: "l3-ex1",
      lessonId: "lesson-03",
      kind: "challenge",
      title: "Mini-Challenge · Exaggerate the Rainbow Edge Split",
      difficulty: "Starter",
      targetFile: "src/lessons/core-webgl2-lens/coreShader.ts",
      prompt:
        "Look at smoothstep(0.08, 0.22, dist) and the three refract() IORs (1.18, 1.24, 1.30). Try widening the dispersion slider in the live stage above—or edit coreShader.ts in Core Code Lab—to create a dramatic prism!",
      hint: "Widen the gap between the Red, Green, and Blue IOR values (e.g., 1.08, 1.24, 1.48) and increase the UV multiplier from 0.08 toward 0.14.",
      starterSnippet: `float r = texture(uTexture, vUv + refract(view, normal, 1.0 / 1.18).xy * 0.08).r;
float g = texture(uTexture, vUv + refract(view, normal, 1.0 / 1.24).xy * 0.08).g;
float b = texture(uTexture, vUv + refract(view, normal, 1.0 / 1.30).xy * 0.08).b;`,
      solutionSnippet: `// Dramatic prism: widen the gap between R, G, and B IORs
float r = texture(uTexture, vUv + refract(view, normal, 1.0 / 1.08).xy * 0.12).r;
float g = texture(uTexture, vUv + refract(view, normal, 1.0 / 1.24).xy * 0.12).g;
float b = texture(uTexture, vUv + refract(view, normal, 1.0 / 1.48).xy * 0.12).b;`,
    },
    {
      id: "l3-ex2",
      lessonId: "lesson-03",
      kind: "quiz",
      title: "Check 2 · Why Shaders Require a Texture Instead of Live DOM",
      difficulty: "Starter",
      prompt: "Explain the structural reason WebGL 2 cannot directly refract arbitrary HTML elements sitting behind a <canvas>.",
      hint: "Remember how browser security separates GPU shader memory from live DOM paint layers.",
      question: "What blocks WebGL 2 fragment shaders from reading arbitrary live DOM pixels?",
      options: [
        {
          id: "a",
          label: "Browser compositor isolation — pixels must enter the GPU as an image, <video>, offscreen 2D canvas, or FBO texture.",
          isCorrect: true,
          explanation:
            "Correct! Compositor isolation protects cross-origin & paint timing boundaries, so shaders sample uploaded textures instead.",
        },
        {
          id: "b",
          label: "GLSL lacks support for vec4 color values.",
          isCorrect: false,
          explanation: "GLSL natively operates on vec4 RGBA values.",
        },
      ],
    },
    {
      id: "l3-ex3",
      lessonId: "lesson-03",
      kind: "quiz",
      title: "Check 3 · What Widening the IOR Gap (1.18 / 1.24 / 1.30) Does",
      difficulty: "Intermediate",
      prompt: "Switch the live stage to Beginner Circle or drag RGB Dispersion Split from 0.02 to 0.22.",
      hint: "Watch how far the Red and Blue channels separate from the Green channel along curved text edges.",
      question: "What happens visually when the gap between the R, G, and B IOR values gets wider?",
      options: [
        {
          id: "a",
          label: "Red, Green, and Blue sample farther apart on the curved rim, creating a stronger prism rainbow fringe.",
          isCorrect: true,
          explanation:
            "Spot on! Blue (higher IOR) bends more sharply than Red (lower IOR), so widening the gap pulls their color edges farther apart.",
        },
        {
          id: "b",
          label: "The glass lens shrinks in diameter automatically.",
          isCorrect: false,
          explanation: "Lens diameter is controlled by smoothstep(inner, outer, dist), not the IOR gap.",
        },
      ],
    },
    {
      id: "l3-ex4",
      lessonId: "lesson-03",
      kind: "audit",
      title: "Audit 4 · Lesson 3 WebGL 2 Production Guardrails",
      difficulty: "Deep Dive",
      prompt: "Check off these 4 GPU hygiene rules before graduating to WebGPU & TSL (Lesson 4).",
      hint: "Inspect WebGLLiquidStage.tsx to verify each line.",
      checklistSteps: [
        "Device pixel ratio is capped at Math.min(window.devicePixelRatio || 1, 2).",
        "Uniforms update inside requestAnimationFrame using refs (zero React setState churn).",
        "Cleanup function cancels rAF, disconnects ResizeObserver, and deletes buffer, texture & program.",
        "Graceful fallback renders cleanly if canvas.getContext('webgl2') returns null.",
      ],
    },
  ],
  resources: [
    { label: "kishimisu · Introduction to Shader Art Coding", url: "https://www.youtube.com/watch?v=f4s1h2YETNY", tag: "Video" },
    { label: "Maxime Heckel · Refraction, Dispersion & Shaders", url: "https://blog.maximeheckel.com/posts/refraction-dispersion-and-other-shader-light-effects/", tag: "Deep Dive" },
    { label: "The Book of Shaders", url: "https://thebookofshaders.com/", tag: "Interactive" },
    { label: "Barney Codes · Shader Distortion Techniques", url: "https://www.youtube.com/results?search_query=Barney+Codes+Beginner+Guide+to+Shader+Distortion+Techniques", tag: "GLSL" },
  ],
};
