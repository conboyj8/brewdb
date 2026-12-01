export const EN_DASH = "–";

function isPresent(value: number | null | undefined): value is number {
  return value != null && Number.isFinite(value);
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
