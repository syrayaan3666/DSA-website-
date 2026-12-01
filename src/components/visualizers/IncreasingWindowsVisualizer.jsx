import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  RotateCcw,
  Sparkles,
} from "lucide-react";

const scenarios = [
  {
    id: "standard",
    label: "Standard",
    array: [6, 5, 7, 8, 3, 5, 6],
    k: 3,
    expected: 2,
  },
  {
    id: "overlapping",
    label: "Overlapping",
    array: [1, 2, 3, 4],
    k: 3,
    expected: 2,
  },
  {
    id: "duplicates",
    label: "Duplicates",
    array: [4, 4, 5],
    k: 2,
    expected: 1,
  },
];

function createSteps(array, k) {
  let streak = 0;
  let streakStart = 0;
  let totalCount = 0;
  const discoveredWindows = [];

  return array.map((value, index) => {
    const prevValue = index === 0 ? null : array[index - 1];
    const isIncreasing = index === 0 ? null : value > prevValue;
    let transition;

    if (index === 0) {
      streak = 1;
      streakStart = index;
      transition = "The run starts here, so streak is initialized to 1.";
    } else if (isIncreasing) {
      streak += 1;
      transition = `${value} is greater than ${prevValue}, so the increasing run extends.`;
    } else {
      streak = 1;
      streakStart = index;
      transition = `${value} is not greater than ${prevValue}, so the run resets to 1.`;
    }

    const windowFound = streak >= k;
    let validWindowRange = null;
    let explanation = transition;

    if (windowFound) {
      const start = index - k + 1;
      validWindowRange = [start, index];
      totalCount += 1;
      discoveredWindows.push(array.slice(start, index + 1));
      explanation += ` A valid window [${array.slice(start, index + 1).join(", ")}] ends here, bringing the count to ${totalCount}.`;
    } else {
      explanation += ` Streak ${streak} has not reached k = ${k} yet.`;
    }

    return {
      index,
      value,
      prevValue,
      isIncreasing,
      streakStart,
      streak,
      windowFound,
      validWindowRange,
      totalCount,
      discoveredWindows: discoveredWindows.map((window) => [...window]),
      explanation,
    };
  });
}

