import type { LessonDefinition } from "../../../types/lesson";

export const lesson01Data: LessonDefinition = {
  id: "lesson-01",
  number: 1,
  shortTitle: "Edge Blur Marquee",
  title: "Lesson 1 · Modern CSS Platform & Progressive Edge Blur Marquee",
  subtitle:
    "Your original Week 1 component and CSS migrated into a modular lesson workspace—with stepped mask-image blur stacks, off-main-thread animations, and mobile GPU guardrails.",
  weekLabel: "Week 1",
  hoursLabel: "4.5 hrs",
  status: "active",
  tier: "Tier 1 · CSS + Masks",
  folderPath: "src/lessons/lesson-01-edge-blur-marquee/",
  codeReady: true,
  tags: ["CSS", "mask-image", "backdrop-filter", "Marquee", "Scroll-Driven"],
  learningGoals: [
    "Understand why stacking 3 stepped blur layers (2px → 6px → 8–14px) with staggered mask-image gradients avoids a hard seam.",
    "Keep infinite marquee loops and scroll-driven drift off the JavaScript main thread using CSS transforms and animation-timeline: scroll().",
    "Protect mobile GPUs by keeping blur radii under 20px (Gaussian blur cost scales as O(r²)) and setting pointer-events: none on overlays.",
    "Honor prefers-reduced-motion and prefers-reduced-transparency for accessible fallback contrast.",
  ],
  levels: [
    {
      level: 1,
      badge: "Level 1 · Explain Like I'm 5",
      title: "The Toy Train & Frosted Window Analogy",
      summary:
        "Imagine two identical toy train loops taped into one long ribbon sliding behind a shoebox window. Instead of gluing one thick frosted sticker on each side (which creates a harsh border line), you stack three thin pieces of tracing paper that each slide slightly farther inward—so the train gently melts into mist as it exits the stage.",
      bullets: [
        "Two identical copies of your cards sit side-by-side so when the first copy finishes sliding off the left side, the second copy is in the exact spot the first started.",
        "Three overlapping translucent strips blur 2px, then 6px, then 8–14px so there is never an ugly hard step.",
        "The blur strips act like ghost curtains (pointer-events: none): you can see the fog, yet your finger clicks straight through to the cards underneath.",
      ],
    },
    {
      level: 2,
      badge: "Level 2 · How It Actually Works",
      title: "Off-Main-Thread CSS & Mobile GPU Budgets",
      summary:
        "Modern CSS handles infinite marquees, progressive masks, typed gradient interpolation (@property), and scroll-linked parallax (animation-timeline: scroll()) directly on the browser compositor—skipping heavy IntersectionObserver or requestAnimationFrame loops.",
      bullets: [
        "mask-image: linear-gradient(var(--dir), transparent var(--s), #000 var(--e)) reveals each blur layer gradually across its strip.",
        "Gaussian blur cost rises with the square of the radius (r²). Keeping radii under 20px and limiting mobile simultaneous blur elements to 3–5 prevents frame drops.",
        "accessibility: Always mark duplicate marquee items aria-hidden='true', pause or stop tracks under prefers-reduced-motion: reduce, and switch translucent overlays to solid tint under prefers-reduced-transparency: reduce.",
      ],
    },
    {
      level: 3,
      badge: "Level 3 · Real Code",
      title: "Your Migrated MarqueeHero + Stepped Edge Blur CSS",
      summary:
        "Below is the exact pattern preserved in src/lessons/lesson-01-edge-blur-marquee/components/MarqueeHero.tsx and styles/marquee-hero.css.",
      codeTitle: "marquee-hero.css & MarqueeHero.tsx",
      codeSnippet: `.track {
  display: flex;
  width: max-content;
  gap: 1rem;
  animation: scroll var(--marquee-duration, 50s) linear infinite;
}
@keyframes scroll {
  to { transform: translateX(calc(-50% - 0.5rem)); }
}
.edge-blur > span {
  position: absolute; inset: 0;
  backdrop-filter: blur(var(--r));
  mask-image: linear-gradient(var(--dir), transparent var(--s), #000 var(--e));
}`,
    },
  ],
  exercises: [
    {
      id: "l1-ex1",
      lessonId: "lesson-01",
      kind: "challenge",
      title: "Challenge 1 · Adjust Speed & Edge Softness",
      difficulty: "Starter",
      targetFile: "src/lessons/lesson-01-edge-blur-marquee/components/MarqueeHero.tsx",
      prompt:
        "From Week 1 Prompt: Modify the marquee duration (currently 50s) and the outermost blur layer (currently 8px, 40% → 100%) to achieve a smoother 28s loop with a 14px outermost fade (55% → 100%) while staying under the 20px mobile GPU limit.",
      hint: "Look at durationSec and blurLayers[2] inside MarqueeHero.tsx. Test the values in the Interactive Sandbox above first!",
      starterSnippet: `const blurLayers = [
  { r: "2px", s: "0%", e: "45%" },
  { r: "6px", s: "28%", e: "72%" },
  { r: "8px", s: "40%", e: "100%" },
];`,
      solutionSnippet: `const blurLayers = [
  { r: "2px", s: "0%", e: "45%" },
  { r: "6px", s: "28%", e: "72%" },
  { r: "14px", s: "55%", e: "100%" }, // Stays <20px while widening soft fade
];`,
    },
    {
      id: "l1-ex2",
      lessonId: "lesson-01",
      kind: "quiz",
      title: "Check 2 · Why pointer-events: none Matters",
      difficulty: "Starter",
      prompt: "Verify why the .edge-blur overlay includes pointer-events: none in marquee-hero.css.",
      hint: "Think about what happens when an element sits at z-index: 2 above interactive cards.",
      question: "What breaks if you delete pointer-events: none from .edge-blur?",
      options: [
        {
          id: "a",
          label: "The CSS mask-image gradient stops rendering in Safari.",
          isCorrect: false,
          explanation: "mask-image renders regardless of pointer-events.",
        },
        {
          id: "b",
          label: "Users cannot hover or click cards near the left and right 100px edges.",
          isCorrect: true,
          explanation:
            "Because .edge-blur sits at z-index: 2, leaving pointer-events at auto intercepts hover and click events over the edge strip.",
        },
        {
          id: "c",
          label: "The marquee track stops animating on the GPU compositor.",
          isCorrect: false,
          explanation: "Transform animations run independently of pointer-events.",
        },
      ],
    },
    {
      id: "l1-ex3",
      lessonId: "lesson-01",
      kind: "quiz",
      title: "Check 3 · Seamless Loop Copy Count Math",
      difficulty: "Intermediate",
      prompt:
        "Inspect MarqueeHero.tsx: your original code duplicated ITEMS 3 times while @keyframes scroll shifts by calc(-50% - 0.5rem). Notice how -50% relates to the number of copies!",
      hint: "When there are 2 identical groups inside .track, -50% equals exactly 1 group width.",
      question: "If you render 3 copies of ITEMS instead of 2, what happens at -50%?",
      options: [
        {
          id: "a",
          label: "-50% shifts by 1.5 copies, causing a subtle jump when looping back to 0%.",
          isCorrect: true,
          explanation:
            "Spot on! Two identical full-width groups align perfectly at -50% (1/2). With 3 copies, either use 2 widened groups or shift -33.333% (-1/3).",
        },
        {
          id: "b",
          label: "It doubles the frame rate automatically.",
          isCorrect: false,
          explanation: "Copy count affects loop alignment math, not frame rate.",
        },
      ],
    },
    {
      id: "l1-ex4",
      lessonId: "lesson-01",
      kind: "audit",
      title: "Audit 4 · Lesson 1 Mobile & Accessibility Sign-Off",
      difficulty: "Intermediate",
      prompt: "Run through the Week 1 QA checklist before moving on to Lesson 2 (Liquid Glass).",
      hint: "Toggle the 'Pause Motion' and 'Mask Guides' switches in the Lesson 1 Sandbox above.",
      checklistSteps: [
        "All stepped blur radii remain under 20px (e.g., 2px, 6px, 8–14px).",
        "Duplicate marquee groups include aria-hidden=\"true\" so screen readers read items only once.",
        "@media (prefers-reduced-motion: reduce) halts .track animation cleanly.",
        "Mobile media query (@media (max-width: 768px) and (hover: none)) drops middle blur layer to stay within 3–5 backdrop layers.",
      ],
    },
  ],
  resources: [
    { label: "MDN · CSS Scroll-Driven Animations", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations", tag: "Spec" },
    { label: "web.dev · @property Baseline", url: "https://web.dev/blog/at-property-baseline", tag: "CSS" },
    { label: "Ryan Mulligan · The Infinite Marquee", url: "https://ryanmulligan.dev/blog/", tag: "Tutorial" },
    { label: "WPDean · 16 CSS Progressive Blur Demos", url: "https://wpdean.com/css-blur-effect/", tag: "Blur" },
  ],
};
