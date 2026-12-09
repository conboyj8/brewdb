import { formatDecimal, roundTo } from "./format";

export type StarFill = "full" | "half" | "empty";

/** Ratings are stored as 1–10 and shown as 0.5–5 stars. */
export function getStarFills(rating: number): StarFill[] {
  return Array.from({ length: 5 }, (_, star) => {
    const remaining = rating - star * 2;
    if (remaining >= 2) return "full";
    if (remaining === 1) return "half";
    return "empty";
  });
}

export function formatRating(rating: number): string {
  return `${rating / 2} out of 5`;
}

/** An average of stored ratings in stars, to one decimal: 7.75 → "3.9". */
export function formatAverageStars(averageRating: number): string {
  return formatDecimal(roundTo(averageRating / 2, 1), 1);
}
