import { z } from "zod";

export function tooLong(max: number) {
  return `Use ${max} characters or fewer`;
}

// Blank inputs arrive as "", which is stored as null so "not set" has one value.
export function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max, tooLong(max))
    .nullish()
    .transform((value) => value || null);
}
