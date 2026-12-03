import { describe, expect, it } from "vitest";
import { z } from "zod";

import { invalidInput } from "./action-result";

const schema = z.object({
  name: z
    .string()
    .min(1, "Enter a name")
    .max(3, "Too long")
    .min(2, "Too short"),
  params: z.object({ bloomS: z.number("Enter the bloom time") }),
});

function errorFor(input: unknown) {
  const result = schema.safeParse(input);
  if (result.success) throw new Error("expected the input to be invalid");
  return result.error;
}

describe("invalidInput", () => {
  it("collects every message for each field", () => {
    expect(
      invalidInput(errorFor({ name: "", params: { bloomS: 30 } })),
    ).toEqual({
      ok: false,
      error: "Check the highlighted fields",
      fieldErrors: { name: ["Enter a name", "Too short"] },
    });
  });

  it("keys nested fields by their dotted path", () => {
    expect(
      invalidInput(errorFor({ name: "V60", params: {} })).fieldErrors,
    ).toEqual({ "params.bloomS": ["Enter the bloom time"] });
  });

  it("uses an error on the whole input as the message", () => {
    const result = invalidInput(errorFor(null));

    expect(result).toMatchObject({
      ok: false,
      error: expect.stringContaining("expected object"),
      fieldErrors: {},
    });
  });
});
