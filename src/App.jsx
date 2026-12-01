import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  CheckCheck,
  CheckCircle2,
  Circle,
  Code2,
  Copy,
  FileCode2,
  Gauge,
  Search,
  Sparkles,
} from "lucide-react";
import { problems } from "./data/problems.js";
import { visualizerRegistry } from "./components/visualizers/visualizerRegistry.js";

const STORAGE_KEY = "ibm-prep-tracker:revised";

export default function App() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(problems[0]?.id ?? "");
  const [revisions, setRevisions] = useState({});
  const [storageReady, setStorageReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  const filteredProblems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return problems;
    return problems.filter(
      (problem) =>
        problem.title.toLowerCase().includes(normalizedQuery) ||
        problem.pattern.toLowerCase().includes(normalizedQuery),
    );
  }, [query]);

  const selectedProblem =
    problems.find((problem) => problem.id === selectedId) ?? null;
  const revisedCount = problems.filter(
    (problem) => revisions[problem.id],
  ).length;
  const Visualizer = selectedProblem
    ? visualizerRegistry[selectedProblem.visualizerKey]
    : null;

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : {};
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Stored revision state must be an object.");
      }
      setRevisions(parsed);
      setStorageReady(true);
    } catch {
      setStorageError("Progress could not be read from local storage.");
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(revisions));
      setStorageError("");
    } catch {
      setStorageError("Progress could not be saved to local storage.");
    }
  }, [revisions, storageReady]);

  function toggleRevised(problemId) {
    setRevisions((current) => ({
      ...current,
      [problemId]: !current[problemId],
    }));
  }

  async function copySolution() {
    if (!selectedProblem) return;
    try {
      await navigator.clipboard.writeText(selectedProblem.javaCode);
      setCopyStatus("Copied to clipboard");
    } catch {
      setCopyStatus("Clipboard access failed. Select and copy the code manually.");
    }
  }

  return (
    <div className="min-h-screen bg-ink text-slate-200">
      <div className="min-h-screen lg:grid lg:grid-cols-[292px_minmax(0,1fr)]">
        <aside className="border-b border-line bg-[#0b111e] lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-3 px-5 py-5 lg:px-6 lg:py-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan/20 bg-cyan/10 text-cyan">
              <Code2 size={20} strokeWidth={2.2} />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">
                IBM Prep Tracker
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                Your interview study space
              </div>
            </div>
          </div>

          <div className="mx-5 rounded-xl border border-line bg-panel p-4 lg:mx-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <Gauge size={14} className="text-cyan" />
                Revision progress
              </div>
              <span className="font-mono text-xs font-semibold text-slate-200">
                {revisedCount} / {problems.length}
              </span>
            </div>
            <div
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800"
              role="progressbar"
              aria-label="Revision progress"
              aria-valuenow={revisedCount}
              aria-valuemin={0}
              aria-valuemax={problems.length}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan to-emerald-400 transition-all duration-500"
                style={{
                  width: `${problems.length ? (revisedCount / problems.length) * 100 : 0}%`,
                }}
              />
            </div>
            <p className="mt-2 text-[10px] text-slate-600">
              Questions you&apos;ve revised
            </p>
          </div>

          <div className="px-5 pb-3 pt-6 lg:px-4">
            <label
              htmlFor="question-search"
              className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500"
            >
              Your questions
            </label>
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                id="question-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title or pattern..."
                className="w-full rounded-lg border border-line bg-[#090e18] py-2.5 pl-9 pr-3 text-xs text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-cyan/40 focus:ring-2 focus:ring-cyan/10"
              />
            </div>
          </div>

          <nav
            aria-label="Problem list"
            className="flex gap-2 overflow-x-auto px-5 pb-5 lg:block lg:space-y-1 lg:overflow-visible lg:px-3"
          >
            {filteredProblems.map((problem) => {
              const isSelected = problem.id === selectedId;
              const isRevised = Boolean(revisions[problem.id]);
              return (
                <button
                  key={problem.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(problem.id);
                    setCopyStatus("");
                  }}
                  aria-current={isSelected ? "page" : undefined}
                  className={`group min-w-[220px] flex-1 rounded-xl border p-3 text-left transition lg:min-w-0 lg:flex-none lg:border-transparent ${
                    isSelected
                      ? "border-cyan/20 bg-cyan/[0.07] lg:border-cyan/15"
                      : "border-line/70 bg-panel/50 hover:border-slate-700 hover:bg-panel lg:bg-transparent"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-7 min-w-9 items-center justify-center rounded-md font-mono text-[11px] font-semibold ${
                        isSelected
                          ? "bg-cyan/10 text-cyan"
                          : "bg-slate-800/80 text-slate-400"
                      }`}
                    >
                      #{problem.serialNumber}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-xs font-semibold leading-5 ${
                          isSelected ? "text-slate-100" : "text-slate-300"
                        }`}
                      >
                        {problem.title}
                      </span>
                      <span className="mt-1 flex items-center justify-between gap-2">
                        <span className="rounded-md border border-line bg-slate-900/80 px-1.5 py-0.5 text-[10px] text-slate-500">
                          {problem.pattern}
                        </span>
                        {isRevised ? (
                          <CheckCircle2
                            size={15}
                            className="shrink-0 text-emerald-400"
                            aria-label="Revised"
                          />
                        ) : (
                          <Circle
                            size={14}
                            className="shrink-0 text-slate-700"
                            aria-label="Not revised"
                          />
                        )}
                      </span>
                    </span>
                  </div>
                </button>
              );
            })}
            {filteredProblems.length === 0 && (
              <p className="px-3 py-5 text-xs text-slate-500">
                No questions match &ldquo;{query}&rdquo;.
              </p>
            )}
          </nav>
          <div className="hidden border-t border-line px-5 py-4 lg:block">
            <p className="text-[10px] leading-5 text-slate-600">
              Your revision progress is saved in this browser.
            </p>
          </div>
        </aside>

        <main className="min-w-0">
          {selectedProblem ? (
            <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
              <div className="mb-7 flex flex-wrap items-start justify-between gap-5">
                <div className="min-w-0">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-cyan/20 bg-cyan/10 px-2 py-1 font-mono text-[11px] font-bold text-cyan">
                      #{selectedProblem.serialNumber}
                    </span>
                    <span className="rounded-md border border-line bg-panel px-2 py-1 text-[11px] text-slate-400">
                      {selectedProblem.pattern}
                    </span>
                    <span className="rounded-md border border-line/80 px-2 py-1 text-[11px] text-slate-500">
                      {selectedProblem.difficulty}
                    </span>
                  </div>
                  <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {selectedProblem.title}
                  </h1>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <ComplexityPill
                      label="Time"
                      value={selectedProblem.complexity.time}
                    />
                    <ComplexityPill
                      label="Space"
                      value={selectedProblem.complexity.space}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleRevised(selectedProblem.id)}
                  aria-pressed={Boolean(revisions[selectedProblem.id])}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition ${
                    revisions[selectedProblem.id]
                      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15"
                      : "border-cyan/25 bg-cyan/10 text-cyan hover:bg-cyan/15"
                  }`}
                >
                  {revisions[selectedProblem.id] ? (
                    <CheckCheck size={15} />
                  ) : (
                    <Check size={15} />
                  )}
                  {revisions[selectedProblem.id]
                    ? "Revised"
                    : "Mark as Revised"}
                </button>
              </div>

              {storageError && (
                <div
                  role="status"
                  className="mb-5 rounded-lg border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3 text-xs text-amber-200"
                >
                  {storageError}
                </div>
              )}

              <section className="mb-5 rounded-2xl border border-line bg-panel p-5 sm:p-6">
                <SectionHeading
                  icon={<FileCode2 size={16} />}
                  title="Problem statement"
                  eyebrow="Understand the challenge"
                />
                <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-300">
                  {selectedProblem.statement}
                </p>

                <div className="mt-6 grid gap-3 md:grid-cols-2">
                  {selectedProblem.examples.map((example, index) => (
                    <div
                      key={example.input}
                      className="rounded-xl border border-line/80 bg-[#0b1220] p-4"
                    >
                      <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-slate-800 font-mono text-[10px] text-slate-300">
                          {index + 1}
                        </span>
                        Example
                      </div>
                      <div className="space-y-2 font-mono text-xs leading-5">
                        <p>
                          <span className="text-slate-500">Input: </span>
                          <span className="text-slate-200">{example.input}</span>
                        </p>
                        <p>
                          <span className="text-slate-500">Output: </span>
                          <span className="text-cyan">{example.output}</span>
                        </p>
                      </div>
                      <p className="mt-3 border-t border-line/70 pt-3 text-xs leading-5 text-slate-500">
                        {example.explanation}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-amber-500/10 bg-amber-500/[0.035] p-4">
                  <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-amber-200">
                    <Sparkles size={14} className="text-amber-300" />
                    Key edge cases
                  </div>
                  <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                    {selectedProblem.edgeCases.map((edgeCase) => (
                      <li
                        key={edgeCase}
                        className="flex gap-2 text-xs leading-5 text-slate-400"
                      >
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-400/70" />
                        {edgeCase}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {Visualizer ? (
                <div className="mb-5">
                  <Visualizer />
                </div>
              ) : (
                <div className="mb-5 rounded-2xl border border-amber-500/20 bg-amber-500/[0.05] p-5 text-sm text-amber-200">
                  No visualizer is registered for this question yet.
                </div>
              )}

              <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
                <SectionHeading
                  icon={<ArrowUpRight size={16} />}
                  title="Approach & solution"
                  eyebrow="From idea to implementation"
                />
                <ol className="mt-5 space-y-3">
                  {selectedProblem.approach.map((item, index) => (
                    <li key={item} className="flex gap-3 text-sm leading-6">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-cyan/15 bg-cyan/[0.06] font-mono text-[10px] font-semibold text-cyan">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="pt-0.5 text-slate-300">{item}</span>
                    </li>
                  ))}
                </ol>

                <div className="mt-6 overflow-hidden rounded-xl border border-line">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-[#101827] px-4 py-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                      <Code2 size={15} className="text-cyan" />
                      Solution.java
                    </div>
                    <button
                      type="button"
                      onClick={copySolution}
                      className="inline-flex items-center gap-1.5 rounded-md border border-line bg-slate-900/70 px-2.5 py-1.5 text-[11px] font-medium text-slate-400 transition hover:border-slate-600 hover:text-slate-100"
                    >
                      <Copy size={12} />
                      Copy Code
                    </button>
                  </div>
                  <pre className="overflow-x-auto bg-[#090e18] p-4 text-xs leading-6 text-slate-300 sm:p-5">
                    <code>{selectedProblem.javaCode}</code>
                  </pre>
                </div>
                <div className="mt-3 flex min-h-5 items-center justify-between gap-3">
                  <span role="status" className="text-[11px] text-emerald-300">
                    {copyStatus}
                  </span>
                  <span className="font-mono text-[10px] text-slate-600">
                    {selectedProblem.complexity.time} time ·{" "}
                    {selectedProblem.complexity.space} space
                  </span>
                </div>
              </section>

              <footer className="py-7 text-center text-[10px] text-slate-700">
                IBM Prep Tracker <span className="px-1.5">·</span> Study one
                question at a time
              </footer>
            </div>
          ) : (
            <div className="flex min-h-[50vh] items-center justify-center p-8 text-center">
              <div>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-panel text-slate-500">
                  <Search size={20} />
                </div>
                <h1 className="mt-4 text-lg font-semibold text-slate-200">
                  No question selected
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Choose a question from the sidebar to get started.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function ComplexityPill({ label, value }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-line bg-panel px-2.5 py-1.5">
      <span className="text-[10px] text-slate-500">{label}</span>
      <span className="font-mono text-[11px] font-semibold text-slate-200">
        {value}
      </span>
    </span>
  );
}

function SectionHeading({ icon, title, eyebrow }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan/15 bg-cyan/[0.06] text-cyan">
        {icon}
      </span>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500">
          {eyebrow}
        </p>
        <h2 className="mt-0.5 text-sm font-semibold text-slate-100">{title}</h2>
      </div>
    </div>
  );
}
