import { useState } from "react";
import { ExerciseDeck } from "./components/exercises/ExerciseDeck";
import { LessonHeader } from "./components/layout/LessonHeader";
import { LessonNav, type ActiveView } from "./components/layout/LessonNav";
import { RoadmapOverview } from "./components/layout/RoadmapOverview";
import { CoreGlassPage } from "./lessons/core-liquid-glass/CoreGlassPage";
import { LESSONS } from "./lessons/registry";
import type { ExerciseKind } from "./types/lesson";

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>("overview");
  const [exerciseLessonFilter, setExerciseLessonFilter] = useState<string>("all");
  const [exerciseKindFilter, setExerciseKindFilter] = useState<"all" | ExerciseKind>("all");

  const activeLesson = LESSONS.find((l) => l.meta.id === activeView);

  const allExercises = LESSONS.flatMap((l) => l.meta.exercises).filter((ex) => {
    const matchLesson = exerciseLessonFilter === "all" || ex.lessonId === exerciseLessonFilter;
    const matchKind = exerciseKindFilter === "all" || ex.kind === exerciseKindFilter;
    return matchLesson && matchKind;
  });

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-100">
      <LessonNav lessons={LESSONS} activeView={activeView} onSelectView={setActiveView} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {activeView === "overview" && (
          <RoadmapOverview
            lessons={LESSONS}
            onSelectLesson={(id) => setActiveView(id)}
            onOpenExercises={() => setActiveView("exercises")}
          />
        )}

        {activeView === "core" && <CoreGlassPage />}

        {activeView === "exercises" && (
          <div className="space-y-4">
            <section className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
              <h1 className="text-xl font-bold text-white">All Practice Exercises &amp; Audits</h1>
              <p className="mt-1 text-xs text-slate-400">
                Filter hands-on coding challenges, concept quizzes, and accessibility/GPU audits across all lessons.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setExerciseLessonFilter("all")}
                    className={`rounded-lg border px-2.5 py-1 text-xs ${
                      exerciseLessonFilter === "all"
                        ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-100"
                        : "border-white/10 bg-slate-950 text-slate-400"
                    }`}
                  >
                    All Lessons
                  </button>
                  {LESSONS.map(({ meta }) => (
                    <button
                      key={meta.id}
                      type="button"
                      onClick={() => setExerciseLessonFilter(meta.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs ${
                        exerciseLessonFilter === meta.id
                          ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-100"
                          : "border-white/10 bg-slate-950 text-slate-400"
                      }`}
                    >
                      L{meta.number} · {meta.shortTitle}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(["all", "challenge", "quiz", "audit"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setExerciseKindFilter(k)}
                      className={`rounded-lg border px-2.5 py-1 text-xs capitalize ${
                        exerciseKindFilter === k
                          ? "border-violet-400/50 bg-violet-500/20 text-violet-100"
                          : "border-white/10 bg-slate-950 text-slate-400"
                      }`}
                    >
                      {k === "all" ? "All Types" : k}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <ExerciseDeck
              exercises={allExercises}
              heading={`Filtered Exercises (${allExercises.length})`}
            />
          </div>
        )}

        {activeLesson && (
          <>
            <LessonHeader lesson={activeLesson.meta} />
            <activeLesson.Page />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
