import { z } from "zod";

import { Process, RoastLevel } from "@/generated/prisma/enums";

const NAME_MAX = 80;
const TASTING_NOTES_MAX = 200;

const UTC_PLUS_14_MS = 14 * 60 * 60 * 1000;

function tooLong(max: number) {
  return `Use ${max} characters or fewer`;
}

function requiredText(max: number, emptyMessage: string) {
  return z.string().trim().min(1, emptyMessage).max(max, tooLong(max));
}

// Blank inputs arrive as "", which is stored as null so "not set" has one value.
function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max, tooLong(max))
    .nullish()
    .transform((value) => value || null);
}

function optionalEnum<T extends Record<string, string>>(
  values: T,
  message: string,
) {
  return z
    .enum(values, { error: message })
    .nullish()
    .transform((value) => value ?? null);
}

/**
 * The latest calendar date anywhere in the world, as YYYY-MM-DD. The user's
 * time zone isn't known here, so "in the future" means it hasn't started in
 * the furthest-ahead zone (UTC+14) yet. Otherwise someone east of UTC couldn't
 * enter today's date shortly after midnight.
 */
function latestDateAnywhere() {
  return new Date(Date.now() + UTC_PLUS_14_MS).toISOString().slice(0, 10);
}

const roastDate = z
  .string()
  .trim()
  .nullish()
  .transform((value) => value || null)
  .pipe(
    z.iso
      .date({ error: "Enter a roast date like 2026-10-28", abort: true })
      .refine(
        (date) => date <= latestDateAnywhere(),
        "Roast date can't be in the future",
      )
      .nullable(),
  );

export const beanInputSchema = z.object({
  name: requiredText(NAME_MAX, "Enter the bean's name"),
  roaster: requiredText(NAME_MAX, "Enter the roaster"),
  origin: optionalText(NAME_MAX),
  process: optionalEnum(Process, "Choose a process from the list"),
  roastLevel: optionalEnum(RoastLevel, "Choose a roast level from the list"),
  roastDate,
  varietal: optionalText(NAME_MAX),
  tastingNotes: optionalText(TASTING_NOTES_MAX),
});

/** What the bean form holds and sends: blanks as "" or null, dates as strings. */
export type BeanFormValues = z.input<typeof beanInputSchema>;
export type BeanInput = z.output<typeof beanInputSchema>;
