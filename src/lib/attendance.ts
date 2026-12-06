import type {
  AttendanceMetrics,
  AttendanceRecord,
  ProjectedSubjectMetrics,
  SimulatedClass,
} from "@/types/attendance";

export const TARGET_ATTENDANCE_RATIO = 0.75;

/**
 * Computes attendance percentage and actionable skip/recovery counts
 * against the target ratio (default 75%).
 */
export function calculateMetrics(
  present: number,
  total: number,
  targetRatio: number = TARGET_ATTENDANCE_RATIO
): AttendanceMetrics {
  const safePresent = Math.max(0, present);
  const safeTotal = Math.max(0, total);

  if (safeTotal === 0) {
    return {
      present: 0,
      total: 0,
      percentage: 0,
      isSafe: true,
      classesNeeded: 0,
      safeToSkip: 0,
    };
  }

  const ratio = safePresent / safeTotal;
  const percentage = Number((ratio * 100).toFixed(2));

  if (ratio < targetRatio) {
    const classesNeeded = Math.ceil(
      Number((((targetRatio * safeTotal - safePresent) / (1 - targetRatio)).toFixed(6)))
    );
    return {
      present: safePresent,
      total: safeTotal,
      percentage,
      isSafe: false,
      classesNeeded: Math.max(1, classesNeeded),
      safeToSkip: 0,
    };
  }

  const safeToSkip = Math.max(
    0,
    Math.floor(
      Number((((safePresent - targetRatio * safeTotal) / targetRatio).toFixed(6)))
    )
  );

  return {
    present: safePresent,
    total: safeTotal,
    percentage,
    isSafe: true,
    classesNeeded: 0,
    safeToSkip,
  };
}

/**
 * Merges actual subject records with simulated upcoming classes without mutating
 * the original records or simulator arrays.
 */
export function getProjectedSubjectMetrics(
  subjectId: string,
  actualRecords: readonly AttendanceRecord[],
  simulatedClasses: readonly SimulatedClass[],
  isSimulatorActive: boolean,
  targetRatio: number = TARGET_ATTENDANCE_RATIO
): ProjectedSubjectMetrics {
  const subjectActualRecords = actualRecords.filter((r) => r.subjectId === subjectId);
  const actualPresent = subjectActualRecords.reduce(
    (sum, record) => sum + (record.isPresent ? 1 : 0),
    0
  );
  const actualTotal = subjectActualRecords.length;
  const actual = calculateMetrics(actualPresent, actualTotal, targetRatio);

  if (!isSimulatorActive) {
    return {
      actual,
      projected: actual,
      simulatedPresent: 0,
      simulatedAbsent: 0,
      simulatedTotal: 0,
    };
  }

  const subjectSimulated = simulatedClasses.filter((c) => c.subjectId === subjectId);
  const simulatedPresent = subjectSimulated.reduce(
    (sum, item) => sum + (item.isPresent ? 1 : 0),
    0
  );
  const simulatedTotal = subjectSimulated.length;
  const simulatedAbsent = simulatedTotal - simulatedPresent;

  const projected = calculateMetrics(
    actualPresent + simulatedPresent,
    actualTotal + simulatedTotal,
    targetRatio
  );

  return {
    actual,
    projected,
    simulatedPresent,
    simulatedAbsent,
    simulatedTotal,
  };
}

/**
 * Computes overall aggregate attendance metrics across all subjects,
 * both actual and projected (when simulator is active).
 */
export function getOverallMetrics(
  subjectIds: readonly string[],
  actualRecords: readonly AttendanceRecord[],
  simulatedClasses: readonly SimulatedClass[],
  isSimulatorActive: boolean,
  targetRatio: number = TARGET_ATTENDANCE_RATIO
): { actual: AttendanceMetrics; projected: AttendanceMetrics } {
  const allowedIds = new Set(subjectIds);

  const filteredActual = actualRecords.filter((r) => allowedIds.has(r.subjectId));
  const actualPresent = filteredActual.reduce(
    (sum, record) => sum + (record.isPresent ? 1 : 0),
    0
  );
  const actualTotal = filteredActual.length;
  const actual = calculateMetrics(actualPresent, actualTotal, targetRatio);

  if (!isSimulatorActive) {
    return { actual, projected: actual };
  }

  const filteredSim = simulatedClasses.filter((c) => allowedIds.has(c.subjectId));
  const simPresent = filteredSim.reduce(
    (sum, item) => sum + (item.isPresent ? 1 : 0),
    0
  );
  const simTotal = filteredSim.length;

  const projected = calculateMetrics(
    actualPresent + simPresent,
    actualTotal + simTotal,
    targetRatio
  );

  return { actual, projected };
}
