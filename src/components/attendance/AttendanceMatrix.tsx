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
    if (visibleDates.length === 0) return "0 DAYS";
    const newest = formatMatrixDateParts(visibleDates[0]).dayMonth;
    const oldest = formatMatrixDateParts(
      visibleDates[visibleDates.length - 1]
    ).dayMonth;
    return visibleDates.length === 1
      ? newest.toUpperCase()
      : `${oldest.toUpperCase()} – ${newest.toUpperCase()}`;
  }, [visibleDates]);

  if (subjects.length === 0 && emptySubjectsCount === 0) {
    return null;
  }

  return (
    <section
      aria-label="Attendance matrix"
      className="theme-card overflow-hidden"
    >
      <div
        className="flex flex-col gap-2.5 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        style={{ borderBottom: "var(--border-width) solid var(--border-color)" }}
      >
        <div>
          <h2 className="theme-heading text-sm font-black tracking-tight text-[var(--text-primary)]">
            Attendance Matrix
          </h2>
          <p className="theme-mono text-[11px] text-[var(--text-muted)]">
            Tap or hover any badge for topic &amp; IST time.
          </p>
        </div>

        <div className="theme-mono flex flex-wrap items-center gap-2 text-[11px] font-bold text-[var(--text-primary)]">
          <span
            className="theme-pill inline-flex items-center gap-1 px-2 py-0.5"
            style={{
              backgroundColor: "var(--safe-soft-bg)",
              color: "var(--safe-text)",
            }}
          >
            <span aria-hidden="true">🅿️</span> PRESENT
          </span>
          <span
            className="theme-pill inline-flex items-center gap-1 px-2 py-0.5"
            style={{
              backgroundColor: "var(--danger-soft-bg)",
              color: "var(--danger-text)",
            }}
          >
            <span aria-hidden="true">🆎</span> ABSENT
          </span>
          <span className="theme-pill inline-flex items-center gap-1 bg-[var(--bg-muted)] px-2 py-0.5 text-[var(--text-muted)]">
            <span>—</span> NONE
          </span>

          {emptySubjectsCount > 0 && onToggleEmptySubjects && (
            <button
              type="button"
              onClick={onToggleEmptySubjects}
              style={{
                backgroundColor: showEmptySubjects
                  ? "var(--accent-bg)"
                  : "var(--bg-surface)",
                color: showEmptySubjects
                  ? "var(--accent-text)"
                  : "var(--text-primary)",
              }}
              className="theme-btn theme-mono inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold uppercase"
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
        <div
          className="flex flex-col gap-3 bg-[var(--bg-muted)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          style={{ borderBottom: "var(--border-width) solid var(--border-color)" }}
        >
          {/* Date-wise filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <label
                htmlFor="matrix-from-date"
                className="theme-mono text-[11px] font-bold uppercase text-[var(--text-primary)]"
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
                className="theme-input theme-mono h-8 px-2 text-xs font-bold tabular-nums"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <label
                htmlFor="matrix-to-date"
                className="theme-mono text-[11px] font-bold uppercase text-[var(--text-primary)]"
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
                className="theme-input theme-mono h-8 px-2 text-xs font-bold tabular-nums"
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
                style={{
                  backgroundColor: "var(--danger-bg)",
                  color: "var(--danger-text)",
                }}
                className="theme-btn theme-mono inline-flex h-8 cursor-pointer items-center gap-1 px-2.5 text-xs font-bold uppercase"
              >
                <X className="h-3.5 w-3.5" />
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
              className="theme-btn inline-flex h-8 w-8 cursor-pointer items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="theme-box theme-mono min-w-[144px] bg-[var(--bg-surface)] px-2.5 py-1 text-center text-xs font-bold text-[var(--text-primary)] tabular-nums">
              {rangeLabel}{" "}
              <span className="text-[var(--text-muted)]">
                [{safePageIndex + 1}/{totalPages}]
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
              className="theme-btn inline-flex h-8 w-8 cursor-pointer items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {subjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <Calendar className="h-6 w-6 text-[var(--text-muted)]" />
          <p className="theme-mono mt-2 text-xs font-bold uppercase text-[var(--text-primary)]">
            All {emptySubjectsCount} subjects have no recorded lectures yet
          </p>
          {onToggleEmptySubjects && (
            <button
              type="button"
              onClick={onToggleEmptySubjects}
              style={{
                backgroundColor: "var(--accent-bg)",
                color: "var(--accent-text)",
              }}
              className="theme-btn theme-mono mt-3 cursor-pointer px-3 py-1.5 text-xs font-bold uppercase"
            >
              Show empty subjects ({emptySubjectsCount})
            </button>
          )}
        </div>
      ) : sortedDates.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <Calendar className="h-6 w-6 text-[var(--text-muted)]" />
          <p className="theme-mono mt-2 text-xs font-bold uppercase text-[var(--text-primary)]">
            No attendance records found
          </p>
          <p className="theme-mono mt-1 text-xs text-[var(--text-muted)]">
            Lectures will appear here once recorded on the portal.
          </p>
        </div>
      ) : visibleDates.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
          <Calendar className="h-6 w-6 text-[var(--text-muted)]" />
          <p className="theme-mono mt-2 text-xs font-bold uppercase text-[var(--text-primary)]">
            No lectures in selected date range
          </p>
          <p className="theme-mono mt-1 text-xs text-[var(--text-muted)]">
            Adjust the date filter or clear it to view all recorded days.
          </p>
          <button
            type="button"
            onClick={() => {
              setFromDate("");
              setToDate("");
              setPageIndex(0);
            }}
            style={{
              backgroundColor: "var(--accent-bg)",
              color: "var(--accent-text)",
            }}
            className="theme-btn theme-mono mt-3 cursor-pointer px-3 py-1.5 text-xs font-bold uppercase"
          >
            Clear date filter
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr
                className="bg-[var(--bg-table-head)]"
                style={{
                  borderBottom: "var(--border-width) solid var(--border-color)",
                }}
              >
                <th
                  scope="col"
                  className="theme-mono sticky left-0 z-10 min-w-[144px] bg-[var(--bg-table-head)] px-3 py-2.5 text-[11px] font-black uppercase tracking-wider text-[var(--text-primary)] sm:min-w-[196px] sm:px-4"
                  style={{
                    borderRight: "var(--border-width) solid var(--border-color)",
                  }}
                >
                  Subject
                </th>
                {visibleDates.map((dateStr) => {
                  const { dayMonth, weekday } = formatMatrixDateParts(dateStr);
                  return (
                    <th
                      key={dateStr}
                      scope="col"
                      className="min-w-[68px] px-2 py-2.5 text-center whitespace-nowrap tabular-nums last:border-r-0 sm:min-w-[78px] sm:px-3"
                      style={{
                        borderRight: "1px solid var(--border-subtle)",
                      }}
                    >
                      <div className="theme-mono text-xs font-black uppercase text-[var(--text-primary)]">
                        {dayMonth}
                      </div>
                      {weekday && (
                        <div className="theme-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
                          {weekday}
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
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
                    className="group transition-colors hover:bg-[var(--bg-hover)]"
                    style={{
                      borderBottom: "1px solid var(--border-subtle)",
                    }}
                  >
                    <th
                      scope="row"
                      className="sticky left-0 z-10 max-w-[170px] bg-[var(--bg-surface)] px-3 py-2.5 text-left group-hover:bg-[var(--bg-hover)] sm:max-w-[225px] sm:px-4"
                      style={{
                        borderRight:
                          "var(--border-width) solid var(--border-color)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="theme-mono truncate text-xs font-black uppercase text-[var(--text-primary)]">
                          {subject.code}
                        </span>
                        <span
                          className="theme-pill theme-mono shrink-0 px-1.5 py-0.5 text-[10px] font-black tabular-nums"
                          style={{
                            backgroundColor:
                              metrics.total === 0
                                ? "var(--bg-muted)"
                                : metrics.isSafe
                                  ? "var(--safe-bg)"
                                  : "var(--danger-bg)",
                            color:
                              metrics.total === 0
                                ? "var(--text-muted)"
                                : metrics.isSafe
                                  ? "var(--safe-text)"
                                  : "var(--danger-text)",
                          }}
                        >
                          {metrics.total === 0
                            ? "—"
                            : `${metrics.percentage.toFixed(0)}%`}
                        </span>
                      </div>
                      <div
                        className="mt-1 truncate text-[11px] font-medium text-[var(--text-muted)]"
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
                          className="px-2 py-2 text-center align-middle last:border-r-0 sm:px-3"
                          style={{
                            borderRight: "1px solid var(--border-subtle)",
                          }}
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
                            <span className="theme-mono text-sm font-bold text-[var(--text-faint)] select-none">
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
