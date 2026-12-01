import { describe, expect, it } from "vitest";

import { activeNavHref } from "./nav";

const hrefs = [
  "/dashboard",
  "/brews/new",
  "/brews",
  "/beans",
  "/insights",
  "/settings",
];

describe("activeNavHref", () => {
  it.each([
    ["/dashboard", "/dashboard"],
    ["/brews", "/brews"],
    ["/brews/new", "/brews/new"],
    ["/brews/abc123", "/brews"],
    ["/brews/abc123/edit", "/brews"],
    ["/beans/xyz", "/beans"],
    ["/settings", "/settings"],
  ])("%s highlights %s", (pathname, expected) => {
    expect(activeNavHref(pathname, hrefs)).toBe(expected);
  });

  it("matches whole path segments only", () => {
    expect(activeNavHref("/brewsletter", hrefs)).toBeUndefined();
  });

  it("returns undefined off the nav", () => {
    expect(activeNavHref("/styleguide", hrefs)).toBeUndefined();
  });
});
