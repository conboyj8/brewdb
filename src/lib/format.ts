export const EN_DASH = "–";

function isPresent(value: number | null | undefined): value is number {
  return value != null && Number.isFinite(value);
}

/**
 * Rounds a positive value half up to `digits` decimal places. Results like
 * 242 / 17.6 come out as 13.7499999…, so scaling them straight up rounds the
 * wrong way; nudging by one unit of floating-point error puts them back.
 */
export function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor * (1 + Number.EPSILON)) / factor;
}

/** Fixed-point number, or an en dash when the value is missing or not finite. */
export function formatDecimal(
  value: number | null | undefined,
  digits: number,
): string {
  return isPresent(value) ? value.toFixed(digits) : EN_DASH;
}

/** Seconds as m:ss, e.g. 175 → "2:55". */
export function formatDuration(seconds: number | null | undefined): string {
  if (!isPresent(seconds) || seconds < 0) return EN_DASH;
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

const calendarDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * A date as "28 Oct 2026", from YYYY-MM-DD or an ISO timestamp. Read in UTC,
 * so a date-only value never shifts to the day before.
 */
export function formatCalendarDate(value: string): string {
  return calendarDate.format(new Date(value));
}
