import type { RatioBasis } from "./brew-methods";
import { EN_DASH, roundTo } from "./format";

function isPositive(value: number | null | undefined): value is number {
  return value != null && Number.isFinite(value) && value > 0;
}

/** Output ÷ dose to 0.1, or null when either is missing or the dose is 0. */
export function computeRatio(
  doseG: number | null | undefined,
  outputG: number | null | undefined,
): number | null {
  if (!isPositive(doseG) || outputG == null || !Number.isFinite(outputG)) {
    return null;
  }
  return roundTo(outputG / doseG, 1);
}

/** Dose × ratio, to the gram for water and to 0.1 g for espresso yield. */
export function outputFromRatio(
  doseG: number | null | undefined,
  ratio: number | null | undefined,
  basis: RatioBasis,
): number | null {
  if (!isPositive(doseG) || !isPositive(ratio)) return null;
  return roundTo(doseG * ratio, basis === "yield" ? 1 : 0);
}

/** 16.7 → "1:16.7", 16 → "1:16". */
export function formatRatio(ratio: number | null | undefined): string {
  return isPositive(ratio) ? `1:${roundTo(ratio, 1)}` : EN_DASH;
}

/** Reads "1:16.7" or just "16.7". Returns null for anything else. */
export function parseRatio(text: string): number | null {
  const match = /^(?:1\s*:\s*)?(\d+(?:\.\d*)?)$/.exec(text.trim());
  if (!match) return null;
  const ratio = roundTo(Number(match[1]), 1);
  return ratio > 0 ? ratio : null;
}

export type RatioState = {
  basis: RatioBasis;
  doseG: number | null;
  ratio: number | null;
  outputG: number | null;
};

export type RatioAction =
  | { type: "dose"; doseG: number | null }
  | { type: "ratio"; ratio: number | null }
  | { type: "output"; outputG: number | null }
  // A method with the other basis was chosen; ratio is its default.
  | { type: "basis"; basis: RatioBasis; ratio: number };

/**
 * Keeps dose, ratio and output (water or yield) consistent as one of them is
 * edited. Clearing a field never recalculates the others, so a half-typed
 * value doesn't wipe out what's already there.
 */
export function ratioReducer(
  state: RatioState,
  action: RatioAction,
): RatioState {
  switch (action.type) {
    case "dose": {
      const outputG = outputFromRatio(action.doseG, state.ratio, state.basis);
      return {
        ...state,
        doseG: action.doseG,
        outputG: outputG ?? state.outputG,
      };
    }
    case "ratio": {
      const outputG = outputFromRatio(state.doseG, action.ratio, state.basis);
      return {
        ...state,
        ratio: action.ratio,
        outputG: outputG ?? state.outputG,
      };
    }
    case "output": {
      const ratio = isPositive(action.outputG)
        ? computeRatio(state.doseG, action.outputG)
        : null;
      return {
        ...state,
        outputG: action.outputG,
        ratio: ratio ?? state.ratio,
      };
    }
    case "basis":
      // Water and yield aren't comparable, so the old output is dropped and
      // rebuilt from the dose and the new method's ratio.
      return {
        basis: action.basis,
        doseG: state.doseG,
        ratio: action.ratio,
        outputG: outputFromRatio(state.doseG, action.ratio, action.basis),
      };
  }
}
