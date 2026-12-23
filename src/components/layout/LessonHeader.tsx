import type { LessonDefinition } from "../../types/lesson";

const STATUS_BADGE: Record<LessonDefinition["status"], { label: string; cls: string }> = {
  active: { label: "Code Live", cls: "border-emerald-500/35 bg-emerald-500/15 text-emerald-200" },
  learning: { label: "Currently Learning · Code Pending", cls: "border-cyan-500/35 bg-cyan-500/15 text-cyan-200" },
  upcoming: { label: "Upcoming Roadmap Slot", cls: "border-indigo-500/35 bg-indigo-500/15 text-indigo-200" },
};

export function LessonHeader({ lesson }: { lesson: LessonDefinition }) {
  const badge = STATUS_BADGE[lesson.status];

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-full border px-2.5 py-0.5 font-medium ${badge.cls}`}>
              {badge.label}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-slate-300">
              {lesson.weekLabel} · {lesson.hoursLabel}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-slate-300">
              {lesson.tier}
            </span>
          </div>

          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            {lesson.title}
          </h1>
          <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
            {lesson.subtitle}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2.5 text-xs">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Lesson Folder</div>
          <code className="mt-0.5 block font-mono text-cyan-300">{lesson.folderPath}</code>
        </div>
      </div>

      {/* Learning Goals + Reference Links */}
      <div className="mt-4 grid gap-4 border-t border-white/10 pt-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Learning Objectives
          </h2>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {lesson.learningGoals.map((goal, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-white/5 bg-slate-950/60 p-2.5 text-xs leading-relaxed text-slate-300"
              >
                <span className="mr-1.5 font-mono text-cyan-400">0{idx + 1}.</span>
                {goal}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Verified Docs &amp; Playgrounds
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {lesson.resources.map((res) => (
              <a
                key={res.url}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-950/70 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-200"
              >
                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-cyan-300">
                  {res.tag}
                </span>
                <span>{res.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
