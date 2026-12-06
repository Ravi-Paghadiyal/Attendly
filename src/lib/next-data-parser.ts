import type { StudentProfile, SubjectMetadata } from "@/types/attendance";

export interface ParsedAttendancePageData {
  student: StudentProfile;
  subjects: SubjectMetadata[];
}

export interface DiscoveredSubjectWithSemester extends SubjectMetadata {
  semesterKey: string;
}

export class NextDataParseError extends Error {
  debugInfo?: Record<string, unknown>;

  constructor(message: string, debugInfo?: Record<string, unknown>) {
    super(message);
    this.name = "NextDataParseError";
    this.debugInfo = debugInfo;
  }
}

function asRecord(val: unknown): Record<string, unknown> | null {
  return val && typeof val === "object" && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : null;
}

function pickString(...values: unknown[]): string {
  for (const val of values) {
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
    if (typeof val === "number" && Number.isFinite(val)) {
      return String(val);
    }
  }
  return "";
}

function extractId(val: unknown): string {
  if (typeof val === "string" || typeof val === "number") {
    return String(val).trim();
  }
  const obj = asRecord(val);
  if (!obj) return "";
  return pickString(obj._id, obj.id, obj.slug);
}

function extractSemesterSlug(val: unknown): string {
  if (typeof val === "string" || typeof val === "number") {
    return String(val).trim();
  }
  const obj = asRecord(val);
  if (!obj) return "";
  return pickString(obj.name, obj.slug, obj.semesterSlug, obj._id, obj.id);
}

export function deriveCodeFromName(name: string, fallbackIndex: number): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return words
      .slice(0, 4)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("");
  }
  if (words.length === 1 && words[0]) {
    return words[0].slice(0, 6).toUpperCase();
  }
  return `SUB${fallbackIndex + 1}`;
}

