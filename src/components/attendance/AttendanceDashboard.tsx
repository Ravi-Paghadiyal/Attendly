"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2 } from "lucide-react";
import { getOverallMetrics } from "@/lib/attendance";
import { getDemoAttendanceRecords } from "@/lib/demo-data";
import { AttendanceMatrix } from "./AttendanceMatrix";
import { OverallSummaryCard } from "./OverallSummaryCard";
import { SimulatorPanel } from "./SimulatorPanel";
import { StudentHeader } from "./StudentHeader";
import type {
  AttendanceRecord,
  StudentProfile,
  StudentSessionProfile,
  SubjectMetadata,
} from "@/types/attendance";

interface AttendanceDashboardProps {
  initialDemoMode: boolean;
  initialProfile?: StudentSessionProfile;
  initialRecords?: AttendanceRecord[];
}

export function AttendanceDashboard({
  initialDemoMode,
  initialProfile,
  initialRecords = [],
}: AttendanceDashboardProps) {
  const router = useRouter();

  const [isDemo] = useState(initialDemoMode);
  const [studentName, setStudentName] = useState(
    initialProfile?.name ?? "Student"
  );
  const [studentSubtitle, setStudentSubtitle] = useState<string | undefined>(
    initialProfile?.enrollment || initialProfile?.email
  );
  const [subjects, setSubjects] = useState<SubjectMetadata[]>(
    initialProfile?.subjects ?? []
  );
  const [records, setRecords] = useState<AttendanceRecord[]>(initialRecords);
  const [showEmptySubjects, setShowEmptySubjects] = useState(false);

  const [isLoading, setIsLoading] = useState(!initialDemoMode);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<Record<string, unknown> | null>(
    null
  );
  const [warnings, setWarnings] = useState<string[]>([]);

  const fetchLiveAttendance = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    setDebugInfo(null);
    setWarnings([]);

    try {
      const response = await fetch("/api/proxy/attendance", {
        method: "GET",
        cache: "no-store",
      });

      if (response.status === 401) {
        router.push("/login");
        router.refresh();
        return;
      }

      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        setFetchError(
          payload?.error || "Failed to load attendance from college portal."
        );
        if (payload?.debug && typeof payload.debug === "object") {
          setDebugInfo(payload.debug as Record<string, unknown>);
        }
        return;
      }

      const student = payload?.student as StudentProfile | undefined;
      if (student?.name) {
        setStudentName(student.name);
      }
      const subtitle = student?.enrollment || student?.email;
      if (subtitle) {
        setStudentSubtitle(subtitle);
      }

      const discoveredSubjects: SubjectMetadata[] = Array.isArray(
        payload?.subjects
      )
        ? payload.subjects
        : [];
      const fetchedRecords: AttendanceRecord[] = Array.isArray(payload?.records)
        ? payload.records
        : [];
      const fetchedWarnings: string[] = Array.isArray(payload?.warnings)
        ? payload.warnings
        : [];

      setSubjects(discoveredSubjects);
      setRecords(fetchedRecords);
      setWarnings(fetchedWarnings);
    } catch {
      setFetchError("Network error while contacting attendance proxy.");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (isDemo) return;
    void fetchLiveAttendance();
  }, [isDemo, fetchLiveAttendance]);

  const { visibleSubjects, emptySubjectsCount } = useMemo(() => {
    const activeIds = new Set(records.map((r) => r.subjectId));
    const nonEmpty = subjects.filter((s) => activeIds.has(s.id));
    const emptyCount = subjects.length - nonEmpty.length;
    return {
      visibleSubjects: showEmptySubjects ? subjects : nonEmpty,
      emptySubjectsCount: emptyCount,
    };
  }, [subjects, records, showEmptySubjects]);

  const subjectIds = useMemo(() => subjects.map((s) => s.id), [subjects]);

  const { actual: overallMetrics } = useMemo(
    () => getOverallMetrics(subjectIds, records, [], false),
    [subjectIds, records]
  );

  function handleRefresh() {
    if (isDemo) {
      setRecords(getDemoAttendanceRecords());
      return;
    }
    void fetchLiveAttendance();
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/proxy/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-5xl space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-8">
        {/* Box 1: Student Header Card */}
        <StudentHeader
          studentName={studentName}
          studentSubtitle={studentSubtitle}
          isDemo={isDemo}
          onRefresh={handleRefresh}
          onLogout={handleLogout}
          isRefreshing={isLoading}
          isLoggingOut={isLoggingOut}
        />

        {fetchError && (
          <div
            role="alert"
            className="theme-card theme-mono bg-[var(--danger-bg)] px-4 py-3 text-xs font-bold text-[var(--danger-text)]"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p>{fetchError}</p>
                {debugInfo && (
                  <pre className="theme-box mt-2 overflow-x-auto bg-[var(--bg-surface)] p-2.5 text-[11px] font-normal text-[var(--text-primary)]">
                    {JSON.stringify(debugInfo, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          </div>
        )}

        {warnings.length > 0 && (
          <div
            role="alert"
            className="theme-card theme-mono bg-[var(--accent-bg)] px-4 py-3 text-xs text-[var(--accent-text)]"
          >
            <p className="font-bold uppercase">
              Some subjects could not be synced:
            </p>
            <ul className="mt-1 list-disc pl-4">
              {warnings.map((warn, i) => (
                <li key={i}>{warn}</li>
              ))}
            </ul>
          </div>
        )}

        {isLoading && subjects.length === 0 ? (
          <div className="theme-card flex flex-col items-center justify-center px-6 py-16">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--text-primary)]" />
            <p className="theme-mono mt-3 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Syncing enrolled subjects &amp; attendance...
            </p>
            <p className="theme-mono mt-1 text-[11px] text-[var(--text-muted)]">
              Discovering courses automatically from your portal session.
            </p>
          </div>
        ) : (
          <>
            {/* Box 2: Overall Attendance Summary Card */}
            <OverallSummaryCard overall={overallMetrics} />

            {/* Box 3: Attendance Matrix Table Card */}
            <AttendanceMatrix
              subjects={visibleSubjects}
              records={records}
              emptySubjectsCount={emptySubjectsCount}
              showEmptySubjects={showEmptySubjects}
              onToggleEmptySubjects={() =>
                setShowEmptySubjects((prev) => !prev)
              }
            />

            {/* Box 4: Attendance Simulator Card */}
            <SimulatorPanel subjects={visibleSubjects} records={records} />
          </>
        )}
      </div>
    </main>
  );
}
