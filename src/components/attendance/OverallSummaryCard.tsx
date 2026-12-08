"use client";

import type { AttendanceMetrics } from "@/types/attendance";

interface OverallSummaryCardProps {
  overall: AttendanceMetrics;
}

export function OverallSummaryCard({ overall }: OverallSummaryCardProps) {
  const absentCount = Math.max(0, overall.total - overall.present);

  const overallBg =
    overall.total === 0
      ? "var(--bg-muted)"
      : overall.isSafe
        ? "var(--safe-bg)"
        : "var(--danger-bg)";

  const overallText =
    overall.total === 0
      ? "var(--text-primary)"
      : overall.isSafe
        ? "var(--safe-text)"
        : "var(--danger-text)";

  const badgeBg =
    overall.total === 0
      ? "var(--bg-surface)"
      : overall.isSafe
        ? "var(--safe-badge-bg)"
        : "var(--danger-badge-bg)";

  const badgeText =
    overall.total === 0
      ? "var(--text-primary)"
      : overall.isSafe
        ? "var(--safe-badge-text)"
        : "var(--danger-badge-text)";

  const statusLabel =
    overall.total === 0 ? "NO DATA" : overall.isSafe ? "SAFE" : "BELOW 75%";

  return (
    <section aria-label="Overall attendance summary" className="theme-card p-4 sm:p-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        <div
          className="theme-box p-3"
          style={{ backgroundColor: overallBg, color: overallText }}
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="theme-mono text-[11px] font-bold uppercase tracking-wider">
              Overall
            </span>
            <span
              className="theme-pill theme-mono inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ backgroundColor: badgeBg, color: badgeText }}
            >
              {statusLabel}
            </span>
          </div>
          <p className="theme-mono mt-2 text-2xl font-black tracking-tight tabular-nums sm:text-3xl">
            {overall.total === 0 ? "—" : `${overall.percentage.toFixed(1)}%`}
          </p>
        </div>

        <div className="theme-box p-3">
          <span className="theme-mono block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Total Lectures
          </span>
          <p className="theme-mono mt-2 text-2xl font-black tracking-tight text-[var(--text-primary)] tabular-nums sm:text-3xl">
            {overall.total}
          </p>
        </div>

        <div
          className="theme-box p-3"
          style={{
            backgroundColor: "var(--safe-soft-bg)",
            color: "var(--safe-text)",
          }}
        >
          <span className="theme-mono block text-[11px] font-bold uppercase tracking-wider">
            Present
          </span>
          <p className="theme-mono mt-2 text-2xl font-black tracking-tight tabular-nums sm:text-3xl">
            {overall.present}
          </p>
        </div>

        <div
          className="theme-box p-3"
          style={{
            backgroundColor: "var(--danger-soft-bg)",
            color: "var(--danger-text)",
          }}
        >
          <span className="theme-mono block text-[11px] font-bold uppercase tracking-wider">
            Absent
          </span>
          <p className="theme-mono mt-2 text-2xl font-black tracking-tight tabular-nums sm:text-3xl">
            {absentCount}
          </p>
        </div>
      </div>
    </section>
  );
}
