import { describe, expect, it } from "vitest";

import {
  EN_DASH,
  formatCalendarDate,
  formatDecimal,
  formatDuration,
  roundTo,
} from "./format";

describe("roundTo", () => {
  it.each([
    [16.666, 1, 16.7],
    [16.64, 1, 16.6],
    [250.5, 0, 251],
    [37.8, 1, 37.8],
    [3, 1, 3],
  ])("rounds %d to %d places as %d", (value, digits, expected) => {
    expect(roundTo(value, digits)).toBe(expected);
  });

  it.each([
    [242 / 17.6, 1, 13.8],
    [15 * 16.9, 0, 254],
    [16.5 * 2.3, 1, 38],
    [1.005, 2, 1.01],
  ])(
    "rounds %d half up despite floating-point error",
    (value, digits, expected) => {
      expect(roundTo(value, digits)).toBe(expected);
    },
  );
});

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
