import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { brewInputSchema } from "./brew";

const NOW = new Date("2026-12-09T12:00:00Z");

const v60 = {
  method: "V60",
  params: {},
  brewedAt: "2026-12-09T08:12:00.000Z",
  doseG: 15,
  waterG: 250,
  rating: 8,
};

const espresso = {
  method: "ESPRESSO",
  params: {},
  brewedAt: "2026-12-09T08:12:00.000Z",
  doseG: 18,
  yieldG: 36,
  rating: 8,
};

function errorsFor(input: unknown) {
  const result = brewInputSchema.safeParse(input);
  return result.error?.issues.map(({ path, message }) => ({
    field: path.join("."),
    message,
  }));
}

function errorFor(overrides: Record<string, unknown>) {
  return errorsFor({ ...v60, ...overrides });
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("brewInputSchema", () => {
  it("accepts a full brew, trimming text and reading the time", () => {
    const result = brewInputSchema.safeParse({
      ...v60,
      beanId: "bean-1",
      params: { bloomWaterG: 45, bloomTimeS: 40, pours: 3, filter: " Cafec " },
      waterTempC: 93.5,
      totalTimeS: 175,
      grinder: " Comandante C40 ",
      grindSetting: "24 clicks",
      extraction: 0,
      acidity: 4,
      sweetness: 3,
      body: 2,
      bitterness: 1,
      notes: " Blackcurrant up front. ",
      nextTime: "Grind one click finer",
    });

    expect(result.data).toEqual({
      method: "V60",
      params: { bloomWaterG: 45, bloomTimeS: 40, pours: 3, filter: "Cafec" },
      beanId: "bean-1",
      brewedAt: new Date("2026-12-09T08:12:00.000Z"),
      doseG: 15,
      waterG: 250,
      yieldG: null,
      waterTempC: 93.5,
      totalTimeS: 175,
      grinder: "Comandante C40",
      grindSetting: "24 clicks",
      rating: 8,
      extraction: 0,
      acidity: 4,
      sweetness: 3,
      body: 2,
      bitterness: 1,
      notes: "Blackcurrant up front.",
      nextTime: "Grind one click finer",
    });
  });

  it("stores every blank optional field as null", () => {
    const result = brewInputSchema.safeParse({
      ...v60,
      beanId: "",
      waterTempC: null,
      totalTimeS: null,
      grinder: "",
      grindSetting: "  ",
      extraction: null,
      acidity: null,
      notes: "",
      nextTime: null,
    });

    expect(result.data).toMatchObject({
      beanId: null,
      waterTempC: null,
      totalTimeS: null,
      grinder: null,
      grindSetting: null,
      extraction: null,
      acidity: null,
      sweetness: null,
      body: null,
      bitterness: null,
      notes: null,
      nextTime: null,
    });
  });

  it("ignores fields it doesn't know, such as a userId", () => {
    const result = brewInputSchema.safeParse({ ...v60, userId: "someone" });
    expect(result.data).not.toHaveProperty("userId");
  });
});

describe("water and yield", () => {
  it("requires water for methods measured by water", () => {
    expect(errorFor({ waterG: null })).toEqual([
      { field: "waterG", message: "Enter the water" },
    ]);
  });

  it("requires a yield for espresso, not water", () => {
    expect(errorsFor({ ...espresso, yieldG: undefined })).toEqual([
      { field: "yieldG", message: "Enter the yield" },
    ]);
  });

  it("drops the output the method doesn't use", () => {
    expect(brewInputSchema.parse({ ...v60, yieldG: 36 }).yieldG).toBeNull();
    expect(
      brewInputSchema.parse({ ...espresso, waterG: 250 }).waterG,
    ).toBeNull();
  });

  it("reports a missing dose and missing water together", () => {
    expect(errorFor({ doseG: null, waterG: null })).toEqual([
      { field: "doseG", message: "Enter the dose" },
      { field: "waterG", message: "Enter the water" },
    ]);
  });

  it("gives one error for water that isn't a number", () => {
    expect(errorFor({ waterG: "lots" })).toEqual([
      { field: "waterG", message: "Water must be between 1 and 5000 g" },
    ]);
  });

  it("doesn't ask for an output when the method is unknown", () => {
    expect(errorFor({ method: "SIPHON", waterG: null })).toEqual([
      { field: "method", message: "Choose a brew method from the list" },
    ]);
  });
});

describe("method and params", () => {
  it("checks params against the chosen method", () => {
    expect(
      errorsFor({ ...espresso, params: { pressureBar: 9, pours: 3 } }),
    ).toEqual([
      {
        field: "params",
        message: expect.stringContaining("pours"),
      },
    ]);
  });

  it("narrows params by method", () => {
    const brew = brewInputSchema.parse({
      ...espresso,
      params: { pressureBar: 9 },
    });
    if (brew.method === "ESPRESSO") {
      expect(brew.params.pressureBar).toBe(9);
    } else {
      expect.unreachable();
    }
  });

  it("rejects input that isn't an object", () => {
    expect(errorsFor(null)).not.toHaveLength(0);
    expect(errorsFor("brew")).not.toHaveLength(0);
  });
});

describe("number ranges", () => {
  it.each([
    [{ doseG: 0 }, "doseG", "Dose must be between 0.1 and 500 g"],
    [{ doseG: 500.1 }, "doseG", "Dose must be between 0.1 and 500 g"],
    [{ doseG: 15.25 }, "doseG", "Dose must be in steps of 0.1 g"],
    [{ waterG: 0.5 }, "waterG", "Water must be between 1 and 5000 g"],
    [{ waterG: 5001 }, "waterG", "Water must be between 1 and 5000 g"],
    [
      { waterTempC: 101 },
      "waterTempC",
      "Water temperature must be between 0 and 100 °C",
    ],
    [
      { waterTempC: 93.25 },
      "waterTempC",
      "Water temperature must be in steps of 0.1 °C",
    ],
    [{ totalTimeS: -1 }, "totalTimeS", "Total time must be 24 hours or less"],
    [
      { totalTimeS: 86401 },
      "totalTimeS",
      "Total time must be 24 hours or less",
    ],
    [
      { totalTimeS: 2.5 },
      "totalTimeS",
      "Total time must be a whole number of seconds",
    ],
    [{ extraction: 3 }, "extraction", "Extraction must be between -2 and 2"],
    [{ acidity: 0 }, "acidity", "Acidity must be between 1 and 5"],
    [{ body: 6 }, "body", "Body must be between 1 and 5"],
    [{ sweetness: 2.5 }, "sweetness", "Sweetness must be a whole number"],
  ])("rejects %o", (overrides, field, message) => {
    expect(errorFor(overrides)).toEqual([{ field, message }]);
  });

  it.each([
    [{ yieldG: 0 }, "Yield must be between 0.1 and 1000 g"],
    [{ yieldG: 1000.1 }, "Yield must be between 0.1 and 1000 g"],
    [{ yieldG: 36.05 }, "Yield must be in steps of 0.1 g"],
  ])("rejects an espresso with %o", (overrides, message) => {
    expect(errorsFor({ ...espresso, ...overrides })).toEqual([
      { field: "yieldG", message },
    ]);
  });

  it("accepts tenths despite floating-point error", () => {
    expect(
      brewInputSchema.safeParse({
        ...v60,
        doseG: 15.3,
        waterG: 250.7,
        waterTempC: 93.3,
      }).success,
    ).toBe(true);
  });

  it("accepts the ends of each range", () => {
    for (const overrides of [
      { doseG: 0.1, waterG: 1, waterTempC: 0, totalTimeS: 0 },
      { doseG: 500, waterG: 5000, waterTempC: 100, totalTimeS: 86400 },
      { extraction: -2, acidity: 1, rating: 1 },
      { extraction: 2, bitterness: 5, rating: 10 },
    ]) {
      expect(errorFor(overrides)).toBeUndefined();
    }
  });
});

describe("rating", () => {
  it.each([undefined, null])("is required, so %s is missing", (rating) => {
    expect(errorFor({ rating })).toEqual([
      { field: "rating", message: "Choose a rating" },
    ]);
  });

  it.each([0, 11, 7.5, "8"])("rejects %o", (rating) => {
    expect(errorFor({ rating })).toEqual([
      {
        field: "rating",
        message: "Rating must be between half a star and 5 stars",
      },
    ]);
  });
});

describe("text lengths", () => {
  it.each([
    ["grinder", 60],
    ["grindSetting", 30],
    ["notes", 2000],
    ["nextTime", 500],
  ])("limits %s to %i characters", (field, max) => {
    expect(errorFor({ [field]: "a".repeat(max) })).toBeUndefined();
    expect(errorFor({ [field]: "a".repeat(max + 1) })).toEqual([
      { field, message: `Use ${max} characters or fewer` },
    ]);
  });
});

describe("brewedAt", () => {
  it.each([undefined, ""])("is required, so %j is missing", (brewedAt) => {
    expect(errorFor({ brewedAt })).toEqual([
      { field: "brewedAt", message: "Enter when you brewed this" },
    ]);
  });

  it("accepts a time with an offset", () => {
    expect(
      brewInputSchema.parse({ ...v60, brewedAt: "2026-12-09T08:12:00+01:00" })
        .brewedAt,
    ).toEqual(new Date("2026-12-09T07:12:00Z"));
  });

  it.each(["2026-12-09T08:12", "2026-12-09", "yesterday"])(
    "rejects %s, which has no time zone or isn't a time",
    (brewedAt) => {
      expect(errorFor({ brewedAt })).toEqual([
        { field: "brewedAt", message: "Enter a valid date and time" },
      ]);
    },
  );

  it("allows up to a day ahead", () => {
    expect(errorFor({ brewedAt: "2026-12-10T12:00:00Z" })).toBeUndefined();
    expect(errorFor({ brewedAt: "2026-12-10T12:00:01Z" })).toEqual([
      {
        field: "brewedAt",
        message: "Brewed at can't be more than a day in the future",
      },
    ]);
  });
});

describe("beanId", () => {
  it("rejects anything but a string", () => {
    expect(errorFor({ beanId: { not: "" } })).toEqual([
      { field: "beanId", message: "Choose a bean from your shelf" },
    ]);
  });
});
