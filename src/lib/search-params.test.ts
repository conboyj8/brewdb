import { describe, expect, it } from "vitest";

import { firstParam } from "./search-params";

describe("firstParam", () => {
  it.each([
    [undefined, undefined],
    ["guji", "guji"],
    [["guji", "kenya"], "guji"],
    [[], undefined],
  ])("%j → %j", (value, expected) => {
    expect(firstParam(value)).toBe(expected);
  });
});
