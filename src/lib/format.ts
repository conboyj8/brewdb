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

/** Reads m:ss ("2:55", "0:45") or plain seconds ("175"); null for "2:75". */
export function parseDuration(text: string): number | null {
  const match = /^(?:(\d+):([0-5]\d)|(\d+))$/.exec(text.trim());
  if (!match) return null;
  const [, minutes, seconds, plainSeconds] = match;
  return plainSeconds === undefined
    ? Number(minutes) * 60 + Number(seconds)
    : Number(plainSeconds);
}

/** Reads a plain decimal ("15", "15.", "0.5", ".5"); null for anything else. */
export function parseDecimal(text: string): number | null {
  const trimmed = text.trim();
  return /^(?:\d+\.?\d*|\.\d+)$/.test(trimmed) ? Number(trimmed) : null;
}

export type TempUnit = "C" | "F";

/** A temperature entered in either unit, as stored: °C to 0.1. */
export function toCelsius(value: number, unit: TempUnit): number {
  return roundTo(unit === "F" ? ((value - 32) * 5) / 9 : value, 1);
}

/**
 * A stored °C value in the user's unit. °F is shown to the whole degree:
 * that survives the round trip through 0.1 °C storage, where tenths of a
 * degree wouldn't (200 °F is stored as 93.3 °C, which is 199.9 °F).
 */
export function fromCelsius(tempC: number, unit: TempUnit): number {
  return unit === "F" ? roundTo((tempC * 9) / 5 + 32, 0) : roundTo(tempC, 1);
}

/** "94 °C", "93.5 °C" or "201 °F"; an en dash when missing. */
export function formatTemperature(
  tempC: number | null | undefined,
  unit: TempUnit,
): string {
  return isPresent(tempC) ? `${fromCelsius(tempC, unit)} °${unit}` : EN_DASH;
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

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * A moment as a datetime-local input value ("2026-11-06T08:12"), in the
 * browser's time zone and to the minute. `new Date(value)` reads it back the
 * same way.
 */
export function toDateTimeLocal(date: Date): string {
  const day = `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  return `${day}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}
