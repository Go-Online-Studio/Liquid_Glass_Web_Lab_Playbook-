import { useState } from "react";
import edgeBlurImg from "../../assets/lessons/edge-blur-layers.jpg";
import liquidGlassImg from "../../assets/lessons/liquid-glass-anatomy.jpg";
import shaderPrismImg from "../../assets/lessons/shader-prism-lens.jpg";
import type { LessonRegistryItem } from "../../lessons/registry";
import type { LessonStatus } from "../../types/lesson";
import { OpticsPipelineDiagram } from "../visuals/OpticsPipelineDiagram";
import { RoadmapTimelineChart } from "../visuals/RoadmapTimelineChart";

type FilterOption = "all" | LessonStatus;

const THUMBNAILS: Record<string, string> = {
  "lesson-01": edgeBlurImg,
  "lesson-02": liquidGlassImg,
  "lesson-03": shaderPrismImg,
};

const CREATORS = [
  { name: "Kevin Powell", focus: "Native CSS (Anchor, Scroll-Driven, Modern Resets)" },
  { name: "Web Dev Simplified", focus: "HTML/CSS replacing JS + Type-level TypeScript" },
  { name: "Yuri Artiukh (@akella_)", focus: "Three.js, GLSL, SDFs & TSL Shaders" },
  { name: "Olivier Larose", focus: "Next.js + Motion + R3F 3D Glass" },
  { name: "kishimisu", focus: "Visual Shader Math, UVs & SDF Intuition" },
  { name: "Maxime Heckel", focus: "Refraction, Dispersion, Caustics & TSL Field Guide" },
];

export function RoadmapOverview({
  lessons,
  onSelectLesson,
  onOpenExercises,
}: {
  lessons: LessonRegistryItem[];
  onSelectLesson: (id: string) => void;
  onOpenExercises: () => void;
}) {
  const [filter, setFilter] = useState<FilterOption>("all");
  const [searchTag, setSearchTag] = useState<string>("");

  const filteredLessons = lessons.filter(({ meta }) => {
    const matchesStatus = filter === "all" || meta.status === filter;
    const q = searchTag.trim().toLowerCase();
    const matchesSearch =
      !q ||
      meta.title.toLowerCase().includes(q) ||
      meta.shortTitle.toLowerCase().includes(q) ||
      meta.tags.some((t) => t.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-900/90 to-indigo-950/60 p-6 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3 py-0.5 text-xs font-medium text-cyan-200">
              Late-2026 Creative Frontend Catch-Up
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Liquid Glass, Edge Blur &amp; Refractive Web Lab
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
              Your workspace is organized into modular lesson folders: <strong>Lesson 1</strong> preserves your Edge Blur Marquee, <strong>Lesson 2</strong> runs SDF Liquid Glass (SVG), <strong>Lesson 3</strong> runs live Vanilla WebGL 2 shaders with IOR dispersion, and <strong>Lesson 4</strong> runs live Three.js + R3F + WebGPU/TSL with WebGL 2 auto-fallback.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSelectLesson("lesson-02")}
              className="rounded-xl bg-cyan-400 px-4 py-2 text-xs font-semibold text-slate-950 shadow-md shadow-cyan-500/20 hover:bg-cyan-300 transition"
            >
              Study Lesson 2: Liquid Glass →
            </button>
            <button
              type="button"
              onClick={onOpenExercises}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10 transition"
            >
              Browse All Exercises
            </button>
          </div>
        </div>
      </section>

      {/* Filter Bar + Lesson Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: `All Lessons (${lessons.length})` },
                { id: "active", label: "Code Live (L1–L4)" },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                  filter === pill.id
                    ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-100"
                    : "border-white/10 bg-slate-900/70 text-slate-400 hover:text-white"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={searchTag}
            onChange={(e) => setSearchTag(e.target.value)}
            placeholder="Filter by topic (e.g. Liquid Glass, SDF, CSS)..."
            aria-label="Filter lessons by topic"
            className="w-full sm:w-64 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredLessons.map(({ meta }) => {
            const thumb = THUMBNAILS[meta.id];
            return (
              <article
                key={meta.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg transition hover:border-cyan-400/35"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-cyan-300">
                      Lesson {meta.number} · {meta.weekLabel} ({meta.hoursLabel})
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        meta.status === "active"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : meta.status === "learning"
                          ? "bg-cyan-500/15 text-cyan-300"
                          : "bg-indigo-500/15 text-indigo-300"
                      }`}
                    >
                      {meta.status === "active"
                        ? "Code Live"
                        : meta.status === "learning"
                        ? "Learning Now · Code Later"
                        : "Upcoming"}
                    </span>
                  </div>

                  {thumb && (
                    <div className="mt-3 h-36 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
                      <img src={thumb} alt={meta.shortTitle} className="h-full w-full object-cover" />
                    </div>
                  )}

                  <h2 className="mt-3 text-base font-semibold text-white">{meta.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{meta.subtitle}</p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {meta.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                  <code className="truncate font-mono text-[11px] text-slate-400">{meta.folderPath}</code>
                  <button
                    type="button"
                    onClick={() => onSelectLesson(meta.id)}
                    className="shrink-0 rounded-lg bg-white/10 px-3 py-1.5 font-medium text-white hover:bg-cyan-500/20 hover:text-cyan-200 transition"
                  >
                    Open Lesson →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Visual Roadmap Charts & Ray Architecture */}
      <RoadmapTimelineChart onSelectLesson={(num) => onSelectLesson(`lesson-0${num}`)} />
      <OpticsPipelineDiagram />

      {/* Curated Creator Roster from PDF */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
        <span className="inline-flex rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
          Curated Catch-Up Creators (from Roadmap PDF)
        </span>
        <h3 className="mt-1.5 text-base font-semibold text-white">Who to Watch for Each Tier</h3>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {CREATORS.map((c) => (
            <div key={c.name} className="rounded-xl border border-white/10 bg-slate-950/60 p-3 text-xs">
              <div className="font-semibold text-white">{c.name}</div>
              <div className="mt-0.5 text-slate-400">{c.focus}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
