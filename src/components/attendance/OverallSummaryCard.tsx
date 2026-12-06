"use client";

import type { AttendanceMetrics } from "@/types/attendance";

interface OverallSummaryCardProps {
  overall: AttendanceMetrics;
}

export function OverallSummaryCard({ overall }: OverallSummaryCardProps) {
  const absentCount = Math.max(0, overall.total - overall.present);

  const overallColorClass =
    overall.total === 0
      ? "text-slate-700"
      : overall.isSafe
        ? "text-emerald-600"
        : "text-rose-600";

  const statusPillClass =
    overall.total === 0
      ? "border-slate-200 bg-slate-50 text-slate-600"
      : overall.isSafe
        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
        : "border-rose-200 bg-rose-50 text-rose-700";

  const statusLabel =
    overall.total === 0 ? "No data" : overall.isSafe ? "Safe" : "Below 75%";

  return (
    <section
      aria-label="Overall attendance summary"
      className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-medium text-slate-500">
              Overall
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusPillClass}`}
            >
              {statusLabel}
            </span>
          </div>
          <p
            className={`mt-1.5 text-2xl font-bold tracking-tight tabular-nums ${overallColorClass}`}
          >
            {overall.total === 0 ? "—" : `${overall.percentage.toFixed(1)}%`}
          </p>
        </div>

        <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
          <span className="block text-[11px] font-medium text-slate-500">
            Total Lectures
          </span>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {overall.total}
          </p>
        </div>

        <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
          <span className="block text-[11px] font-medium text-slate-500">
            Present
          </span>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-emerald-600 tabular-nums">
            {overall.present}
          </p>
        </div>

        <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
          <span className="block text-[11px] font-medium text-slate-500">
            Absent
          </span>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-rose-600 tabular-nums">
            {absentCount}
          </p>
        </div>
      </div>
    </section>
  );
}
