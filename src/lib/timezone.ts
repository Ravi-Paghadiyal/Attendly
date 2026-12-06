const IST_TIMEZONE = "Asia/Kolkata";

const istDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: IST_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const istTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: IST_TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const istDisplayDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: IST_TIMEZONE,
  day: "2-digit",
  month: "short",
  weekday: "short",
});

function getPart(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes
): string {
  return parts.find((part) => part.type === type)?.value ?? "";
}

/**
 * Converts a UTC ISO date string into YYYY-MM-DD in Asia/Kolkata (IST).
 * Example: "2026-12-03T18:30:00.000Z" -> "2026-12-04"
 */
export function formatUtcToIstDate(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString.slice(0, 10);
  }
  const parts = istDateFormatter.formatToParts(parsed);
  const year = getPart(parts, "year");
  const month = getPart(parts, "month");
  const day = getPart(parts, "day");
  return `${year}-${month}-${day}`;
}

/**
 * Converts a UTC ISO timestamp into HH:mm (24-hour) in Asia/Kolkata (IST).
 */
export function formatUtcToIstTime(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "--:--";
  }
  const parts = istTimeFormatter.formatToParts(parsed);
  const hour = getPart(parts, "hour");
  const minute = getPart(parts, "minute");
  return `${hour}:${minute}`;
}

/**
 * Formats an IST YYYY-MM-DD date string into "04 Dec, Fri".
 */
export function formatMatrixDateLabel(istDate: string): string {
  const { dayMonth, weekday } = formatMatrixDateParts(istDate);
  return weekday ? `${dayMonth}, ${weekday}` : dayMonth;
}

/**
 * Formats an IST YYYY-MM-DD date string into separate date and weekday parts
 * for stacked mobile-first matrix rows (e.g. "04 Dec" and "Fri").
 */
export function formatMatrixDateParts(istDate: string): {
  dayMonth: string;
  weekday: string;
} {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(istDate);
  if (!match) return { dayMonth: istDate, weekday: "" };

  const noonIst = new Date(`${istDate}T12:00:00+05:30`);
  if (Number.isNaN(noonIst.getTime())) {
    return { dayMonth: istDate, weekday: "" };
  }

  const parts = istDisplayDateFormatter.formatToParts(noonIst);
  const day = getPart(parts, "day");
  const month = getPart(parts, "month");
  const weekday = getPart(parts, "weekday");
  return {
    dayMonth: `${day} ${month}`,
    weekday,
  };
}
