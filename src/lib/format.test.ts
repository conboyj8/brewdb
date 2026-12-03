import { describe, expect, it } from "vitest";

import {
  EN_DASH,
  formatCalendarDate,
  formatDecimal,
  formatDuration,
} from "./format";

describe("formatDecimal", () => {
  it.each([
    [15, 1, "15.0"],
    [16.666, 1, "16.7"],
    [250.4, 0, "250"],
    [38, 1, "38.0"],
  ])("formats %d to %d places", (value, digits, expected) => {
    expect(formatDecimal(value, digits)).toBe(expected);
  });

  it.each([null, undefined, Number.NaN, Number.POSITIVE_INFINITY])(
    "returns an en dash for %s",
    (value) => {
      expect(formatDecimal(value, 1)).toBe(EN_DASH);
    },
  );
});

describe("formatDuration", () => {
  it.each([
    [0, "0:00"],
    [28, "0:28"],
    [175, "2:55"],
    [600, "10:00"],
    [174.6, "2:55"],
  ])("formats %d seconds as %s", (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });

  it.each([null, undefined, -5, Number.NaN])(
    "returns an en dash for %s",
    (seconds) => {
      expect(formatDuration(seconds)).toBe(EN_DASH);
    },
  );
});

describe("formatCalendarDate", () => {
  it.each([
    ["2026-10-28", "28 Oct 2026"],
    ["2026-01-01", "1 Jan 2026"],
    ["2026-12-03T23:30:00.000Z", "3 Dec 2026"],
  ])("%s → %s", (value, expected) => {
    expect(formatCalendarDate(value)).toBe(expected);
  });
});
