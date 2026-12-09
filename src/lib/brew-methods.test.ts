import { describe, expect, expectTypeOf, it } from "vitest";

import { BrewMethod as StoredBrewMethod } from "@/generated/prisma/enums";

import {
  BREW_METHOD_IDS,
  BREW_METHODS,
  brewParamsSchema,
  getMethod,
  isBrewMethod,
  type BrewMethod,
  type BrewParams,
  type ParamField,
} from "./brew-methods";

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

  it("matches the BrewMethod enum in the database schema", () => {
    expectTypeOf<BrewMethod>().toEqualTypeOf<StoredBrewMethod>();
    expect(BREW_METHOD_IDS).toEqual(Object.values(StoredBrewMethod));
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

describe("isBrewMethod", () => {
  it.each(BREW_METHOD_IDS)("accepts %s", (id) => {
    expect(isBrewMethod(id)).toBe(true);
  });

  it.each(["v60", "POUR_OVER", "toString", "", null, undefined, 1])(
    "rejects %o",
    (value) => {
      expect(isBrewMethod(value)).toBe(false);
    },
  );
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

function parse(method: string, params: unknown) {
  return brewParamsSchema.safeParse({ method, params });
}

function issues(method: string, params: unknown) {
  return (
    parse(method, params).error?.issues.map(({ path, message }) => ({
      path,
      message,
    })) ?? []
  );
}

function fieldsOfKind<K extends ParamField["kind"]>(kind: K) {
  return BREW_METHODS.flatMap(({ id, fields }) =>
    fields.flatMap((field) =>
      field.kind === kind
        ? [{ method: id, ...(field as Extract<ParamField, { kind: K }>) }]
        : [],
    ),
  );
}

const fullParams: Record<BrewMethod, Record<string, unknown>> = {
  V60: { bloomWaterG: 45, bloomTimeS: 45, pours: 3, filter: "Hario tabbed" },
  KALITA_WAVE: { bloomWaterG: 40, bloomTimeS: 30, pours: 4, filter: "185" },
  CHEMEX: { bloomWaterG: 60, bloomTimeS: 45, pours: 2, filter: "Bonded" },
  AEROPRESS: {
    inverted: true,
    steepTimeS: 90,
    filterType: "METAL",
    pressTimeS: 30,
  },
  FRENCH_PRESS: { steepTimeS: 240, skimmed: true },
  CLEVER: { steepTimeS: 120, drawdownTimeS: 75 },
  ESPRESSO: { preInfusionS: 5, pressureBar: 8.5, basketG: 18 },
  MOKA_POT: { heat: "MEDIUM", preheatedWater: true },
  COLD_BREW: { steepHours: 16, dilution: "1:1", refrigerated: false },
  OTHER: {},
};

describe("brewParamsSchema", () => {
  it.each(BREW_METHOD_IDS)("accepts %s with no params", (method) => {
    expect(parse(method, {}).data).toEqual({ method, params: {} });
  });

  it.each(BREW_METHOD_IDS)("accepts every %s field", (method) => {
    const params = fullParams[method];
    expect(parse(method, params).data).toEqual({ method, params });
  });

  it.each(BREW_METHOD_IDS)("rejects keys %s doesn't know", (method) => {
    expect(issues(method, { grindSize: 20 })).toEqual([
      expect.objectContaining({ path: ["params"] }),
    ]);
  });

  it("rejects a field that belongs to another method", () => {
    expect(issues("ESPRESSO", { bloomWaterG: 45 })).toEqual([
      expect.objectContaining({ path: ["params"] }),
    ]);
    expect(issues("V60", { pressureBar: 9 })).toEqual([
      expect.objectContaining({ path: ["params"] }),
    ]);
  });

  it.each([undefined, "", "POUR_OVER"])(
    "asks for a method when it's %j",
    (method) => {
      expect(
        brewParamsSchema.safeParse({ method, params: {} }).error?.issues,
      ).toEqual([
        expect.objectContaining({
          path: ["method"],
          message: "Choose a brew method from the list",
        }),
      ]);
    },
  );

  it("requires a params object", () => {
    expect(issues("V60", undefined)).toEqual([
      expect.objectContaining({ path: ["params"] }),
    ]);
  });

  it("narrows params by method", () => {
    expectTypeOf<BrewParams["method"]>().toEqualTypeOf<BrewMethod>();
    expectTypeOf<
      Extract<BrewParams, { method: "ESPRESSO" }>["params"]
    >().toEqualTypeOf<{
      preInfusionS?: number;
      pressureBar?: number;
      basketG?: number;
    }>();
    expectTypeOf<
      Extract<BrewParams, { method: "AEROPRESS" }>["params"]["filterType"]
    >().toEqualTypeOf<"PAPER" | "METAL" | undefined>();
    expectTypeOf<
      Extract<BrewParams, { method: "OTHER" }>["params"]
    >().toEqualTypeOf<Record<string, never>>();
  });
});

describe("number params", () => {
  const fields = fieldsOfKind("number");

  it.each(fields)("$method $key accepts $min and $max", (field) => {
    expect(parse(field.method, { [field.key]: field.min }).success).toBe(true);
    expect(parse(field.method, { [field.key]: field.max }).success).toBe(true);
  });

  it.each(fields)(
    "$method $key rejects values outside its range",
    ({ method, key, label, min, max, step, unit }) => {
      const message = `${label} must be between ${min} and ${max}${unit ? ` ${unit}` : ""}`;
      for (const value of [min - step, max + step, "45", null]) {
        expect(issues(method, { [key]: value })).toEqual([
          { path: ["params", key], message },
        ]);
      }
    },
  );

  it.each(fields)(
    "$method $key rejects values between steps",
    ({ method, key, min, step }) => {
      expect(issues(method, { [key]: min + step / 2 })).toEqual([
        expect.objectContaining({ path: ["params", key] }),
      ]);
    },
  );

  it("names the step in the message", () => {
    expect(issues("V60", { pours: 2.5 })).toEqual([
      { path: ["params", "pours"], message: "Pours must be a whole number" },
    ]);
    expect(issues("ESPRESSO", { pressureBar: 8.55 })).toEqual([
      {
        path: ["params", "pressureBar"],
        message: "Pressure must be in steps of 0.1 bar",
      },
    ]);
  });

  it("accepts tenths of a bar despite floating-point error", () => {
    expect(parse("ESPRESSO", { pressureBar: 7.1 + 1.2 }).success).toBe(true);
  });
});

describe("duration params", () => {
  const fields = fieldsOfKind("duration");

  it.each(fields)("$method $key accepts 0:00 up to its max", (field) => {
    expect(parse(field.method, { [field.key]: 0 }).success).toBe(true);
    expect(parse(field.method, { [field.key]: field.max }).success).toBe(true);
  });

  it.each(fields)(
    "$method $key rejects values outside its range",
    ({ method, key, max }) => {
      for (const value of [-1, max + 1]) {
        expect(issues(method, { [key]: value })).toEqual([
          expect.objectContaining({ path: ["params", key] }),
        ]);
      }
    },
  );

  it("gives the range as m:ss", () => {
    expect(issues("V60", { bloomTimeS: 601 })).toEqual([
      {
        path: ["params", "bloomTimeS"],
        message: "Bloom time must be between 0:00 and 10:00",
      },
    ]);
  });

  it("only takes whole seconds", () => {
    expect(issues("V60", { bloomTimeS: 30.5 })).toEqual([
      {
        path: ["params", "bloomTimeS"],
        message: "Bloom time must be a whole number of seconds",
      },
    ]);
  });
});

describe("boolean, select and text params", () => {
  it.each(fieldsOfKind("boolean"))(
    "$method $key rejects anything but true or false",
    ({ method, key, label }) => {
      expect(issues(method, { [key]: "yes" })).toEqual([
        { path: ["params", key], message: `${label} must be yes or no` },
      ]);
    },
  );

  it.each([
    ["AEROPRESS", "filterType", "CLOTH", "Filter must be Paper or Metal"],
    ["MOKA_POT", "heat", "low", "Heat must be Low, Medium or High"],
  ])("%s %s lists the options", (method, key, value, message) => {
    expect(issues(method, { [key]: value })).toEqual([
      { path: ["params", key], message },
    ]);
  });

  it.each(fieldsOfKind("text"))(
    "$method $key allows $maxLength characters",
    ({ method, key, label, maxLength }) => {
      expect(parse(method, { [key]: "x".repeat(maxLength) }).success).toBe(
        true,
      );
      expect(issues(method, { [key]: "x".repeat(maxLength + 1) })).toEqual([
        {
          path: ["params", key],
          message: `Use ${maxLength} characters or fewer`,
        },
      ]);
      expect(issues(method, { [key]: 12 })).toEqual([
        { path: ["params", key], message: `${label} must be text` },
      ]);
    },
  );

  it("trims text and drops it when blank", () => {
    expect(parse("V60", { filter: "  Hario tabbed  " }).data?.params).toEqual({
      filter: "Hario tabbed",
    });
    expect(parse("V60", { filter: "   " }).data?.params).toEqual({});
  });
});
