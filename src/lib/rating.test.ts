import { describe, expect, it } from "vitest";

import { formatAverageStars, formatRating, getStarFills } from "./rating";

describe("getStarFills", () => {
  it.each([
    [1, ["half", "empty", "empty", "empty", "empty"]],
    [2, ["full", "empty", "empty", "empty", "empty"]],
    [7, ["full", "full", "full", "half", "empty"]],
    [10, ["full", "full", "full", "full", "full"]],
  ])("rating %d fills %j", (rating, expected) => {
    expect(getStarFills(rating)).toEqual(expected);
  });
});

describe("formatRating", () => {
  it.each([
    [9, "4.5 out of 5"],
    [8, "4 out of 5"],
    [1, "0.5 out of 5"],
  ])("rating %d reads %s", (rating, expected) => {
    expect(formatRating(rating)).toBe(expected);
  });
});

describe("formatAverageStars", () => {
  it.each([
    [8, "4.0"],
    [7.75, "3.9"],
    [7.7, "3.9"],
    [7.69, "3.8"],
    [1, "0.5"],
    [10, "5.0"],
  ])("an average of %d reads %s stars", (average, expected) => {
    expect(formatAverageStars(average)).toBe(expected);
  });
});
