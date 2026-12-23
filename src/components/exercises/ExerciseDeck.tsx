import { useEffect, useState } from "react";
import type { LessonExercise } from "../../types/lesson";

const STORAGE_KEY = "visual-web-lab-completed-exercises-v1";

function loadCompleted(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function ExerciseDeck({
  exercises,
  heading = "Practice Exercises & Challenges",
}: {
  exercises: LessonExercise[];
  heading?: string;
}) {
  const [completed, setCompleted] = useState<Record<string, boolean>>(loadCompleted);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [auditChecks, setAuditChecks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [completed]);

  const doneCount = exercises.filter((ex) => completed[ex.id]).length;

  const toggleDone = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className="inline-flex rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-300">
            Hands-On Exercises
          </span>
          <h3 className="mt-1 text-lg font-semibold text-white">{heading}</h3>
        </div>
        <div className="rounded-xl border border-white/10 bg-slate-950 px-3 py-1.5 text-xs text-slate-300">
          Progress: <span className="font-mono font-semibold text-emerald-300">{doneCount}/{exercises.length}</span> completed
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {exercises.map((ex, idx) => {
          const isDone = Boolean(completed[ex.id]);
          const chosenId = selectedAnswers[ex.id];
          const chosenOption = ex.options?.find((o) => o.id === chosenId);

          return (
            <article
              key={ex.id}
              className={`rounded-xl border p-4 transition ${
                isDone ? "border-emerald-500/35 bg-emerald-950/15" : "border-white/10 bg-slate-950/65"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-slate-200">
                      EX-{idx + 1}
                    </span>
                    <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 font-medium capitalize text-cyan-300">
                      {ex.kind}
                    </span>
                    <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-indigo-300">
                      {ex.difficulty}
                    </span>
                    {ex.targetFile && (
                      <code className="rounded bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
                        {ex.targetFile}
                      </code>
                    )}
                  </div>
                  <h4 className="text-sm font-semibold text-white">{ex.title}</h4>
                </div>

                <button
                  type="button"
                  onClick={() => toggleDone(ex.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    isDone
                      ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                      : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {isDone ? "✓ Completed" : "Mark Done"}
                </button>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{ex.prompt}</p>

              {/* Quiz MCQ */}
              {ex.kind === "quiz" && ex.options && (
                <div className="mt-3 space-y-2">
                  {ex.question && <p className="text-xs font-medium text-white">{ex.question}</p>}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {ex.options.map((opt) => {
                      const picked = chosenId === opt.id;
                      const style = !picked
                        ? "border-white/10 bg-slate-900/70 text-slate-300 hover:border-cyan-400/40"
                        : opt.isCorrect
                        ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-100"
                        : "border-rose-400/60 bg-rose-500/15 text-rose-100";
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSelectedAnswers((prev) => ({ ...prev, [ex.id]: opt.id }));
                            if (opt.isCorrect) {
                              setCompleted((prev) => ({ ...prev, [ex.id]: true }));
                            }
                          }}
                          className={`rounded-lg border p-2.5 text-left text-xs transition ${style}`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                  {chosenOption && (
                    <div
                      className={`rounded-lg border p-2.5 text-xs ${
                        chosenOption.isCorrect
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                          : "border-rose-500/30 bg-rose-500/10 text-rose-200"
                      }`}
                    >
                      {chosenOption.isCorrect ? "Correct: " : "Try again: "}
                      {chosenOption.explanation}
                    </div>
                  )}
                </div>
              )}

              {/* Checklist Audit */}
              {ex.kind === "audit" && ex.checklistSteps && (
                <div className="mt-3 space-y-1.5">
                  {ex.checklistSteps.map((step, sIdx) => {
                    const key = `${ex.id}-${sIdx}`;
                    const checked = Boolean(auditChecks[key]);
                    return (
                      <label
                        key={key}
                        className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-white/10 bg-slate-900/70 p-2.5 text-xs text-slate-300 hover:border-white/20"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setAuditChecks((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className="mt-0.5 accent-cyan-400"
                        />
                        <span className={checked ? "line-through text-slate-500" : ""}>{step}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {/* Code Challenge Snippets */}
              {(ex.starterSnippet || ex.solutionSnippet) && (
                <div className="mt-3 grid gap-3 lg:grid-cols-2">
                  {ex.starterSnippet && (
                    <div className="rounded-lg border border-white/10 bg-slate-900 p-3">
                      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Starter Code
                      </div>
                      <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-200">
                        {ex.starterSnippet}
                      </pre>
                    </div>
                  )}
                  {ex.solutionSnippet && revealedSolutions[ex.id] && (
                    <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-3">
                      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                        Example Solution
                      </div>
                      <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-emerald-100">
                        {ex.solutionSnippet}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* Hint + Solution Controls */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRevealedHints((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))}
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/10"
                >
                  {revealedHints[ex.id] ? "Hide Hint" : "Show Hint"}
                </button>
                {ex.solutionSnippet && (
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedSolutions((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                    }
                    className="rounded-lg border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-1 text-[11px] text-indigo-200 hover:bg-indigo-500/20"
                  >
                    {revealedSolutions[ex.id] ? "Hide Solution" : "Reveal Example Solution"}
                  </button>
                )}
              </div>

              {revealedHints[ex.id] && (
                <p className="mt-2 rounded-lg border border-amber-400/20 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                  <strong>Hint:</strong> {ex.hint}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
