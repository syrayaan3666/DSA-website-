import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
} from "lucide-react";

const scenarios = [
  {
    id: "standard",
    label: "Standard",
    description: "LeetCode Example 1",
    nums: [1, 3, 5, 4, 4, 6],
    expectedOutput: 10,
  },
  {
    id: "all-increasing",
    label: "All Increasing",
    description: "Triangular growth",
    nums: [1, 2, 3, 4, 5],
    expectedOutput: 15,
  },
  {
    id: "duplicates-drops",
    label: "Edge Case",
    description: "Duplicates & drops",
    nums: [5, 5, 3, 4, 4],
    expectedOutput: 6,
  },
];

export function buildSteps(nums) {
  let streak = 0;
  let streakStart = 0;
  let runningCount = 0;

  return nums.map((value, index) => {
    const prevValue = index > 0 ? nums[index - 1] : null;
    let status;
    let comparisonText;

    if (index === 0) {
      status = "start";
      streak = 1;
      streakStart = 0;
      comparisonText = "Start at index 0";
    } else if (value > prevValue) {
      status = "extend";
      streak += 1;
      comparisonText = `${value} > ${prevValue} (Extend)`;
    } else {
      streak = 1;
      streakStart = index;
      if (value === prevValue) {
        status = "reset-equal";
        comparisonText = `${value} == ${prevValue} (Reset)`;
      } else {
        status = "reset-drop";
        comparisonText = `${value} < ${prevValue} (Reset)`;
      }
    }

    const addedSubarrays = Array.from({ length: streak }, (_, offset) => {
      const length = offset + 1;
      return `[${nums.slice(index - length + 1, index + 1).join(", ")}]`;
    });

    runningCount += streak;
    const explanation =
      index === 0
        ? `Start the increasing run at index 0. The single-element subarray [${value}] counts, so add 1 to the total.`
        : status === "extend"
          ? `${value} > ${prevValue}, so the run extends to length ${streak}. There are ${streak} increasing subarrays ending here; add ${streak} to the running total.`
          : status === "reset-equal"
            ? `${value} equals ${prevValue}, so strict increase stops and streak resets to 1. The single-element subarray [${value}] still counts; add 1.`
            : `${value} is less than ${prevValue}, so the run resets to 1. The single-element subarray [${value}] still counts; add 1.`;

    return {
      stepIndex: index,
      index,
      value,
      prevValue,
      status,
      comparisonText,
      streakStart,
      streak,
      addedSubarrays,
      runningCount,
      explanation,
    };
  });
}

