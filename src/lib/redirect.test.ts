import { describe, expect, it } from "vitest";

import { DEFAULT_SIGNED_IN_PATH, safeNextPath } from "./redirect";

describe("safeNextPath", () => {
  it.each(["/dashboard", "/brews?method=V60&page=2", "/beans/abc123#notes"])(
    "keeps the same-site path %s",
    (path) => {
      expect(safeNextPath(path)).toBe(path);
    },
  );

  it.each([
    ["a protocol-relative URL", "//evil.com"],
    ["a backslash the browser reads as a slash", "/\\evil.com"],
    ["a tab the browser strips", "/\t/evil.com"],
    ["an absolute URL", "https://evil.com/dashboard"],
    ["a javascript: URL", "javascript:alert(1)"],
    ["a path without a leading slash", "dashboard"],
    ["an empty value", ""],
    ["a repeated parameter", ["/brews", "/beans"]],
    ["a missing parameter", undefined],
  ])("falls back to the dashboard for %s", (_, value) => {
    expect(safeNextPath(value)).toBe(DEFAULT_SIGNED_IN_PATH);
  });
});
