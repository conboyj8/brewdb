import { describe, expect, it } from "vitest";

import { EN_DASH } from "./format";
import {
  computeRatio,
  formatRatio,
  outputFromRatio,
  parseRatio,
  ratioReducer,
  type RatioState,
} from "./ratio";

describe("computeRatio", () => {
  it.each([
    [15, 250, 16.7],
    [18, 36, 2],
    [20, 300, 15],
    [15, 0, 0],
  ])("%d g to %d g is 1:%d", (doseG, outputG, expected) => {
    expect(computeRatio(doseG, outputG)).toBe(expected);
  });

  it.each([
    [17.6, 242, 13.8],
    [14, 34.3, 2.5],
  ])("rounds %d g to %d g half up to 1:%d", (doseG, outputG, expected) => {
    expect(computeRatio(doseG, outputG)).toBe(expected);
  });

  it.each([
    [null, 250],
    [undefined, 250],
    [0, 250],
    [-15, 250],
    [Number.NaN, 250],
    [15, null],
    [15, undefined],
    [15, Number.POSITIVE_INFINITY],
  ])("is null for a dose of %s and output of %s", (doseG, outputG) => {
    expect(computeRatio(doseG, outputG)).toBeNull();
  });
});

describe("outputFromRatio", () => {
  it.each([
    [15, 16, "water", 240],
    [15, 16.7, "water", 251],
    [15, 16.9, "water", 254],
    [18, 2, "yield", 36],
    [18, 2.1, "yield", 37.8],
    [16.5, 2.3, "yield", 38],
  ] as const)(
    "%d g at 1:%d (%s) gives %d g",
    (doseG, ratio, basis, expected) => {
      expect(outputFromRatio(doseG, ratio, basis)).toBe(expected);
    },
  );

  it.each([
    [null, 16],
    [0, 16],
    [15, null],
    [15, 0],
    [15, undefined],
  ])("is null for a dose of %s and ratio of %s", (doseG, ratio) => {
    expect(outputFromRatio(doseG, ratio, "water")).toBeNull();
  });
});

describe("formatRatio", () => {
  it.each([
    [16.7, "1:16.7"],
    [16, "1:16"],
    [2, "1:2"],
    [16.66, "1:16.7"],
    [242 / 17.6, "1:13.8"],
  ])("formats %d as %s", (ratio, expected) => {
    expect(formatRatio(ratio)).toBe(expected);
  });

  it.each([null, undefined, 0, Number.NaN])(
    "returns an en dash for %s",
    (ratio) => {
      expect(formatRatio(ratio)).toBe(EN_DASH);
    },
  );
});

describe("parseRatio", () => {
  it.each([
    ["1:16.7", 16.7],
    ["16.7", 16.7],
    [" 1 : 16 ", 16],
    ["1:2", 2],
    ["16.", 16],
    ["16.66", 16.7],
  ])("reads %j as %d", (text, expected) => {
    expect(parseRatio(text)).toBe(expected);
  });

  it.each(["", "1:", "2:32", "16:1", "abc", "-16", "16,7", "0", "1:0", "0.04"])(
    "rejects %j",
    (text) => {
      expect(parseRatio(text)).toBeNull();
    },
  );
});

describe("ratioReducer", () => {
  const empty: RatioState = {
    basis: "water",
    doseG: null,
    ratio: 16,
    outputG: null,
  };
  const filled: RatioState = {
    basis: "water",
    doseG: 15,
    ratio: 16,
    outputG: 240,
  };

  describe("editing the dose", () => {
    it("recalculates the output from the ratio", () => {
      expect(ratioReducer(empty, { type: "dose", doseG: 15 })).toEqual(filled);
      expect(ratioReducer(filled, { type: "dose", doseG: 20 })).toEqual({
        ...filled,
        doseG: 20,
        outputG: 320,
      });
    });

    it("keeps the output when there's no ratio", () => {
      const state = { ...filled, ratio: null };
      expect(ratioReducer(state, { type: "dose", doseG: 20 })).toEqual({
        ...state,
        doseG: 20,
      });
    });

    it.each([null, 0])("recalculates nothing when cleared to %s", (doseG) => {
      expect(ratioReducer(filled, { type: "dose", doseG })).toEqual({
        ...filled,
        doseG,
      });
    });
  });

  describe("editing the ratio", () => {
    it("recalculates the output from the dose", () => {
      expect(ratioReducer(filled, { type: "ratio", ratio: 16.7 })).toEqual({
        ...filled,
        ratio: 16.7,
        outputG: 251,
      });
    });

    it("keeps the output when there's no dose", () => {
      const state = { ...empty, outputG: 250 };
      expect(ratioReducer(state, { type: "ratio", ratio: 15 })).toEqual({
        ...state,
        ratio: 15,
      });
    });

    it("recalculates nothing when cleared", () => {
      expect(ratioReducer(filled, { type: "ratio", ratio: null })).toEqual({
        ...filled,
        ratio: null,
      });
    });
  });

  describe("editing the output", () => {
    it("recalculates the ratio from the dose", () => {
      expect(ratioReducer(filled, { type: "output", outputG: 250 })).toEqual({
        ...filled,
        ratio: 16.7,
        outputG: 250,
      });
    });

    it("keeps the ratio when there's no dose", () => {
      expect(ratioReducer(empty, { type: "output", outputG: 250 })).toEqual({
        ...empty,
        outputG: 250,
      });
    });

    it.each([null, 0])("recalculates nothing when cleared to %s", (outputG) => {
      expect(ratioReducer(filled, { type: "output", outputG })).toEqual({
        ...filled,
        outputG,
      });
    });
  });

  it("works from the ratio as shown, so changing the dose after the output doesn't drift", () => {
    const fromOutput = ratioReducer(filled, { type: "output", outputG: 250 });
    expect(ratioReducer(fromOutput, { type: "dose", doseG: 16 })).toEqual({
      basis: "water",
      doseG: 16,
      ratio: 16.7,
      outputG: 267,
    });
  });

  it("rounds espresso yield to 0.1 g", () => {
    const espresso: RatioState = {
      basis: "yield",
      doseG: 18,
      ratio: 2,
      outputG: 36,
    };
    expect(ratioReducer(espresso, { type: "ratio", ratio: 2.1 })).toEqual({
      ...espresso,
      ratio: 2.1,
      outputG: 37.8,
    });
    expect(ratioReducer(espresso, { type: "output", outputG: 38.5 })).toEqual({
      ...espresso,
      ratio: 2.1,
      outputG: 38.5,
    });
  });

  describe("switching basis", () => {
    it("keeps the dose and rebuilds the output from the new ratio", () => {
      const v60 = { ...filled, ratio: 16.7, outputG: 250 };
      expect(
        ratioReducer(v60, { type: "basis", basis: "yield", ratio: 2 }),
      ).toEqual({ basis: "yield", doseG: 15, ratio: 2, outputG: 30 });
    });

    it("clears the output when there's no dose to rebuild it from", () => {
      const state = { ...empty, outputG: 250 };
      expect(
        ratioReducer(state, { type: "basis", basis: "yield", ratio: 2 }),
      ).toEqual({ basis: "yield", doseG: null, ratio: 2, outputG: null });
    });
  });

  it("returns a new state without changing the old one", () => {
    const state = Object.freeze({ ...filled });
    const next = ratioReducer(state, { type: "dose", doseG: 20 });
    expect(next).not.toBe(state);
    expect(state).toEqual(filled);
  });
});
