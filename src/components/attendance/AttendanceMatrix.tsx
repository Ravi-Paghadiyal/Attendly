"use client";

import { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Eye, EyeOff, X } from "lucide-react";
import { calculateMetrics } from "@/lib/attendance";
import { formatMatrixDateParts } from "@/lib/timezone";
import { StatusBadgeTooltip } from "./StatusBadgeTooltip";
import type { AttendanceRecord, SubjectMetadata } from "@/types/attendance";

const DATES_PER_PAGE = 10;

interface AttendanceMatrixProps {
  subjects: SubjectMetadata[];
  records: AttendanceRecord[];
  emptySubjectsCount?: number;
  showEmptySubjects?: boolean;
  onToggleEmptySubjects?: () => void;
}

export function AttendanceMatrix({
  subjects,
  records,
  emptySubjectsCount = 0,
  showEmptySubjects = false,
  onToggleEmptySubjects,
}: AttendanceMatrixProps) {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [pageIndex, setPageIndex] = useState(0);

  const { sortedDates, matrix, subjectStats } = useMemo(() => {
    const grouped = new Map<string, Map<string, AttendanceRecord[]>>();
    const dateSet = new Set<string>();
    const counts = new Map<string, { present: number; total: number }>();

    for (const record of records) {
      dateSet.add(record.date);

      let byDate = grouped.get(record.subjectId);
      if (!byDate) {
        byDate = new Map<string, AttendanceRecord[]>();
        grouped.set(record.subjectId, byDate);
      }

      const existing = byDate.get(record.date);
      if (existing) {
        existing.push(record);
      } else {
        byDate.set(record.date, [record]);
      }

      const stat = counts.get(record.subjectId) ?? { present: 0, total: 0 };
      stat.total += 1;
      if (record.isPresent) stat.present += 1;
      counts.set(record.subjectId, stat);
    }

    for (const byDate of grouped.values()) {
      for (const cellRecords of byDate.values()) {
        cellRecords.sort((a, b) => a.from.localeCompare(b.from));
      }
    }

    const dates = Array.from(dateSet).sort((a, b) => b.localeCompare(a));
    return { sortedDates: dates, matrix: grouped, subjectStats: counts };
  }, [records]);

  const newestAvailableDate = sortedDates[0] ?? "";
  const oldestAvailableDate = sortedDates[sortedDates.length - 1] ?? "";

  const filteredDates = useMemo(() => {
    if (!fromDate && !toDate) return sortedDates;

    let effectiveFrom = fromDate;
    let effectiveTo = toDate;
    if (effectiveFrom && effectiveTo && effectiveFrom > effectiveTo) {
      [effectiveFrom, effectiveTo] = [effectiveTo, effectiveFrom];
    }

    return sortedDates.filter((dateStr) => {
      if (effectiveFrom && dateStr < effectiveFrom) return false;
      if (effectiveTo && dateStr > effectiveTo) return false;
      return true;
    });
  }, [sortedDates, fromDate, toDate]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDates.length / DATES_PER_PAGE)
  );
  const safePageIndex = Math.min(pageIndex, totalPages - 1);

  const visibleDates = useMemo(() => {
    const start = safePageIndex * DATES_PER_PAGE;
    return filteredDates.slice(start, start + DATES_PER_PAGE);
  }, [filteredDates, safePageIndex]);

  const hasDateFilter = Boolean(fromDate || toDate);

  const rangeLabel = useMemo(() => {
    if (visibleDates.length === 0) return "0 days";
    const newest = formatMatrixDateParts(visibleDates[0]).dayMonth;
    const oldest = formatMatrixDateParts(
      visibleDates[visibleDates.length - 1]
    ).dayMonth;
    return visibleDates.length === 1 ? newest : `${oldest} – ${newest}`;
  }, [visibleDates]);

  if (subjects.length === 0 && emptySubjectsCount === 0) {
    return null;
  }

  return (
    <section
      aria-label="Attendance matrix"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <div className="flex flex-col gap-2 border-b border-slate-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-slate-900">
            Attendance Matrix
          </h2>
          <p className="text-xs text-slate-500">
            Tap or hover any badge for topic &amp; IST time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <span aria-hidden="true">🅿️</span> Present
          </span>
          <span className="inline-flex items-center gap-1">
            <span aria-hidden="true">🆎</span> Absent
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="text-slate-400">—</span> No lecture
          </span>
          {emptySubjectsCount > 0 && onToggleEmptySubjects && (
            <button
              type="button"
              onClick={onToggleEmptySubjects}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                showEmptySubjects
                  ? "border-slate-300 bg-slate-100 text-slate-800"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {showEmptySubjects ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>
                {showEmptySubjects ? "Hide" : "Show"} empty ({emptySubjectsCount})
              </span>
            </button>
          )}
        </div>
      </div>

      {sortedDates.length > 0 && (
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          {/* Date-wise filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <label
                htmlFor="matrix-from-date"
                className="text-[11px] font-medium text-slate-500"
              >
                From
              </label>
              <input
                id="matrix-from-date"
                type="date"
                value={fromDate}
                min={oldestAvailableDate}
                max={newestAvailableDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPageIndex(0);
                }}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-800 tabular-nums focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/5"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <label
                htmlFor="matrix-to-date"
                className="text-[11px] font-medium text-slate-500"
              >
                To
              </label>
              <input
                id="matrix-to-date"
                type="date"
                value={toDate}
                min={oldestAvailableDate}
                max={newestAvailableDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPageIndex(0);
                }}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-800 tabular-nums focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/5"
              />
            </div>

            {hasDateFilter && (
              <button
                type="button"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                  setPageIndex(0);
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>

          {/* 10-day window navigation arrows */}
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => setPageIndex(Math.max(0, safePageIndex - 1))}
              disabled={safePageIndex === 0}
              aria-label="Newer 10 days"
              title="Newer 10 days"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="min-w-[132px] text-center text-xs font-medium text-slate-600 tabular-nums">
              {rangeLabel}{" "}
              <span className="text-slate-400">
                ({safePageIndex + 1}/{totalPages})
              </span>
            </span>

            <button
              type="button"
              onClick={() =>
                setPageIndex(Math.min(totalPages - 1, safePageIndex + 1))
              }
              disabled={safePageIndex >= totalPages - 1}
              aria-label="Past 10 days"
              title="Past 10 days"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {subjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <Calendar className="h-6 w-6 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-700">
            All {emptySubjectsCount} subjects have no recorded lectures yet
          </p>
          {onToggleEmptySubjects && (
            <button
              type="button"
              onClick={onToggleEmptySubjects}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Show empty subjects ({emptySubjectsCount})
            </button>
          )}
        </div>
      ) : sortedDates.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <Calendar className="h-6 w-6 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-700">
            No attendance records found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Lectures will appear here once recorded on the portal.
          </p>
        </div>
      ) : visibleDates.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
          <Calendar className="h-6 w-6 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-700">
            No lectures in selected date range
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Adjust the date filter or clear it to view all recorded days.
          </p>
          <button
            type="button"
            onClick={() => {
              setFromDate("");
              setToDate("");
              setPageIndex(0);
            }}
            className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear date filter
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th
                  scope="col"
                  className="sticky left-0 z-10 min-w-[140px] border-r border-slate-200 bg-slate-50 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sm:min-w-[190px] sm:px-4"
                >
                  Subject
                </th>
                {visibleDates.map((dateStr) => {
                  const { dayMonth, weekday } = formatMatrixDateParts(dateStr);
                  return (
                    <th
                      key={dateStr}
                      scope="col"
                      className="min-w-[66px] px-2 py-2.5 text-center whitespace-nowrap tabular-nums sm:min-w-[76px] sm:px-3"
                    >
                      <div className="text-xs font-semibold text-slate-800">
                        {dayMonth}
                      </div>
                      {weekday && (
                        <div className="text-[11px] font-normal text-slate-400">
                          {weekday}
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {subjects.map((subject) => {
                const byDate = matrix.get(subject.id);
                const stat = subjectStats.get(subject.id) ?? {
                  present: 0,
                  total: 0,
                };
                const metrics = calculateMetrics(stat.present, stat.total);

                return (
                  <tr
                    key={subject.id}
                    className="group transition-colors hover:bg-slate-50/60"
                  >
                    <th
                      scope="row"
                      className="sticky left-0 z-10 max-w-[165px] border-r border-slate-200 bg-white px-3 py-2.5 text-left group-hover:bg-slate-50/90 sm:max-w-[220px] sm:px-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-slate-900">
                          {subject.code}
                        </span>
                        <span
                          className={`shrink-0 text-[11px] font-semibold tabular-nums ${
                            metrics.total === 0
                              ? "text-slate-400"
                              : metrics.isSafe
                                ? "text-emerald-600"
                                : "text-rose-600"
                          }`}
                        >
                          {metrics.total === 0
                            ? "—"
                            : `${metrics.percentage.toFixed(0)}%`}
                        </span>
                      </div>
                      <div
                        className="mt-0.5 truncate text-[11px] font-normal text-slate-500"
                        title={subject.name}
                      >
                        {subject.name}
                      </div>
                    </th>

                    {visibleDates.map((dateStr) => {
                      const cellRecords = byDate?.get(dateStr);
                      return (
                        <td
                          key={`${subject.id}-${dateStr}`}
                          className="px-2 py-2 text-center align-middle sm:px-3"
                        >
                          {cellRecords && cellRecords.length > 0 ? (
                            <div className="inline-flex flex-wrap items-center justify-center gap-1">
                              {cellRecords.map((record) => (
                                <StatusBadgeTooltip
                                  key={record.id}
                                  record={record}
                                  subjectCode={subject.code}
                                />
                              ))}
                            </div>
                          ) : (
                            <span className="text-sm text-slate-300 select-none">
                              —
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