function extractScriptJson(html: string): unknown {
  const scriptRegex =
    /<script\b[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i;
  const match = scriptRegex.exec(html);
  if (!match?.[1]) {
    throw new NextDataParseError(
      "Could not locate __NEXT_DATA__ script tag in upstream attendance page.",
      {
        htmlLength: html.length,
        hasHtmlTag: /<html/i.test(html),
        looksLikeLoginRedirect:
          /login|sign\s*in/i.test(html) && !/__NEXT_DATA__/i.test(html),
      }
    );
  }

  try {
    return JSON.parse(match[1]);
  } catch {
    throw new NextDataParseError(
      "Found __NEXT_DATA__ script tag but failed to parse JSON payload."
    );
  }
}

function collectDehydratedData(pageProps: Record<string, unknown>): unknown[] {
  const dehydrated = asRecord(pageProps.dehydratedState);
  const queries = Array.isArray(dehydrated?.queries) ? dehydrated.queries : [];
  const results: unknown[] = [];
  for (const q of queries) {
    const queryObj = asRecord(q);
    const state = asRecord(queryObj?.state);
    if (state && "data" in state) {
      results.push(state.data);
    }
  }
  return results;
}

export function extractStudentProfileFromPageProps(
  pageProps: Record<string, unknown>,
  extraObjects: unknown[] = []
): StudentProfile {
  const candidates = [
    pageProps.currentUser,
    asRecord(pageProps.currentUser)?.user,
    asRecord(pageProps.currentUser)?.student,
    pageProps.student,
    pageProps.currentStudent,
    pageProps.user,
    pageProps.profile,
    asRecord(pageProps.data)?.currentUser,
    asRecord(pageProps.data)?.student,
    asRecord(pageProps.data)?.user,
    pageProps,
    ...extraObjects,
  ];

  let name = "";
  let email = "";
  let enrollment = "";

  for (const candidate of candidates) {
    const obj = asRecord(candidate);
    if (!obj) continue;

    if (!name) {
      const combined = [obj.firstName, obj.lastName]
        .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
        .join(" ")
        .trim();
      name = pickString(obj.name, obj.fullName, obj.studentName, combined);
    }
    if (!email) {
      email = pickString(obj.email, obj.studentEmail);
    }
    if (!enrollment) {
      enrollment = pickString(
        obj.enrollmentNumber,
        obj.enrollmentNo,
        obj.enrollment,
        obj.rollNumber,
        obj.rollNo,
        obj.prn
      );
    }
  }

  return {
    name: name || (email ? email.split("@")[0] : "Student"),
    ...(email ? { email } : {}),
    ...(enrollment ? { enrollment } : {}),
  };
}

/**
 * Extracts student profile from the upstream Next.js page HTML (__NEXT_DATA__).
 */
export function parseCurrentUserFromHtml(html: string): StudentProfile {
  const root = asRecord(extractScriptJson(html));
  const props = asRecord(root?.props);
  const pageProps = asRecord(props?.pageProps);
  if (!pageProps) {
    throw new NextDataParseError(
      "__NEXT_DATA__ payload is missing props.pageProps.",
      { rootKeys: root ? Object.keys(root) : [] }
    );
  }
  const dehydratedData = collectDehydratedData(pageProps);
  return extractStudentProfileFromPageProps(pageProps, dehydratedData);
}

/**
 * Parses the response of GET /api/attendances/details:
 * {
 *   attendanceDetails: [
 *     {
 *       _id, name,
 *       batches: [{
 *         _id, name,
 *         divisions: [{
 *           _id, name,
 *           semesters: [{
 *             _id, name,
 *             subjects: [{
 *               _id, // semesterSubject ID
 *               subject: { _id, name, code? }
 *             }]
 *           }]
 *         }]
 *       }]
 *     }
 *   ]
 * }
 */
export function parseAttendanceDetailsPayload(
  payload: unknown
): DiscoveredSubjectWithSemester[] {
  const root = asRecord(payload);
  const courses = Array.isArray(root?.attendanceDetails)
    ? root.attendanceDetails
    : Array.isArray(payload)
      ? payload
      : [];

  const discovered: DiscoveredSubjectWithSemester[] = [];
  const seen = new Set<string>();

  for (const rawCourse of courses) {
    const course = asRecord(rawCourse);
    if (!course) continue;
    const courseId = extractId(course);
    const batches = Array.isArray(course.batches) ? course.batches : [];

    for (const rawBatch of batches) {
      const batch = asRecord(rawBatch);
      if (!batch) continue;
      const batchId = extractId(batch);
      const divisions = Array.isArray(batch.divisions) ? batch.divisions : [];

      for (const rawDivision of divisions) {
        const division = asRecord(rawDivision);
        if (!division) continue;
        const divisionId = extractId(division);
        const semesters = Array.isArray(division.semesters)
          ? division.semesters
          : [];

        for (const rawSemester of semesters) {
          const semester = asRecord(rawSemester);
          if (!semester) continue;
          const semesterSlug = extractSemesterSlug(semester);
          const semesterKey = `${courseId}:${batchId}:${divisionId}:${semesterSlug}`;
          const subjects = Array.isArray(semester.subjects)
            ? semester.subjects
            : [];

          subjects.forEach((rawSubItem, idx) => {
            const subItem = asRecord(rawSubItem);
            if (!subItem) return;

            const nestedSubject =
              asRecord(subItem.subject) ?? asRecord(subItem.subjectDetails);
            const semesterSubject = pickString(
              extractId(subItem._id),
              extractId(subItem.id),
              extractId(subItem.semesterSubject)
            );
            const name = pickString(
              nestedSubject?.name,
              nestedSubject?.title,
              subItem.name,
              subItem.subjectName
            );
            const rawCode = pickString(
              nestedSubject?.code,
              nestedSubject?.shortName,
              nestedSubject?.subjectCode,
              subItem.code,
              subItem.subjectCode
            );

            if (
              !courseId ||
              !batchId ||
              !divisionId ||
              !semesterSlug ||
              !semesterSubject
            ) {
              return;
            }

            if (seen.has(semesterSubject)) return;
            seen.add(semesterSubject);

            const resolvedName = name || rawCode || `Subject ${idx + 1}`;
            const resolvedCode =
              rawCode || deriveCodeFromName(resolvedName, idx);

            discovered.push({
              id: semesterSubject,
              semesterSubject,
              code: resolvedCode,
              name: resolvedName,
              courseId,
              batchId,
              divisionId,
              semesterSlug,
              semesterKey,
            });
          });
        }
      }
    }
  }

  if (discovered.length === 0) {
    const firstCourse = asRecord(courses[0]);
    throw new NextDataParseError(
      "No enrolled subjects were found in upstream /api/attendances/details.",
      {
        payloadKeys: root ? Object.keys(root) : [],
        coursesCount: courses.length,
        firstCourseKeys: firstCourse ? Object.keys(firstCourse) : [],
      }
    );
  }

  return discovered;
}

function findSubjectArrays(
  pageProps: Record<string, unknown>,
  extraObjects: unknown[]
): unknown[][] {
  const arrays: unknown[][] = [];

  const directKeys = [
    "subjects",
    "semesterSubjects",
    "enrolledSubjects",
    "studentSubjects",
    "subjectAttendances",
    "attendances",
    "items",
    "data",
  ];

  const containers = [
    pageProps,
    asRecord(pageProps.currentUser),
    asRecord(pageProps.data),
    asRecord(pageProps.student),
    asRecord(pageProps.currentStudent),
    asRecord(pageProps.user),
    asRecord(pageProps.semester),
    ...extraObjects.map(asRecord),
  ];

  for (const container of containers) {
    if (!container) continue;
    for (const key of directKeys) {
      const value = container[key];
      if (Array.isArray(value) && value.length > 0) {
        arrays.push(value);
      }
    }
  }

  return arrays;
}

export function parseUpstreamAttendanceHtml(
  html: string
): ParsedAttendancePageData {
  const root = asRecord(extractScriptJson(html));
  const props = asRecord(root?.props);
  const pageProps = asRecord(props?.pageProps);

  if (!pageProps) {
    throw new NextDataParseError(
      "__NEXT_DATA__ payload is missing props.pageProps.",
      { rootKeys: root ? Object.keys(root) : [] }
    );
  }

  const dehydratedData = collectDehydratedData(pageProps);
  const student = extractStudentProfileFromPageProps(pageProps, dehydratedData);

  const studentObj =
    asRecord(pageProps.currentUser) ??
    asRecord(pageProps.student) ??
    asRecord(pageProps.currentStudent) ??
    asRecord(pageProps.user);
  const dataObj = asRecord(pageProps.data);

  const fallbackCourseId = pickString(
    extractId(pageProps.course),
    extractId(pageProps.courseId),
    extractId(studentObj?.course),
    extractId(studentObj?.courseId),
    extractId(dataObj?.course)
  );
  const fallbackBatchId = pickString(
    extractId(pageProps.batch),
    extractId(pageProps.batchId),
    extractId(studentObj?.batch),
    extractId(studentObj?.batchId),
    extractId(dataObj?.batch)
  );
  const fallbackDivisionId = pickString(
    extractId(pageProps.division),
    extractId(pageProps.divisionId),
    extractId(studentObj?.division),
    extractId(studentObj?.divisionId),
    extractId(dataObj?.division)
  );
  const fallbackSemesterSlug = pickString(
    extractSemesterSlug(pageProps.semester),
    extractSemesterSlug(pageProps.semesterSlug),
    extractSemesterSlug(studentObj?.semester),
    extractSemesterSlug(studentObj?.semesterSlug),
    extractSemesterSlug(dataObj?.semester)
  );

  const candidateArrays = findSubjectArrays(pageProps, dehydratedData);
  const subjectsMap = new Map<string, SubjectMetadata>();

  for (const list of candidateArrays) {
    list.forEach((rawItem, idx) => {
      const item = asRecord(rawItem);
      if (!item) return;

      const semSubObj = asRecord(item.semesterSubject);
      const subjectObj =
        asRecord(item.subject) ??
        asRecord(semSubObj?.subject) ??
        asRecord(item.subjectDetails);

      const semesterSubject = pickString(
        extractId(item.semesterSubject),
        extractId(semSubObj),
        pickString(item.semesterSubjectId),
        extractId(item._id),
        extractId(item.id)
      );

      const courseId = pickString(
        extractId(item.course),
        extractId(item.courseId),
        extractId(semSubObj?.course),
        extractId(semSubObj?.courseId),
        fallbackCourseId
      );

      const batchId = pickString(
        extractId(item.batch),
        extractId(item.batchId),
        extractId(semSubObj?.batch),
        extractId(semSubObj?.batchId),
        fallbackBatchId
      );

      const divisionId = pickString(
        extractId(item.division),
        extractId(item.divisionId),
        extractId(semSubObj?.division),
        extractId(semSubObj?.divisionId),
        fallbackDivisionId
      );

      const semesterSlug = pickString(
        extractSemesterSlug(item.semester),
        extractSemesterSlug(item.semesterSlug),
        extractSemesterSlug(semSubObj?.semester),
        extractSemesterSlug(semSubObj?.semesterSlug),
        fallbackSemesterSlug
      );

      const name = pickString(
        subjectObj?.name,
        subjectObj?.title,
        semSubObj?.name,
        item.subjectName,
        item.name,
        item.title
      );

      const rawCode = pickString(
        subjectObj?.code,
        subjectObj?.subjectCode,
        subjectObj?.shortName,
        semSubObj?.code,
        item.subjectCode,
        item.code,
        item.shortName
      );

      if (
        !semesterSubject ||
        !courseId ||
        !batchId ||
        !divisionId ||
        !semesterSlug
      ) {
        return;
      }

      const resolvedName = name || rawCode || `Subject ${idx + 1}`;
      const resolvedCode = rawCode || deriveCodeFromName(resolvedName, idx);

      if (!subjectsMap.has(semesterSubject)) {
        subjectsMap.set(semesterSubject, {
          id: semesterSubject,
          semesterSubject,
          code: resolvedCode,
          name: resolvedName,
          courseId,
          batchId,
          divisionId,
          semesterSlug,
        });
      }
    });

    if (subjectsMap.size > 0) {
      break;
    }
  }

  const subjects = Array.from(subjectsMap.values());
  if (subjects.length === 0) {
    const firstList = candidateArrays[0];
    const sampleKeys =
      firstList && asRecord(firstList[0])
        ? Object.keys(asRecord(firstList[0]) as Record<string, unknown>)
        : [];

    throw new NextDataParseError(
      "Could not discover enrolled subjects from upstream __NEXT_DATA__.",
      {
        pagePropsKeys: Object.keys(pageProps),
        studentKeys: studentObj ? Object.keys(studentObj) : [],
        candidateArrayCount: candidateArrays.length,
        sampleItemKeys: sampleKeys,
        fallbackIdsPresent: {
          courseId: Boolean(fallbackCourseId),
          batchId: Boolean(fallbackBatchId),
          divisionId: Boolean(fallbackDivisionId),
          semesterSlug: Boolean(fallbackSemesterSlug),
        },
      }
    );
  }

  return { student, subjects };
}
