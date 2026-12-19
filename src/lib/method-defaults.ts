import type { MethodConfig } from "./brew-methods";
import { type RatioState, ratioReducer } from "./ratio";

/** The recipe fields a method has defaults for. */
export type DefaultedField = "ratio" | "waterTempC" | "totalTimeS";

export type RecipeFields = {
  recipe: RatioState;
  waterTempC: number | null;
  totalTimeS: number | null;
  /**
   * Fields the user has edited, which method defaults leave alone. Editing
   * the water or yield counts as editing the ratio, since it sets the ratio.
   */
  touched: ReadonlySet<DefaultedField>;
};

/**
 * The recipe after switching to another method. Its defaults replace every
 * field the user hasn't touched, and a field it has no default for is
 * cleared, so a V60's 94 °C doesn't carry over to a moka pot.
 *
 * Switching between water and yield always starts again from the new
 * method's ratio, touched or not: a 1:16 filter ratio means nothing for
 * espresso. The dose stays, and the output is worked out from it.
 */
export function switchMethod(
  fields: RecipeFields,
  method: MethodConfig,
): RecipeFields {
  const { ratio, waterTempC = null, totalTimeS = null } = method.defaults;
  const touched = new Set(fields.touched);
  let recipe = fields.recipe;

  if (method.ratioBasis !== recipe.basis) {
    recipe = ratioReducer(recipe, {
      type: "basis",
      basis: method.ratioBasis,
      ratio,
    });
    touched.delete("ratio");
  } else if (!touched.has("ratio")) {
    recipe = ratioReducer(recipe, { type: "ratio", ratio });
  }

  return {
    recipe,
    waterTempC: touched.has("waterTempC") ? fields.waterTempC : waterTempC,
    totalTimeS: touched.has("totalTimeS") ? fields.totalTimeS : totalTimeS,
    touched,
  };
}
