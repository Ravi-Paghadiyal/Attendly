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

  const projectionBannerBg =
    projected.total === 0
      ? "var(--bg-muted)"
      : projected.isSafe
        ? "var(--safe-soft-bg)"
        : "var(--danger-soft-bg)";

  const goalBadgeBg =
    projected.total === 0
      ? "var(--bg-surface)"
      : projected.isSafe
        ? "var(--safe-badge-bg)"
        : "var(--danger-badge-bg)";

  const goalBadgeText =
    projected.total === 0
      ? "var(--text-primary)"
      : projected.isSafe
        ? "var(--safe-badge-text)"
        : "var(--danger-badge-text)";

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
      className="theme-card p-4 sm:p-5"
    >
      <div
        className="flex items-start justify-between gap-3 pb-3.5"
        style={{ borderBottom: "var(--border-width) solid var(--border-color)" }}
      >
        <div className="flex items-start gap-2.5">
          <div
            className="theme-box mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center"
            style={{
              backgroundColor: "var(--accent-bg)",
              color: "var(--accent-text)",
            }}
          >
            <Sliders className="h-4 w-4" />
          </div>
          <div>
            <h2 className="theme-heading text-sm font-black tracking-tight text-[var(--text-primary)]">
              Attendance Simulator
            </h2>
            <p className="theme-mono text-[11px] text-[var(--text-muted)]">
              Simulate upcoming classes to stay above the 75% goal.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          disabled={!hasChanges}
          className="theme-btn theme-mono inline-flex shrink-0 cursor-pointer items-center gap-1.5 bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-bold uppercase text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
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
          className="theme-input theme-mono w-full px-3 py-2 text-xs font-bold sm:flex-1"
        >
          <option value="overall">OVERALL (ALL SUBJECTS)</option>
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
            style={{
              backgroundColor: "var(--safe-bg)",
              color: "var(--safe-text)",
            }}
            className="theme-btn theme-mono inline-flex cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold uppercase"
          >
            <span>+ 🅿️ Attend Next</span>
          </button>

          <button
            type="button"
            onClick={() => updatePlan(currentPlan.attend, currentPlan.skip + 1)}
            style={{
              backgroundColor: "var(--danger-bg)",
              color: "var(--danger-text)",
            }}
            className="theme-btn theme-mono inline-flex cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold uppercase"
          >
            <span>+ 🆎 Skip Next</span>
          </button>
        </div>
      </div>

      {/* Sliders / Counters */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="theme-box p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="theme-mono text-xs font-bold uppercase text-[var(--text-primary)]">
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
                className="theme-btn inline-flex h-7 w-7 cursor-pointer items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span
                className="theme-pill theme-mono min-w-[28px] px-1.5 py-0.5 text-center text-xs font-black tabular-nums"
                style={{
                  backgroundColor: "var(--safe-bg)",
                  color: "var(--safe-text)",
                }}
              >
                {currentPlan.attend}
              </span>
              <button
                type="button"
                aria-label="Increase planned attended classes"
                onClick={() =>
                  updatePlan(currentPlan.attend + 1, currentPlan.skip)
                }
                className="theme-btn inline-flex h-7 w-7 cursor-pointer items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)]"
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
            className="mt-3 h-2 w-full cursor-pointer accent-[var(--text-primary)]"
          />
        </div>

        <div className="theme-box p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="theme-mono text-xs font-bold uppercase text-[var(--text-primary)]">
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
                className="theme-btn inline-flex h-7 w-7 cursor-pointer items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span
                className="theme-pill theme-mono min-w-[28px] px-1.5 py-0.5 text-center text-xs font-black tabular-nums"
                style={{
                  backgroundColor: "var(--danger-bg)",
                  color: "var(--danger-text)",
                }}
              >
                {currentPlan.skip}
              </span>
              <button
                type="button"
                aria-label="Increase planned skipped classes"
                onClick={() =>
                  updatePlan(currentPlan.attend, currentPlan.skip + 1)
                }
                className="theme-btn inline-flex h-7 w-7 cursor-pointer items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)]"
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
            className="mt-3 h-2 w-full cursor-pointer accent-[var(--text-primary)]"
          />
        </div>
      </div>

      {/* Projection Result Banner */}
      <div
        className="theme-box mt-4 flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between"
        style={{ backgroundColor: projectionBannerBg }}
      >
        <div>
          <div className="theme-mono flex flex-wrap items-center gap-2 tabular-nums">
            <span className="text-sm font-bold text-[var(--text-muted)]">
              {actual.total === 0 ? "—" : `${actual.percentage.toFixed(1)}%`}
            </span>
            <ArrowRight className="h-4 w-4 text-[var(--text-primary)]" />
            <span
              className="text-2xl font-black"
              style={{
                color:
                  projected.total === 0
                    ? "var(--text-primary)"
                    : projected.isSafe
                      ? "var(--safe-text)"
                      : "var(--danger-text)",
              }}
            >
              {projected.total === 0
                ? "—"
                : `${projected.percentage.toFixed(1)}%`}
            </span>
            <span className="theme-pill bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-bold text-[var(--text-primary)]">
              {projected.present}/{projected.total}
            </span>
          </div>
          <p className="theme-mono mt-1.5 text-xs font-bold text-[var(--text-primary)]">
            {guidanceText}
          </p>
        </div>

        <span
          className="theme-pill theme-mono inline-flex shrink-0 items-center self-start px-2.5 py-1 text-xs font-bold uppercase tracking-wider sm:self-auto"
          style={{
            backgroundColor: goalBadgeBg,
            color: goalBadgeText,
          }}
        >
          {projected.total === 0
            ? "NO CLASSES"
            : projected.isSafe
              ? "STAYS >= 75%"
              : "DROPS BELOW 75%"}
        </span>
      </div>
    </section>
  );
}
