import { describe, expect, it } from "vitest";

import {
  PROCESSES,
  ROAST_LEVELS,
  beanShelfHref,
  daysOffRoast,
  formatBrewCount,
  formatDaysOffRoast,
  formatRoasterLine,
  processLabels,
  restBarPosition,
  restStage,
  roastLevelLabels,
  todayInUTC,
} from "./beans";

describe("labels", () => {
  it("has a label for every process and roast level, in schema order", () => {
    expect(PROCESSES.map((process) => processLabels[process])).toEqual([
      "Washed",
      "Natural",
      "Honey",
      "Anaerobic",
      "Wet-hulled",
      "Other",
    ]);
    expect(ROAST_LEVELS.map((level) => roastLevelLabels[level])).toEqual([
      "Light",
      "Medium-light",
      "Medium",
      "Medium-dark",
      "Dark",
    ]);
  });
});

describe("todayInUTC", () => {
  it("uses the UTC date, not the local one", () => {
    expect(todayInUTC(new Date("2026-06-04T23:30:00Z"))).toBe("2026-06-04");
    expect(todayInUTC(new Date("2026-06-05T00:30:00+01:00"))).toBe(
      "2026-06-04",
    );
  });
});

describe("daysOffRoast", () => {
  it.each([
    ["2026-12-03", "2026-12-03", 0],
    ["2026-12-02", "2026-12-03", 1],
    ["2026-11-24", "2026-12-03", 9],
    ["2026-02-28", "2026-03-01", 1],
    ["2024-02-28", "2024-03-01", 2],
    ["2025-12-31", "2026-01-01", 1],
  ])("from %s to %s is %d", (roastDate, today, expected) => {
    expect(daysOffRoast(roastDate, today)).toBe(expected);
  });

  it("is never negative", () => {
    expect(daysOffRoast("2026-12-04", "2026-12-03")).toBe(0);
  });
});

describe("formatBrewCount", () => {
  it.each([
    [0, "No brews yet"],
    [1, "1 brew"],
    [14, "14 brews"],
  ])("%i reads %s", (count, expected) => {
    expect(formatBrewCount(count)).toBe(expected);
  });
});

describe("formatDaysOffRoast", () => {
  it.each([
    [0, "Roasted today"],
    [1, "1 day off roast"],
    [9, "9 days off roast"],
  ])("%d → %s", (days, expected) => {
    expect(formatDaysOffRoast(days)).toBe(expected);
  });
});

describe("formatRoasterLine", () => {
  it.each([
    ["2026-12-10", "Ridgeline Roasters, 9 days off roast"],
    ["2026-12-19", "Ridgeline Roasters, roasted today"],
    [null, "Ridgeline Roasters"],
  ])("roasted %s → %s", (roastDate, expected) => {
    expect(
      formatRoasterLine(
        { roaster: "Ridgeline Roasters", roastDate },
        "2026-12-19",
      ),
    ).toBe(expected);
  });
});

describe("restStage", () => {
  it.each([
    [0, "resting"],
    [6, "resting"],
    [7, "peak"],
    [30, "peak"],
    [31, "fading"],
  ])("day %d is %s", (days, expected) => {
    expect(restStage(days)).toBe(expected);
  });
});

describe("restBarPosition", () => {
  it("puts the stage boundaries on the segment edges", () => {
    expect(restBarPosition(0)).toBe(0);
    expect(restBarPosition(7)).toBeCloseTo(17.5);
    expect(restBarPosition(30)).toBeCloseTo(75);
    expect(restBarPosition(60)).toBeCloseTo(100);
  });

  it("stops at the end of the bar", () => {
    expect(restBarPosition(365)).toBeCloseTo(100);
  });

  it("moves forward every day", () => {
    const positions = Array.from({ length: 61 }, (_, day) =>
      restBarPosition(day),
    );
    positions.slice(1).forEach((position, index) => {
      expect(position).toBeGreaterThan(positions[index]!);
    });
  });
});

describe("beanShelfHref", () => {
  it.each([
    [{}, "/beans"],
    [{ archived: false, q: "  " }, "/beans"],
    [{ archived: true }, "/beans?tab=archived"],
    [{ q: " guji " }, "/beans?q=guji"],
    [
      { archived: true, q: "kiln & copper" },
      "/beans?tab=archived&q=kiln+%26+copper",
    ],
  ])("%j → %s", (options, expected) => {
    expect(beanShelfHref(options)).toBe(expected);
  });
});
