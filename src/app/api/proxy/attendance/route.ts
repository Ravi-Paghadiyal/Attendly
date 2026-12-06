import { NextRequest, NextResponse } from "next/server";
import {
  NextDataParseError,
  parseAttendanceDetailsPayload,
  parseCurrentUserFromHtml,
  type DiscoveredSubjectWithSemester,
} from "@/lib/next-data-parser";
import { formatUtcToIstDate, formatUtcToIstTime } from "@/lib/timezone";
import type {
  AttendanceRecord,
  StudentProfile,
  SubjectMetadata,
  UpstreamAttendanceItem,
} from "@/types/attendance";

const UPSTREAM_BASE_URL = "https://attendence-system-1910.vercel.app";
const UPSTREAM_DISCOVERY_PAGE_URL = `${UPSTREAM_BASE_URL}/students/current/attendances`;
const UPSTREAM_DETAILS_API_URL = `${UPSTREAM_BASE_URL}/api/attendances/details`;

export const dynamic = "force-dynamic";

function normalizeTopic(topic: string, isExtraTopic: boolean): string {
  const trimmed = topic.trim() || "Untitled Lecture";
  if (!isExtraTopic) return trimmed;
  return trimmed.endsWith("(Extra)") ? trimmed : `${trimmed} (Extra)`;
}

function buildErrorResponse(
  message: string,
  status: number,
  debug?: Record<string, unknown>
) {
  const isDev = process.env.NODE_ENV !== "production";
  return NextResponse.json(
    isDev && debug ? { error: message, debug } : { error: message },
    { status }
  );
}

function stripSemesterKey(subject: DiscoveredSubjectWithSemester): SubjectMetadata {
  return {
    id: subject.id,
    semesterSubject: subject.semesterSubject,
    code: subject.code,
    name: subject.name,
    courseId: subject.courseId,
    batchId: subject.batchId,
    divisionId: subject.divisionId,
    semesterSlug: subject.semesterSlug,
  };
}

