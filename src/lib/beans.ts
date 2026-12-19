import { Process, RoastLevel } from "@/generated/prisma/enums";

/** In the order the form lists them. */
export const PROCESSES = Object.values(Process);
export const ROAST_LEVELS = Object.values(RoastLevel);

export const processLabels: Record<Process, string> = {
  WASHED: "Washed",
  NATURAL: "Natural",
  HONEY: "Honey",
  ANAEROBIC: "Anaerobic",
  WET_HULLED: "Wet-hulled",
  OTHER: "Other",
};

export const roastLevelLabels: Record<RoastLevel, string> = {
  LIGHT: "Light",
  MEDIUM_LIGHT: "Medium-light",
  MEDIUM: "Medium",
  MEDIUM_DARK: "Medium-dark",
  DARK: "Dark",
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Today's date in UTC as YYYY-MM-DD. */
export function todayInUTC(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Whole days from the roast date to today, both YYYY-MM-DD. Never negative:
 * a bag roasted "tomorrow" in UTC was roasted today somewhere further east.
 */
export function daysOffRoast(roastDate: string, today: string): number {
  const days = (Date.parse(today) - Date.parse(roastDate)) / MS_PER_DAY;
  return Math.max(0, Math.round(days));
}

export function formatDaysOffRoast(days: number): string {
  if (days === 0) return "Roasted today";
  return `${days} ${days === 1 ? "day" : "days"} off roast`;
}

/**
 * The line under a bean's name where it's picked: "Ridgeline Roasters, 9
 * days off roast", or just the roaster when there's no roast date.
 */
export function formatRoasterLine(
  { roaster, roastDate }: { roaster: string; roastDate: string | null },
  today: string,
): string {
  if (!roastDate) return roaster;
  const days = formatDaysOffRoast(daysOffRoast(roastDate, today));
  return `${roaster}, ${days.toLowerCase()}`;
}

export function formatBrewCount(count: number): string {
  if (count === 0) return "No brews yet";
  return `${count} ${count === 1 ? "brew" : "brews"}`;
}

export type RestStage = "resting" | "peak" | "fading";

const PEAK_FROM_DAY = 7;
const FADING_AFTER_DAY = 30;
/** How many days of fading the bar shows before the marker stops at its end. */
const FADING_SHOWN_DAYS = 30;

/** Resting for the first week, at its peak until a month, then fading. */
export function restStage(days: number): RestStage {
  if (days < PEAK_FROM_DAY) return "resting";
  if (days <= FADING_AFTER_DAY) return "peak";
  return "fading";
}

/** Relative widths of the rest bar's segments: resting, peak, fading. */
export const REST_BAR_SEGMENTS = [7, 23, 10] as const;

/**
 * Where the marker sits on the rest bar, as a percentage of its width. Each
 * stage is scaled to its own segment, so the marker crosses a segment edge on
 * the day the stage changes.
 */
export function restBarPosition(days: number): number {
  const [resting, peak, fading] = REST_BAR_SEGMENTS;
  const total = resting + peak + fading;
  const peakStart = (resting / total) * 100;
  const fadingStart = ((resting + peak) / total) * 100;

  if (days < PEAK_FROM_DAY) {
    return (days / PEAK_FROM_DAY) * peakStart;
  }
  if (days <= FADING_AFTER_DAY) {
    const progress =
      (days - PEAK_FROM_DAY) / (FADING_AFTER_DAY - PEAK_FROM_DAY);
    return peakStart + progress * (fadingStart - peakStart);
  }
  const progress =
    Math.min(days - FADING_AFTER_DAY, FADING_SHOWN_DAYS) / FADING_SHOWN_DAYS;
  return fadingStart + progress * (100 - fadingStart);
}

/** The bean shelf's URL for a tab and search, leaving out defaults. */
export function beanShelfHref({
  archived = false,
  q = "",
}: { archived?: boolean; q?: string } = {}): string {
  const params = new URLSearchParams();
  if (archived) params.set("tab", "archived");
  const search = q.trim();
  if (search) params.set("q", search);
  const query = params.toString();
  return query ? `/beans?${query}` : "/beans";
}
