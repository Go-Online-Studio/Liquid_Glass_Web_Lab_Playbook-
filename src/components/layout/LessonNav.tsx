import type { LessonRegistryItem } from "../../lessons/registry";

export type ActiveView = "overview" | "core" | "exercises" | string; // "overview" | "core" | "exercises" | lesson.id

interface LessonNavProps {
  lessons: LessonRegistryItem[];
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
}

export function LessonNav({ lessons, activeView, onSelectView }: LessonNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Lab Identity */}
        <button
          type="button"
          onClick={() => onSelectView("overview")}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-xs font-black text-slate-950 shadow-md shadow-cyan-500/20">
            VW
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-white group-hover:text-cyan-200 transition">
              Visual Web Lab
            </div>
            <div className="text-[10px] text-slate-400">
              React + TS + Tailwind v4 · 4-Week Catch-Up
            </div>
          </div>
        </button>

        {/* Short Lesson Switcher Nav */}
        <nav aria-label="Lesson navigation" className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectView("overview")}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
              activeView === "overview"
                ? "bg-white/15 text-white border border-white/25"
                : "text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent"
            }`}
          >
            All Lessons
          </button>

          {lessons.map(({ meta }) => {
            const isSelected = activeView === meta.id;
            const isLearning = meta.status === "learning";
            return (
              <button
                key={meta.id}
                type="button"
                onClick={() => onSelectView(meta.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                  isSelected
                    ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-100"
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/10"
                }`}
              >
                <span className="font-mono text-[11px] text-cyan-300">L{meta.number}</span>
                <span className="hidden sm:inline">{meta.shortTitle}</span>
                {isLearning && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"
                    title="Currently learning"
                  />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onSelectView("core")}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              activeView === "core"
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-100"
                : "border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-300 hover:border-emerald-400/40 hover:bg-emerald-500/15"
            }`}
          >
            Core Code Lab
          </button>

          <button
            type="button"
            onClick={() => onSelectView("exercises")}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              activeView === "exercises"
                ? "border-violet-400/50 bg-violet-500/20 text-violet-100"
                : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/10"
            }`}
          >
            Exercises
          </button>
        </nav>
      </div>
    </header>
  );
}