export default function CountStrictlyIncreasingSubarraysVisualizer() {
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [stepIndex, setStepIndex] = useState(0);
  const scenario = scenarios.find((item) => item.id === scenarioId);
  const steps = useMemo(() => buildSteps(scenario.nums), [scenario]);
  const step = steps[stepIndex];
  const isFinalStep = stepIndex === steps.length - 1;

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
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

  const comparisonTone = {
    start: "border-cyan/20 bg-cyan/10 text-cyan",
    extend: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
    "reset-equal": "border-amber-500/20 bg-amber-500/10 text-amber-300",
    "reset-drop": "border-rose-500/20 bg-rose-500/10 text-rose-300",
  }[step.status];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900">
      <style>{`
        @keyframes subarray-chip-enter {
          from { opacity: 0; transform: translateY(4px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
      <div className="flex flex-col gap-4 border-b border-slate-700/80 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Sparkles size={16} className="text-cyan-300" />
            Count every increasing subarray
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Each step adds every valid subarray ending at the current index.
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
              aria-pressed={scenarioId === item.id}
              className={`rounded-lg border px-3 py-2 text-left text-xs transition-all duration-300 ease-out ${
                scenarioId === item.id
                  ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-200"
                  : "border-slate-700/80 bg-slate-950/60 text-slate-400 hover:border-slate-500 hover:text-slate-200"
              }`}
            >
              <span className="block font-medium">{item.label}</span>
              <span className="mt-0.5 block text-[10px] opacity-70">
                {item.description}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-slate-400">
            nums = [{scenario.nums.join(", ")}]
          </span>
          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
            Expected output: {scenario.expectedOutput}
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 pb-4 pt-5">
          <div
            className="mx-auto grid w-max gap-x-2"
            style={{
              gridTemplateColumns: `repeat(${scenario.nums.length}, minmax(3.5rem, 4.25rem))`,
              gridTemplateRows: "1.25rem 3.75rem 1.7rem 1.4rem 1rem",
            }}
          >
            {scenario.nums.map((value, index) => {
              const isActive = index === step.index;
              const isInStreak =
                index >= step.streakStart && index <= step.index;
              const isBreak =
                isActive &&
                (step.status === "reset-equal" || step.status === "reset-drop");

              return (
                <div key={`${index}-${value}`} className="contents">
                  <div
                    className={`flex items-center justify-center font-mono text-[11px] transition-all duration-300 ease-out ${
                      isActive ? "text-cyan-300" : "text-slate-500"
                    }`}
                    style={{ gridColumn: index + 1, gridRow: 1 }}
                  >
                    {index}
                  </div>
                  <div
                    className={`relative flex items-center justify-center rounded-lg border font-mono text-lg font-semibold transition-all duration-300 ease-out ${
                      isActive
                        ? "z-10 border-cyan-300 bg-emerald-400/10 text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.2)]"
                        : isInStreak
                          ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-100"
                          : "border-slate-700/80 bg-slate-900 text-slate-300"
                    } ${
                      isBreak
                        ? step.status === "reset-equal"
                          ? "before:absolute before:-left-1.5 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-amber-400 before:shadow-[0_0_10px_rgba(251,191,36,0.55)]"
                          : "before:absolute before:-left-1.5 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-rose-400 before:shadow-[0_0_10px_rgba(251,113,133,0.55)]"
                        : ""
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
                      <span className="rounded-full bg-cyan-300 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950 shadow-[0_0_14px_rgba(34,211,238,0.35)] transition-all duration-300 ease-out">
                        i
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            <div
              className="self-center rounded-b border-b-2 border-emerald-400/80 transition-all duration-300 ease-out"
              style={{
                gridColumn: `${step.streakStart + 1} / ${step.index + 2}`,
                gridRow: 4,
              }}
            />
            <span
              className="justify-self-center font-mono text-[10px] text-emerald-300 transition-all duration-300 ease-out"
              style={{
                gridColumn: `${step.streakStart + 1} / ${step.index + 2}`,
                gridRow: 5,
              }}
            >
              streak = {step.streak}
            </span>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-700/80 bg-slate-950/70 p-4">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Comparison check
            </div>
            <span
              className={`inline-flex rounded-full border px-3 py-1.5 font-mono text-xs ${comparisonTone}`}
            >
              {step.status === "extend" && <Check size={13} className="mr-1.5" />}
              {step.comparisonText}
            </span>
          </div>
          <div className="rounded-xl border border-slate-700/80 bg-slate-950/70 p-4">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Newly counted subarrays ending at i
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-1 font-mono text-[10px] font-semibold text-cyan-200">
                +{step.streak} added this step
              </span>
              {step.addedSubarrays.map((subarray, index) => (
                <span
                  key={`${step.index}-${subarray}`}
                  className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-all duration-300 ease-out ${
                    index === 0
                      ? "border-slate-600/80 bg-slate-800/80 text-slate-300"
                      : "border-emerald-500/20 bg-emerald-500/10 text-emerald-200"
                  }`}
                  style={{
                    animation: "subarray-chip-enter 220ms ease-out both",
                    animationDelay: `${index * 35}ms`,
                  }}
                >
                  {subarray}
                  <span className="ml-1.5 text-[9px] opacity-60">
                    {index === 0 ? "single" : "length " + (index + 1)}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard label="Pointer i" value={step.index} tone="cyan" />
          <MetricCard
            label="Current streak"
            value={step.streak}
            tone="emerald"
          />
          <MetricCard
            label="Added this step"
            value={`+${step.streak}`}
            tone="amber"
          />
          <MetricCard
            label="Running total"
            value={step.runningCount}
            note={isFinalStep ? `Expected ${scenario.expectedOutput}` : "count"}
            tone={
              isFinalStep && step.runningCount === scenario.expectedOutput
                ? "emerald"
                : "rose"
            }
          />
        </div>

        <div className="mt-3 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] p-4">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-300/80">
            <Sparkles size={13} />
            Step explanation
          </div>
          <p className="text-sm leading-6 text-slate-300">{step.explanation}</p>
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-slate-700/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStepIndex((current) => Math.max(0, current - 1))}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 px-3 py-2 text-xs font-medium text-slate-300 transition-all duration-300 ease-out hover:border-slate-500 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              type="button"
              onClick={() => setStepIndex(0)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 px-3 py-2 text-xs font-medium text-slate-400 transition-all duration-300 ease-out hover:border-slate-500 hover:bg-slate-800 hover:text-slate-200"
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
              disabled={isFinalStep}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-200 transition-all duration-300 ease-out hover:bg-cyan-400/15 disabled:cursor-not-allowed disabled:opacity-35"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>

          <div className="flex items-center gap-2" aria-label="Jump to step">
            <span className="mr-1 text-xs text-slate-400">
              Step {stepIndex + 1} of {steps.length}
            </span>
            {steps.map((item, index) => (
              <button
                key={item.stepIndex}
                type="button"
                onClick={() => setStepIndex(index)}
                aria-label={`Go to step ${index + 1}`}
                aria-current={index === stepIndex ? "step" : undefined}
                className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ease-out ${
                  index === stepIndex
                    ? "scale-125 bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.55)]"
                    : index < stepIndex
                      ? "bg-cyan-500/50 hover:bg-cyan-400"
                      : "bg-slate-700 hover:bg-slate-500"
                }`}
              />
            ))}
          </div>
        </div>
        <p className="mt-3 text-center text-[10px] text-slate-500">
          Tip: use the ← and → arrow keys to navigate between steps.
        </p>
      </div>
    </section>
  );
}

function MetricCard({ label, value, note, tone }) {
  const colors = {
    cyan: "text-cyan-300",
    emerald: "text-emerald-300",
    amber: "text-amber-300",
    rose: "text-rose-300",
  };

  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-950/70 p-3.5">
      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </div>
      <div className={`mt-2 font-mono text-lg font-semibold ${colors[tone]}`}>
        {value}
      </div>
      {note && (
        <div className="mt-0.5 text-[10px] text-slate-500">{note}</div>
      )}
    </div>
  );
}
