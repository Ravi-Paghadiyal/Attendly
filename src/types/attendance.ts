export interface SubjectMetadata {
  id: string;
  semesterSubject: string;
  code: string;
  name: string;
  courseId: string;
  batchId: string;
  divisionId: string;
  semesterSlug: string;
}

export interface UpstreamAttendanceItem {
  date: string;
  topic: string;
  isExtraTopic: boolean;
  from: string;
  to: string;
  isPresent: boolean;
}

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  date: string; // YYYY-MM-DD in Asia/Kolkata
  from: string; // HH:mm in Asia/Kolkata
  to: string;   // HH:mm in Asia/Kolkata
  topic: string;
  isExtraTopic: boolean;
  isPresent: boolean;
}

export interface SubjectAttendanceData {
  subject: SubjectMetadata;
  records: AttendanceRecord[];
  error?: string;
}

export interface SimulatedClass {
  id: string;
  subjectId: string;
  isPresent: boolean;
}

export interface AttendanceMetrics {
  present: number;
  total: number;
  percentage: number;
  isSafe: boolean;
  classesNeeded: number;
  safeToSkip: number;
}

export interface ProjectedSubjectMetrics {
  actual: AttendanceMetrics;
  projected: AttendanceMetrics;
  simulatedPresent: number;
  simulatedAbsent: number;
  simulatedTotal: number;
}

export interface StudentProfile {
  name: string;
  email?: string;
  enrollment?: string;
}

export interface StudentSessionProfile extends StudentProfile {
  isDemo: boolean;
  subjects: SubjectMetadata[];
}