export default function IncreasingWindowsVisualizer() {
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [stepIndex, setStepIndex] = useState(0);
  const scenario = scenarios.find((item) => item.id === scenarioId);
  const steps = useMemo(
    () => createSteps(scenario.array, scenario.k),
    [scenario],
  );
  const step = steps[stepIndex];

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setStepIndex((current) => Math.max(0, current - 1));
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setStepIndex((current) => Math.min(steps.length - 1, current + 1));
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [steps.length]);

  const windowRange = step.validWindowRange;

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="flex flex-col gap-4 border-b border-line px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Sparkles size={16} className="text-cyan" />
            Walk through the algorithm
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Move through each index and watch the increasing run take shape.
          </p>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Choose a scenario">
          {scenarios.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setScenarioId(item.id);
                setStepIndex(0);
              }}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                scenarioId === item.id
                  ? "border-cyan/40 bg-cyan/10 text-cyan"
                  : "border-line bg-slate-900/50 text-slate-400 hover:border-slate-600 hover:text-slate-200"
              }`}
              aria-pressed={scenarioId === item.id}
            >
              {item.label} <span className="text-slate-500">· k={item.k}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="rounded-md border border-line bg-slate-900 px-2 py-1 font-mono text-slate-200">
              k = {scenario.k}
            </span>
            <span>Find windows with {scenario.k} strictly increasing values</span>
          </div>
          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
            Expected count: {scenario.expected}
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-line/80 bg-[#0b1220] px-4 pb-4 pt-5">
          <div
            className="mx-auto grid w-max gap-x-2"
            style={{
              gridTemplateColumns: `repeat(${scenario.array.length}, minmax(3.25rem, 4rem))`,
              gridTemplateRows: "1.25rem 3.75rem 1.75rem 1.7rem",
            }}
          >
            {scenario.array.map((value, index) => {
              const isActive = index === step.index;
              const isInRun =
                index >= step.streakStart && index <= step.index;
              const isInWindow =
                windowRange !== null &&
                index >= windowRange[0] &&
                index <= windowRange[1];

              return (
                <div
                  key={`${index}-${value}`}
                  className="contents"
                >
                  <div
                    className={`flex items-center justify-center font-mono text-[11px] ${
                      isActive ? "text-cyan" : "text-slate-600"
                    }`}
                    style={{ gridColumn: index + 1, gridRow: 1 }}
                  >
                    {index}
                  </div>
                  <div
                    className={`relative flex items-center justify-center rounded-lg border font-mono text-lg font-semibold transition-all duration-300 ${
                      isInWindow
                        ? "z-10 border-emerald-400 bg-emerald-400/10 text-emerald-200 shadow-[0_0_18px_rgba(52,211,153,0.2)]"
                        : isActive
                          ? "border-cyan/70 bg-cyan/10 text-cyan shadow-glow"
                          : isInRun
                            ? "border-cyan/30 bg-cyan/5 text-slate-100"
                            : "border-line bg-slate-900/80 text-slate-300"
                    }`}
                    style={{ gridColumn: index + 1, gridRow: 2 }}
                  >
                    {value}
                  </div>
                  <div
                    className="flex items-start justify-center"
                    style={{ gridColumn: index + 1, gridRow: 3 }}
                  >
                    {isActive && (
                      <span className="flex items-center gap-1 rounded-full bg-cyan px-2 py-0.5 text-[10px] font-bold text-ink shadow-glow">
                        <ArrowUp size={10} /> i
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            <div
              className="run-bracket self-center rounded-b border-b-2 border-cyan/70"
              style={{
                gridColumn: `${step.streakStart + 1} / ${step.index + 2}`,
                gridRow: 4,
              }}
            />
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-[#0b1220] p-4">
            <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
              Comparison check
            </div>
            {step.prevValue === null ? (
              <div className="flex items-center gap-2 font-mono text-sm text-cyan">
                <ArrowDown size={15} />
                Start at index 0
              </div>
            ) : (
              <div
                className={`flex items-center gap-2 font-mono text-sm ${
                  step.isIncreasing ? "text-emerald-300" : "text-amber-300"
                }`}
              >
                {step.value} {">"} {step.prevValue}
                {step.isIncreasing ? (
                  <Check size={16} />
                ) : (
                  <span className="text-xs">✕ · Reset</span>
                )}
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <MetricCard
              label="Current streak"
              value={`${step.streak} / ${scenario.k}`}
              accent="cyan"
            />
            <MetricCard
              label="Windows found"
              value={step.totalCount}
              accent="emerald"
            />
          </div>
        </div>

        <div className="mt-3 rounded-xl border border-line bg-[#0b1220] p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Discovered windows
            </span>
            <span className="font-mono text-[11px] text-slate-600">
              {step.discoveredWindows.length} total
            </span>
          </div>
          {step.discoveredWindows.length ? (
            <div className="flex flex-wrap gap-2">
              {step.discoveredWindows.map((window, index) => (
                <span
                  key={`${index}-${window.join("-")}`}
                  className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-xs text-emerald-200"
                >
                  [{window.join(", ")}]
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-600">
              Valid windows will appear as the streak reaches k.
            </p>
          )}
        </div>

        <div className="mt-3 rounded-xl border border-cyan/15 bg-cyan/[0.04] p-4">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan/70">
            <Sparkles size={13} />
            What happens at index {step.index}
          </div>
          <p className="text-sm leading-6 text-slate-300">{step.explanation}</p>
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStepIndex((current) => Math.max(0, current - 1))}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ArrowLeft size={14} /> Prev
            </button>
            <button
              type="button"
              onClick={() => setStepIndex(0)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-slate-500 hover:bg-slate-800 hover:text-slate-200"
            >
              <RotateCcw size={13} /> Reset
            </button>
            <button
              type="button"
              onClick={() =>
                setStepIndex((current) =>
                  Math.min(steps.length - 1, current + 1),
                )
              }
              disabled={stepIndex === steps.length - 1}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan/30 bg-cyan/10 px-3 py-2 text-xs font-semibold text-cyan transition hover:bg-cyan/15 disabled:cursor-not-allowed disabled:opacity-35"
            >
              Next <ArrowRight size={14} />
            </button>
          </div>

          <div className="flex items-center gap-2" aria-label="Jump to step">
            <span className="mr-1 text-xs text-slate-500">
              Step {stepIndex + 1} of {steps.length}
            </span>
            {steps.map((item, index) => (
              <button
                key={item.index}
                type="button"
                onClick={() => setStepIndex(index)}
                aria-label={`Go to step ${index + 1}`}
                aria-current={index === stepIndex ? "step" : undefined}
                className={`h-2.5 w-2.5 rounded-full transition-all ${
                  index === stepIndex
                    ? "scale-125 bg-cyan shadow-[0_0_10px_rgba(89,217,239,0.55)]"
                    : index < stepIndex
                      ? "bg-cyan/40 hover:bg-cyan/70"
                      : "bg-slate-700 hover:bg-slate-500"
                }`}
              />
            ))}
          </div>
        </div>
        <p className="mt-3 text-center text-[10px] text-slate-600">
          Tip: use the ← and → arrow keys to step through the array.
        </p>
      </div>
    </section>
  );
}

function MetricCard({ label, value, accent }) {
  const accentClass =
    accent === "emerald" ? "text-emerald-300" : "text-cyan";

  return (
    <div className="rounded-xl border border-line bg-[#0b1220] p-3.5">
      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </div>
      <div className={`mt-2 font-mono text-lg font-semibold ${accentClass}`}>
        {value}
      </div>
    </div>
  );
}
