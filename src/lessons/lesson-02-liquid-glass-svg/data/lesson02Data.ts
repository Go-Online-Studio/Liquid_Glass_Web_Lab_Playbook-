import type { LessonDefinition } from "../../../types/lesson";

export const lesson02Data: LessonDefinition = {
  id: "lesson-02",
  number: 2,
  shortTitle: "Liquid Glass & SDF",
  title: "Lesson 2 · Liquid Glass, SDF SVG Displacement & Spring Cursor",
  subtitle:
    "Live SDF <feDisplacementMap> refraction + motion/react spring cursor stage, cross-browser copy-layer preview, normal-sign (+n/−n/swap) experiments, and interactive exercises.",
  weekLabel: "Week 2",
  hoursLabel: "4.5 hrs",
  status: "active",
  tier: "Tier 2 · SVG + Spring",
  folderPath: "src/lessons/lesson-02-liquid-glass-svg/",
  codeReady: true,
  tags: ["Liquid Glass", "SDF", "feDisplacementMap", "sRGB", "Motion Spring"],
  learningGoals: [
    "Distinguish flat Glassmorphism (uniform blur) from WWDC 2025 Liquid Glass (perimeter refraction, boosted saturation, asymmetric top-lit specular rims).",
    "Understand how Signed Distance Fields (SDF) and quadratic falloff (t²) bend light at the rim while keeping the center flat (RGB 128) for sharp text.",
    "Avoid the two subtle SVG pitfalls: omitting color-interpolation-filters='sRGB' and trusting naive @supports(backdrop-filter: url(#id)).",
    "Plan smooth cursor physics using Motion's useMotionValue + useSpring inside <MotionConfig reducedMotion='user'> without React re-render churn.",
  ],
  levels: [
    {
      level: 1,
      badge: "Level 1 · Explain Like I'm 5",
      title: "Frosted Shower Door vs. Thick Water Droplet",
      summary:
        "Flat frosted glass is like a foggy shower door: everything behind it looks evenly blurry. Liquid Glass is like a thick, clear water droplet or curved magnifying glass edge sitting on top of your screen—the middle stays crystal-clear so you can read words, while the curved watery rim bends light and catches a bright white sparkle along the top edge.",
      bullets: [
        "Signed Distance Field (SDF): Think of a tape measure glued to every pixel that whispers how many steps away the edge of the pill is.",
        "SVG <feDisplacementMap>: A secret treasure map painted in Red (left/right push) and Green (up/down push). Middle gray-128 means 'stand completely still!'",
        "Spring Cursor: Instead of snapping like a robot, the droplet trails behind your mouse like it is pulled by a gentle rubber band.",
      ],
    },
    {
      level: 2,
      badge: "Level 2 · How It Actually Works",
      title: "RGB 128 Maps, Quadratic Falloff & Cross-Browser Gaps",
      summary:
        "Under the W3C Filter Effects spec, feDisplacementMap shifts every pixel by P'(x,y) ← P(x + scale·(Xc - 0.5), y + scale·(Yc - 0.5)). Red controls X shift, Green controls Y shift, and 128 (0x80) equals 0.5 (zero shift). Because Safari (WebKit Bug 245510) and Firefox drop SVG backdrop-filter chains, teams ship CSS frost as Layer 1 and enable SVG refraction only via runtime Chromium detection.",
      bullets: [
        "Always include color-interpolation-filters='sRGB' on <filter>; otherwise linear color conversion shifts neutral 128 off-center (~0.216) and warps the whole card!",
        "Cache the displacement-map canvas and regenerate only when ResizeObserver settles—never per frame.",
        "Never use plain @supports(backdrop-filter: url(#id)): Safari and Firefox parse it as syntactically valid yet paint nothing, wiping out your blur() fallback.",
      ],
    },
    {
      level: 3,
      badge: "Level 3 · Live Code (Integrated)",
      title: "sdfMap.ts + LiquidGlassStage.tsx (Fixed Positioning & Filter Bounds)",
      summary:
        "Your Lesson 2 SDF displacement generator and motion/react spring lens are now live in src/lessons/lesson-02-liquid-glass-svg/. Key fixes applied vs. the snippet: switched fixed→absolute positioning so pointer coords match the stage rect, added filterUnits=\"userSpaceOnUse\" + preserveAspectRatio=\"none\" for pixel-exact bezel alignment, and added a Cross-Browser Copy-Layer mode so Safari/Firefox also show real refraction.",
      codeTitle: "LiquidGlassStage.tsx (Core Filter Setup)",
      codeSnippet: `<filter id={filterId} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse"
  x="0" y="0" width={LENS_W} height={LENS_H} colorInterpolationFilters="sRGB">
  <feImage href={mapUrl} x="0" y="0" width={LENS_W} height={LENS_H}
    preserveAspectRatio="none" result="sdfMap" />
  <feDisplacementMap in="SourceGraphic" in2="sdfMap" scale={scale}
    xChannelSelector="R" yChannelSelector="G" />
</filter>`,
    },
  ],
  exercises: [
    {
      id: "l2-ex1",
      lessonId: "lesson-02",
      kind: "quiz",
      title: "Check 1 · Decoding Neutral 128 & The sRGB Bug",
      difficulty: "Starter",
      prompt:
        "Use the Interactive SDF Bezel Probe above to toggle 'Missing sRGB' on and off while keeping the probe in the flat center (0%).",
      hint: "Look at the Pixel Shift P'(x) readout when the probe is at 0% (center) and sRGB is disabled.",
      question: "Why must <filter> include color-interpolation-filters=\"sRGB\"?",
      options: [
        {
          id: "a",
          label: "Because without it, 128/255 (~0.5) converts to linear ~0.216, pushing even the flat interior off-center.",
          isCorrect: true,
          explanation:
            "Exactly right! SVG filters default to linearRGB. Neutral 128 only equals zero shift (0.5) inside sRGB color space.",
        },
        {
          id: "b",
          label: "Because linearRGB disables the Red channel completely.",
          isCorrect: false,
          explanation: "The Red channel is still read, just gamma-decoded from ~0.502 down to ~0.216.",
        },
      ],
    },
    {
      id: "l2-ex2",
      lessonId: "lesson-02",
      kind: "quiz",
      title: "Check 2 · The Safari & Firefox @supports Trap",
      difficulty: "Intermediate",
      prompt:
        "Switch between Chromium, Safari, and Firefox in the Browser Parity simulator above.",
      hint: "Remember WebKit Bug 245510 and how CSS parsers evaluate syntactically valid url() values.",
      question: "What happens if you gate backdrop-filter: url(#liquid) inside @supports (backdrop-filter: url(#liquid))?",
      options: [
        {
          id: "a",
          label: "Safari evaluates @supports as FALSE and safely keeps the frosted blur fallback.",
          isCorrect: false,
          explanation: "Safari parses url(#liquid) as syntactically valid CSS, so @supports evaluates TRUE!",
        },
        {
          id: "b",
          label: "Safari and Firefox evaluate @supports as TRUE, override blur(), and render no backdrop effect at all.",
          isCorrect: true,
          explanation:
            "Correct! That is why production checklists use runtime engine detection (.supports-svg-backdrop) instead of plain CSS @supports.",
        },
      ],
    },
    {
      id: "l2-ex3",
      lessonId: "lesson-02",
      kind: "challenge",
      title: "Exercise 3 · Tuning SDF Bezel Width & Quadratic Falloff",
      difficulty: "Intermediate",
      prompt:
        "Using the Interactive SDF Bezel Chart, set Bezel = 22px and Scale = 28, then move the Probe from 50% (flat interior) to 95% (outer rim). Observe how t² stays near 0 until the outer rim so inner text remains crisp.",
      hint: "Compare Bezel = 12px (sharp glass lip) vs Bezel = 40px (wide dome distortion) on the purple curve.",
      starterSnippet: `// In createGlassDisplacementMap(w, h, radius, bezel = 22):
const t = 1 + sd / bezel; // 0 at inner bezel edge, 1 at rim
const falloff = t * t;    // quadratic curve keeps interior calm`,
      solutionSnippet: `// Lip bezel (tight rim bend): bezel = 12, scale = 24
// Wide convex pill (soft dome bend): bezel = 36, scale = 32
// Avoid linear (falloff = t): bends light too abruptly inside text zone!`,
    },
    {
      id: "l2-ex4",
      lessonId: "lesson-02",
      kind: "quiz",
      title: "Check 4 · Flipping Normal Signs (+n vs −n) & Swapping nx ↔ ny",
      difficulty: "Deep Dive",
      prompt:
        "Use the +n (Bulge), −n (Pinch), and Swap nx↔ny buttons right beneath the Live SDF Displacement Map above while hovering over the white grid lines.",
      hint: "Remember feDisplacementMap uses pull (inverse) sampling: P'(x,y) samples P(x + scale*(R/255 - 0.5), ...).",
      question: "What happens when you flip the signs of nx and ny (128 - nx*falloff*127) inside createGlassDisplacementMap?",
      options: [
        {
          id: "a",
          label: "The outer edge samples pixels from farther inside the lens instead of outside, reversing the grid curve into a concave pinch/stretch.",
          isCorrect: true,
          explanation:
            "Exactly right! With +nx at the right rim (R>128), feDisplacementMap pulls outside grid lines inward (convex bulge). Flipping to -nx (R<128) pulls inner pixels outward (concave pinch). Swapping nx↔ny shears horizontal lines vertically and vertical lines horizontally into a twist.",
        },
        {
          id: "b",
          label: "It disables refraction completely and turns the pill back into flat blur.",
          isCorrect: false,
          explanation: "Displacement strength stays the same; only the sampling direction reverses or twists.",
        },
      ],
    },
    {
      id: "l2-ex5",
      lessonId: "lesson-02",
      kind: "audit",
      title: "Audit 5 · Liquid Glass Production Guardrails",
      difficulty: "Deep Dive",
      prompt:
        "Verify these 4 production guardrails in LiquidGlassStage.tsx and sdfMap.ts.",
      hint: "Toggle between Live backdrop-filter, Cross-Browser Copy, and Light Backdrop above.",
      checklistSteps: [
        "Lens uses absolute (not fixed) positioning inside a relative stage so mouse coords match getBoundingClientRect().",
        "Inline <svg> filter container carries aria-hidden=\"true\", colorInterpolationFilters=\"sRGB\", and filterUnits=\"userSpaceOnUse\".",
        "Displacement map PNG regenerates only when dimensions/bezel/mode change — never per animation frame.",
        "Spring cursor uses Motion useMotionValue + useSpring wrapped in <MotionConfig reducedMotion=\"user\">.",
      ],
    },
  ],
  resources: [
    { label: "Kube.io · Liquid Glass in the Browser (Playground)", url: "https://kube.io/blog/liquid-glass-css-svg/", tag: "Interactive" },
    { label: "Liquid Glass Design · CSS & SVG Guide", url: "https://liquidglassdesign.com/blog/liquid-glass-css-svg", tag: "Checklist" },
    { label: "Dominik Všetečka · Glass Edge Lab", url: "https://dominikvsetecka.com/lab/glass-edge/demo/", tag: "Lab" },
    { label: "WebKit Bug 245510 · SVG backdrop-filter tracker", url: "https://bugs.webkit.org/show_bug.cgi?id=245510", tag: "Browser" },
  ],
};