export async function GET(request: NextRequest) {
  const collegeToken = request.cookies.get("college_token")?.value;
  if (!collegeToken) {
    return NextResponse.json(
      { error: "Unauthorized: missing college session token." },
      { status: 401 }
    );
  }

  const authHeaders = {
    Authorization: `Bearer ${collegeToken}`,
    Cookie: `token=${collegeToken}`,
  };

  try {
    // 1. Fetch student profile from __NEXT_DATA__ and enrolled subjects from /api/attendances/details in parallel
    const [htmlResponse, detailsResponse] = await Promise.all([
      fetch(UPSTREAM_DISCOVERY_PAGE_URL, {
        method: "GET",
        headers: {
          Cookie: `token=${collegeToken}`,
          Accept: "text/html,application/xhtml+xml",
        },
        redirect: "manual",
        cache: "no-store",
      }),
      fetch(UPSTREAM_DETAILS_API_URL, {
        method: "GET",
        headers: {
          ...authHeaders,
          Accept: "application/json",
        },
        cache: "no-store",
      }),
    ]);

    if (
      htmlResponse.status === 401 ||
      htmlResponse.status === 403 ||
      detailsResponse.status === 401 ||
      detailsResponse.status === 403
    ) {
      return NextResponse.json(
        { error: "College session expired. Please sign in again." },
        { status: 401 }
      );
    }

    if (htmlResponse.status >= 300 && htmlResponse.status < 400) {
      const location = htmlResponse.headers.get("location") ?? "";
      if (location.includes("login")) {
        return NextResponse.json(
          { error: "College session expired. Please sign in again." },
          { status: 401 }
        );
      }
    }

    let student: StudentProfile = { name: "Student" };
    if (htmlResponse.ok) {
      try {
        const html = await htmlResponse.text();
        student = parseCurrentUserFromHtml(html);
      } catch {
        // Non-fatal if details API still succeeds
      }
    }

    if (!detailsResponse.ok) {
      return buildErrorResponse(
        `Failed to discover enrolled subjects from college portal (HTTP ${detailsResponse.status}).`,
        502,
        {
          detailsStatus: detailsResponse.status,
          url: UPSTREAM_DETAILS_API_URL,
        }
      );
    }

    const detailsPayload = await detailsResponse.json().catch(() => null);
    const discoveredSubjects = parseAttendanceDetailsPayload(detailsPayload);

    // 2. Fetch attendance records for all discovered subjects in parallel
    const subjectResults = await Promise.all(
      discoveredSubjects.map(async (subject) => {
        const url = `${UPSTREAM_BASE_URL}/api/courses/${encodeURIComponent(
          subject.courseId
        )}/batches/${encodeURIComponent(
          subject.batchId
        )}/divisions/${encodeURIComponent(
          subject.divisionId
        )}/semesters/${encodeURIComponent(
          subject.semesterSlug
        )}/subjects/${encodeURIComponent(
          subject.semesterSubject
        )}/attendances/students/current/attendances?page=1&offset=200`;

        const upstreamResponse = await fetch(url, {
          method: "GET",
          headers: {
            ...authHeaders,
            Accept: "application/json",
          },
          cache: "no-store",
        });

        if (!upstreamResponse.ok) {
          return {
            subject,
            status: upstreamResponse.status,
            records: [] as AttendanceRecord[],
            error: `Failed to fetch ${subject.code} (HTTP ${upstreamResponse.status})`,
          };
        }

        const payload = (await upstreamResponse.json().catch(() => null)) as {
          attendances?: UpstreamAttendanceItem[];
        } | null;

        const rawItems = Array.isArray(payload?.attendances)
          ? payload.attendances
          : [];

        const records: AttendanceRecord[] = rawItems.map((item, index) => {
          const isExtraTopic = Boolean(item.isExtraTopic);
          const date = formatUtcToIstDate(String(item.date ?? ""));
          const from = formatUtcToIstTime(String(item.from ?? ""));
          const to = formatUtcToIstTime(String(item.to ?? ""));
          return {
            id: `${subject.semesterSubject}-${date}-${from}-${index}`,
            subjectId: subject.id,
            date,
            from,
            to,
            topic: normalizeTopic(String(item.topic ?? ""), isExtraTopic),
            isExtraTopic,
            isPresent: Boolean(item.isPresent),
          };
        });

        return {
          subject,
          status: 200,
          records,
          error: undefined as string | undefined,
        };
      })
    );

    if (subjectResults.some((r) => r.status === 401)) {
      return NextResponse.json(
        { error: "College session expired. Please sign in again." },
        { status: 401 }
      );
    }

    // If multiple semesters exist, keep the active semester (latest attendance date)
    const semesterKeys = new Set(
      discoveredSubjects.map((s) => s.semesterKey)
    );
    let activeSemesterKey: string | null = null;
    if (semesterKeys.size > 1) {
      let latestDate = "";
      for (const res of subjectResults) {
        for (const rec of res.records) {
          if (rec.date > latestDate) {
            latestDate = rec.date;
            activeSemesterKey = res.subject.semesterKey;
          }
        }
      }
    }

    const filteredResults = activeSemesterKey
      ? subjectResults.filter((r) => r.subject.semesterKey === activeSemesterKey)
      : subjectResults;

    const subjects = filteredResults.map((r) => stripSemesterKey(r.subject));
    const records = filteredResults.flatMap((r) => r.records);
    const warnings = filteredResults
      .map((r) => r.error)
      .filter((err): err is string => Boolean(err));

    return NextResponse.json({
      student,
      subjects,
      records,
      ...(warnings.length > 0 ? { warnings } : {}),
    });
  } catch (err) {
    if (err instanceof NextDataParseError) {
      return buildErrorResponse(err.message, 502, err.debugInfo);
    }

    return buildErrorResponse(
      "Unable to sync attendance from the college portal.",
      502,
      err instanceof Error ? { detail: err.message } : undefined
    );
  }
}
