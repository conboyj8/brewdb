import { describe, expect, it } from "vitest";

import { getMethod } from "./brew-methods";
import {
  type DefaultedField,
  type RecipeFields,
  switchMethod,
} from "./method-defaults";

// A V60 brew with a 15 g dose and every V60 default still in place.
function v60(touched: DefaultedField[] = []): RecipeFields {
  return {
    recipe: { basis: "water", doseG: 15, ratio: 16, outputG: 240 },
    waterTempC: 94,
    totalTimeS: 180,
    touched: new Set(touched),
  };
}

describe("switchMethod", () => {
  it("applies every default when nothing has been touched", () => {
    expect(switchMethod(v60(), getMethod("AEROPRESS"))).toEqual({
      recipe: { basis: "water", doseG: 15, ratio: 15, outputG: 225 },
      waterTempC: 85,
      totalTimeS: 120,
      touched: new Set(),
    });
  });

  it("clears untouched fields the new method has no default for", () => {
    const moka = switchMethod(v60(), getMethod("MOKA_POT"));

    expect(moka.waterTempC).toBeNull();
    expect(moka.totalTimeS).toBeNull();
    expect(moka.recipe).toEqual({
      basis: "water",
      doseG: 15,
      ratio: 10,
      outputG: 150,
    });
  });

  it("keeps the temperature and time the user entered", () => {
    const fields = {
      ...v60(["waterTempC", "totalTimeS"]),
      waterTempC: 92,
      totalTimeS: null,
    };

    const chemex = switchMethod(fields, getMethod("CHEMEX"));

    expect(chemex.waterTempC).toBe(92);
    expect(chemex.totalTimeS).toBeNull();
    expect(chemex.touched).toEqual(new Set(["waterTempC", "totalTimeS"]));
  });

  it("keeps a ratio the user set", () => {
    const fields = {
      ...v60(["ratio"]),
      recipe: { basis: "water", doseG: 15, ratio: 16.7, outputG: 250 },
    } satisfies RecipeFields;

    expect(switchMethod(fields, getMethod("FRENCH_PRESS")).recipe).toEqual(
      fields.recipe,
    );
  });

  it("swaps water for yield with espresso's ratio, even a touched one", () => {
    const espresso = switchMethod(v60(["ratio"]), getMethod("ESPRESSO"));

    expect(espresso.recipe).toEqual({
      basis: "yield",
      doseG: 15,
      ratio: 2,
      outputG: 30,
    });
    expect(espresso.waterTempC).toBe(93);
    expect(espresso.totalTimeS).toBe(28);
    // The user's filter ratio is gone, so the next method's default applies.
    expect(espresso.touched).toEqual(new Set());
  });

  it("swaps back to water from espresso", () => {
    const espresso = switchMethod(v60(), getMethod("ESPRESSO"));

    expect(switchMethod(espresso, getMethod("V60")).recipe).toEqual({
      basis: "water",
      doseG: 15,
      ratio: 16,
      outputG: 240,
    });
  });

  it("leaves the output blank when there's no dose yet", () => {
    const blank: RecipeFields = {
      ...v60(),
      recipe: { basis: "water", doseG: null, ratio: 16, outputG: null },
    };

    expect(switchMethod(blank, getMethod("ESPRESSO")).recipe).toEqual({
      basis: "yield",
      doseG: null,
      ratio: 2,
      outputG: null,
    });
  });

  it("doesn't change the fields it was given", () => {
    const fields = v60(["ratio"]);

    switchMethod(fields, getMethod("ESPRESSO"));

    expect(fields.touched).toEqual(new Set(["ratio"]));
  });
});
