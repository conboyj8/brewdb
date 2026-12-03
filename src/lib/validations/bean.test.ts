import { afterEach, describe, expect, it, vi } from "vitest";

import { beanInputSchema } from "./bean";

function errorsFor(input: Record<string, unknown>) {
  const result = beanInputSchema.safeParse(input);
  return result.error?.issues.map(({ path, message }) => ({
    field: path.join("."),
    message,
  }));
}

const required = { name: "Kiamugumo AA", roaster: "Ridgeline Roasters" };

afterEach(() => {
  vi.useRealTimers();
});

describe("beanInputSchema", () => {
  it("accepts a full bean and trims the text fields", () => {
    const result = beanInputSchema.safeParse({
      name: " Kiamugumo AA ",
      roaster: "Ridgeline Roasters ",
      origin: " Kenya, Kirinyaga",
      process: "WASHED",
      roastLevel: "LIGHT",
      roastDate: "2026-10-28",
      varietal: "SL28, SL34",
      tastingNotes: "Blackcurrant, grapefruit, brown sugar",
    });

    expect(result.data).toEqual({
      name: "Kiamugumo AA",
      roaster: "Ridgeline Roasters",
      origin: "Kenya, Kirinyaga",
      process: "WASHED",
      roastLevel: "LIGHT",
      roastDate: "2026-10-28",
      varietal: "SL28, SL34",
      tastingNotes: "Blackcurrant, grapefruit, brown sugar",
    });
  });

  it("only needs a name and a roaster, and fills the rest with null", () => {
    const result = beanInputSchema.safeParse(required);

    expect(result.data).toEqual({
      ...required,
      origin: null,
      process: null,
      roastLevel: null,
      roastDate: null,
      varietal: null,
      tastingNotes: null,
    });
  });

  it("stores blank optional fields as null", () => {
    const result = beanInputSchema.safeParse({
      ...required,
      origin: "   ",
      process: null,
      roastLevel: null,
      roastDate: "",
      varietal: "",
      tastingNotes: " ",
    });

    expect(result.data).toMatchObject({
      origin: null,
      process: null,
      roastLevel: null,
      roastDate: null,
      varietal: null,
      tastingNotes: null,
    });
  });

  it("drops fields that aren't part of a bean", () => {
    const result = beanInputSchema.safeParse({
      ...required,
      userId: "someone-else",
      archivedAt: "2026-01-01T00:00:00.000Z",
    });

    expect(result.data).not.toHaveProperty("userId");
    expect(result.data).not.toHaveProperty("archivedAt");
  });

  it.each([
    ["name", "  ", "Enter the bean's name"],
    ["name", "x".repeat(81), "Use 80 characters or fewer"],
    ["roaster", "", "Enter the roaster"],
    ["roaster", "x".repeat(81), "Use 80 characters or fewer"],
    ["origin", "x".repeat(81), "Use 80 characters or fewer"],
    ["varietal", "x".repeat(81), "Use 80 characters or fewer"],
    ["tastingNotes", "x".repeat(201), "Use 200 characters or fewer"],
    ["process", "DRY", "Choose a process from the list"],
    ["roastLevel", "VERY_DARK", "Choose a roast level from the list"],
    ["roastDate", "28/10/2026", "Enter a roast date like 2026-10-28"],
    ["roastDate", "2026-02-30", "Enter a roast date like 2026-10-28"],
  ])("rejects %s %j with %s", (field, value, message) => {
    expect(errorsFor({ ...required, [field]: value })).toEqual([
      { field, message },
    ]);
  });

  it("accepts text at the maximum length", () => {
    const result = beanInputSchema.safeParse({
      name: "x".repeat(80),
      roaster: "x".repeat(80),
      tastingNotes: "x".repeat(200),
    });

    expect(result.success).toBe(true);
  });

  it("reports every invalid field at once", () => {
    expect(errorsFor({ name: "", roaster: "" })).toEqual([
      { field: "name", message: "Enter the bean's name" },
      { field: "roaster", message: "Enter the roaster" },
    ]);
  });

  describe("roast date", () => {
    it("accepts today", () => {
      vi.useFakeTimers({ now: new Date("2026-12-03T12:00:00Z") });

      expect(
        errorsFor({ ...required, roastDate: "2026-12-03" }),
      ).toBeUndefined();
    });

    it("rejects a date that hasn't started anywhere yet", () => {
      vi.useFakeTimers({ now: new Date("2026-12-03T12:00:00Z") });

      expect(errorsFor({ ...required, roastDate: "2026-12-05" })).toEqual([
        { field: "roastDate", message: "Roast date can't be in the future" },
      ]);
    });

    it("accepts today's date east of UTC while it's still yesterday in UTC", () => {
      // 00:30 on 5 June in Dublin (UTC+1) is 23:30 on 4 June in UTC.
      vi.useFakeTimers({ now: new Date("2026-06-04T23:30:00Z") });

      expect(
        errorsFor({ ...required, roastDate: "2026-06-05" }),
      ).toBeUndefined();
    });
  });
});
