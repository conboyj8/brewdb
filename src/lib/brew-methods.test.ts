import { describe, expect, it } from "vitest";

import { BREW_METHOD_IDS, BREW_METHODS, getMethod } from "./brew-methods";

describe("BREW_METHODS", () => {
  it("lists every method once, in display order", () => {
    expect(BREW_METHODS.map((method) => method.id)).toEqual([
      "V60",
      "KALITA_WAVE",
      "CHEMEX",
      "AEROPRESS",
      "FRENCH_PRESS",
      "CLEVER",
      "ESPRESSO",
      "MOKA_POT",
      "COLD_BREW",
      "OTHER",
    ]);
  });

  it("measures only espresso by yield", () => {
    const byYield = BREW_METHODS.filter(
      (method) => method.ratioBasis === "yield",
    );
    expect(byYield.map((method) => method.id)).toEqual(["ESPRESSO"]);
  });

  it.each(BREW_METHODS)("$label has unique field keys", ({ fields }) => {
    const keys = fields.map((field) => field.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each(
    BREW_METHODS.flatMap(({ label, fields }) =>
      fields.flatMap((field) =>
        field.kind === "number" ? [{ method: label, ...field }] : [],
      ),
    ),
  )("$method $label has a usable range", ({ min, max, step }) => {
    expect(min).toBeGreaterThan(0);
    expect(max).toBeGreaterThan(min);
    expect(step).toBeGreaterThan(0);
  });

  it("has no fields for Other, which relies on notes", () => {
    expect(getMethod("OTHER").fields).toEqual([]);
  });
});

describe("getMethod", () => {
  it.each(BREW_METHOD_IDS)("returns the config for %s", (id) => {
    expect(getMethod(id).id).toBe(id);
  });

  it("returns the defaults the form starts from", () => {
    expect(getMethod("V60").defaults).toEqual({
      ratio: 16,
      waterTempC: 94,
      totalTimeS: 180,
    });
    expect(getMethod("ESPRESSO").defaults).toEqual({
      ratio: 2,
      waterTempC: 93,
      totalTimeS: 28,
    });
    expect(getMethod("COLD_BREW").defaults).toEqual({ ratio: 8 });
  });

  it("shares one field set across the pour-over methods", () => {
    expect(getMethod("KALITA_WAVE").fields).toBe(getMethod("V60").fields);
    expect(getMethod("CHEMEX").fields).toBe(getMethod("V60").fields);
  });
});
