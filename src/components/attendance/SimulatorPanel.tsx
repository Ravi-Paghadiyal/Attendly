"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Minus, Plus, RotateCcw, Sliders } from "lucide-react";
import { calculateMetrics } from "@/lib/attendance";
import type { AttendanceRecord, SubjectMetadata } from "@/types/attendance";

interface SimulatorPanelProps {
  subjects: SubjectMetadata[];
  records: AttendanceRecord[];
}

interface PlanCounts {
  attend: number;
  skip: number;
}

const MAX_SLIDER_COUNT = 30;

export function SimulatorPanel({ subjects, records }: SimulatorPanelProps) {
  const [selectedScope, setSelectedScope] = useState<string>("overall");
  const [plansByScope, setPlansByScope] = useState<Record<string, PlanCounts>>(
    {}
  );

  const effectiveScope =
    selectedScope === "overall" ||
    subjects.some((s) => s.id === selectedScope)
      ? selectedScope
      : "overall";

  const currentPlan = useMemo(
    () => plansByScope[effectiveScope] ?? { attend: 0, skip: 0 },
    [plansByScope, effectiveScope]
  );

  const { actual, projected } = useMemo(() => {
    const allowedIds = new Set(subjects.map((s) => s.id));
    const scopedRecords =
      effectiveScope === "overall"
        ? records.filter((r) => allowedIds.has(r.subjectId))
        : records.filter((r) => r.subjectId === effectiveScope);

    const actualPresent = scopedRecords.reduce(
      (sum, r) => sum + (r.isPresent ? 1 : 0),
      0
    );
    const actualTotal = scopedRecords.length;

    const actualMetrics = calculateMetrics(actualPresent, actualTotal);
    const projectedMetrics = calculateMetrics(
      actualPresent + currentPlan.attend,
      actualTotal + currentPlan.attend + currentPlan.skip
    );

    return { actual: actualMetrics, projected: projectedMetrics };
  }, [subjects, records, effectiveScope, currentPlan]);

  function updatePlan(nextAttend: number, nextSkip: number) {
    const attend = Math.max(0, nextAttend);
    const skip = Math.max(0, nextSkip);
    setPlansByScope((prev) => ({
      ...prev,
      [effectiveScope]: { attend, skip },
    }));
  }

  function handleReset() {
    setPlansByScope((prev) => {
      const next = { ...prev };
      delete next[effectiveScope];
      return next;
    });
  }

  const hasChanges = currentPlan.attend > 0 || currentPlan.skip > 0;
  const projectedPctColor =
    projected.total === 0
      ? "text-slate-700"
      : projected.isSafe
        ? "text-emerald-600"
        : "text-rose-600";

  const goalBadgeClass =
    projected.total === 0
      ? "border-slate-200 bg-slate-50 text-slate-600"
      : projected.isSafe
        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
        : "border-rose-200 bg-rose-50 text-rose-700";

  const guidanceText =
    projected.total === 0
      ? "Add lectures to preview your projected standing"
      : projected.isSafe
        ? `You can skip ${projected.safeToSkip} more ${
            projected.safeToSkip === 1 ? "class" : "classes"
          }`
        : `Attend next ${projected.classesNeeded} ${
            projected.classesNeeded === 1 ? "class" : "classes"
          } to reach 75%`;

  return (
    <section
      aria-label="Attendance simulator"
      className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
            <Sliders className="h-3.5 w-3.5 text-slate-700" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-slate-900">
              Attendance Simulator
            </h2>
            <p className="text-xs text-slate-500">
              Simulate upcoming classes to stay above the 75% goal.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          disabled={!hasChanges}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Scope Selector & Quick Action Buttons */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <label htmlFor="simulator-scope" className="sr-only">
          Select subject or overall
        </label>
        <select
          id="simulator-scope"
          value={effectiveScope}
          onChange={(e) => setSelectedScope(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/5 sm:flex-1"
        >
          <option value="overall">Overall (All Subjects)</option>
          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.code} — {subject.name}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
          <button
            type="button"
            onClick={() => updatePlan(currentPlan.attend + 1, currentPlan.skip)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
          >
            <span>+ 🅿️ Attend Next</span>
          </button>

          <button
            type="button"
            onClick={() => updatePlan(currentPlan.attend, currentPlan.skip + 1)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100"
          >
            <span>+ 🆎 Skip Next</span>
          </button>
        </div>
      </div>

      {/* Sliders / Counters */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              🅿️ Planned Attend
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Decrease planned attended classes"
                onClick={() =>
                  updatePlan(currentPlan.attend - 1, currentPlan.skip)
                }
                disabled={currentPlan.attend <= 0}
                className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="min-w-[24px] text-center text-xs font-semibold text-emerald-700 tabular-nums">
                {currentPlan.attend}
              </span>
              <button
                type="button"
                aria-label="Increase planned attended classes"
                onClick={() =>
                  updatePlan(currentPlan.attend + 1, currentPlan.skip)
                }
                className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={MAX_SLIDER_COUNT}
            value={Math.min(MAX_SLIDER_COUNT, currentPlan.attend)}
            onChange={(e) =>
              updatePlan(Number(e.target.value), currentPlan.skip)
            }
            aria-label="Planned attended lectures slider"
            className="mt-2.5 h-1.5 w-full cursor-pointer accent-emerald-600"
          />
        </div>

        <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              🆎 Planned Skip
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Decrease planned skipped classes"
                onClick={() =>
                  updatePlan(currentPlan.attend, currentPlan.skip - 1)
                }
                disabled={currentPlan.skip <= 0}
                className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="min-w-[24px] text-center text-xs font-semibold text-rose-700 tabular-nums">
                {currentPlan.skip}
              </span>
              <button
                type="button"
                aria-label="Increase planned skipped classes"
                onClick={() =>
                  updatePlan(currentPlan.attend, currentPlan.skip + 1)
                }
                className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={MAX_SLIDER_COUNT}
            value={Math.min(MAX_SLIDER_COUNT, currentPlan.skip)}
            onChange={(e) =>
              updatePlan(currentPlan.attend, Number(e.target.value))
            }
            aria-label="Planned skipped lectures slider"
            className="mt-2.5 h-1.5 w-full cursor-pointer accent-rose-600"
          />
        </div>
      </div>

      {/* Projection Result Banner */}
      <div className="mt-4 flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 tabular-nums">
            <span className="text-sm font-semibold text-slate-500">
              {actual.total === 0 ? "—" : `${actual.percentage.toFixed(1)}%`}
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400" />
            <span className={`text-xl font-bold ${projectedPctColor}`}>
              {projected.total === 0
                ? "—"
                : `${projected.percentage.toFixed(1)}%`}
            </span>
            <span className="text-xs text-slate-500">
              ({projected.present}/{projected.total})
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-slate-700">
            {guidanceText}
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center self-start rounded-full border px-2.5 py-1 text-xs font-medium sm:self-auto ${goalBadgeClass}`}
        >
          {projected.total === 0
            ? "No classes"
            : projected.isSafe
              ? "Stays >= 75%"
              : "Drops below 75%"}
        </span>
      </div>
    </section>
  );
}
