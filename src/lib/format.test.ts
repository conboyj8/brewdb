import { describe, expect, it } from "vitest";

import {
  EN_DASH,
  formatCalendarDate,
  formatDecimal,
  formatDuration,
  formatTemperature,
  fromCelsius,
  parseDecimal,
  parseDuration,
  roundTo,
  toCelsius,
  toDateTimeLocal,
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

describe("parseDuration", () => {
  it.each([
    ["175", 175],
    ["2:55", 175],
    ["0:45", 45],
    ["02:05", 125],
    ["10:00", 600],
    [" 3:00 ", 180],
    ["0", 0],
  ])("reads %j as %d seconds", (text, expected) => {
    expect(parseDuration(text)).toBe(expected);
  });

  it.each([
    "",
    "2:75",
    "2:60",
    "2:5",
    ":45",
    "2:",
    "1:02:03",
    "-5",
    "2.5",
    "abc",
  ])("rejects %j", (text) => {
    expect(parseDuration(text)).toBeNull();
  });

  it.each([0, 28, 175, 600, 3599])(
    "reads back what formatDuration writes for %d",
    (seconds) => {
      expect(parseDuration(formatDuration(seconds))).toBe(seconds);
    },
  );
});

describe("parseDecimal", () => {
  it.each([
    ["15", 15],
    ["15.", 15],
    ["15.25", 15.25],
    ["0.5", 0.5],
    [".5", 0.5],
    [" 250 ", 250],
    ["0", 0],
  ])("reads %j as %d", (text, expected) => {
    expect(parseDecimal(text)).toBe(expected);
  });

  it.each(["", " ", ".", "-5", "1e3", "15,5", "1:16", "0x10", "abc"])(
    "rejects %j",
    (text) => {
      expect(parseDecimal(text)).toBeNull();
    },
  );
});

describe("toCelsius", () => {
  it.each([
    [94, "C", 94],
    [93.45, "C", 93.5],
    [200, "F", 93.3],
    [212, "F", 100],
    [32, "F", 0],
  ] as const)("stores %d °%s as %d °C", (value, unit, expected) => {
    expect(toCelsius(value, unit)).toBe(expected);
  });
});

describe("fromCelsius", () => {
  it.each([
    [93.5, "C", 93.5],
    [94, "F", 201],
    [93.3, "F", 200],
    [92.5, "F", 199],
  ] as const)("shows %d °C as %d °%s", (tempC, unit, expected) => {
    expect(fromCelsius(tempC, unit)).toBe(expected);
  });

  it("shows every whole °F the way it was entered", () => {
    for (let fahrenheit = 32; fahrenheit <= 212; fahrenheit++) {
      expect(fromCelsius(toCelsius(fahrenheit, "F"), "F")).toBe(fahrenheit);
    }
  });
});

describe("formatTemperature", () => {
  it.each([
    [94, "C", "94 °C"],
    [93.5, "C", "93.5 °C"],
    [94, "F", "201 °F"],
  ] as const)("formats %d °C in °%s as %s", (tempC, unit, expected) => {
    expect(formatTemperature(tempC, unit)).toBe(expected);
  });

  it.each([null, undefined, Number.NaN])(
    "returns an en dash for %s",
    (tempC) => {
      expect(formatTemperature(tempC, "C")).toBe(EN_DASH);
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

describe("toDateTimeLocal", () => {
  // Built from local parts, so these hold in any time zone.
  it("gives the local date and time to the minute", () => {
    expect(toDateTimeLocal(new Date(2026, 10, 6, 8, 12, 45))).toBe(
      "2026-11-06T08:12",
    );
  });

  it("pads single digits", () => {
    expect(toDateTimeLocal(new Date(2026, 0, 2, 3, 4))).toBe(
      "2026-01-02T03:04",
    );
  });

  it("reads back as the same minute", () => {
    const date = new Date(2026, 11, 31, 23, 59);
    expect(new Date(toDateTimeLocal(date))).toEqual(date);
  });
});
