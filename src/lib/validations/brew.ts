import { z } from "zod";

import { brewParamsSchema, getMethod, isBrewMethod } from "@/lib/brew-methods";

import { numberInRange } from "./number";
import { optionalText } from "./text";

const DAY_MS = 24 * 60 * 60 * 1000;
const RATING_RANGE = "Rating must be between half a star and 5 stars";
const TOTAL_TIME_RANGE = "Total time must be 24 hours or less";

// Blank number inputs arrive as null; keep null so an edit can clear them.
function optional<T extends z.ZodType<number>>(schema: T) {
  return schema.nullish().transform((value) => value ?? null);
}

function tasteScore(label: string) {
  return optional(numberInRange({ label, min: 1, max: 5, step: 1 }));
}

const beanId = z
  .string({ error: "Choose a bean from your shelf" })
  .nullish()
  .transform((value) => value || null);

// The form sends an ISO timestamp with an offset, so the moment is
// unambiguous without knowing the user's time zone.
const brewedAt = z.iso
  .datetime({
    offset: true,
    // A cleared datetime input sends "", which is missing too.
    error: (issue) =>
      issue.input == null || issue.input === ""
        ? "Enter when you brewed this"
        : "Enter a valid date and time",
  })
  .transform((value) => new Date(value))
  // A day of slack covers clocks and time zones that are a little ahead.
  .refine(
    (date) => date.getTime() <= Date.now() + DAY_MS,
    "Brewed at can't be more than a day in the future",
  );

const rating = z
  .number({
    error: (issue) => (issue.input == null ? "Choose a rating" : RATING_RANGE),
  })
  .int(RATING_RANGE)
  .min(1, RATING_RANGE)
  .max(10, RATING_RANGE);

const totalTimeS = z
  .number({ error: TOTAL_TIME_RANGE })
  .int("Total time must be a whole number of seconds")
  .min(0, TOTAL_TIME_RANGE)
  .max(DAY_MS / 1000, TOTAL_TIME_RANGE);

// Water and yield are both optional here; which one is required depends on
// the method, checked below.
const brewFields = z.object({
  beanId,
  brewedAt,
  doseG: numberInRange({
    label: "Dose",
    min: 0.1,
    max: 500,
    step: 0.1,
    unit: "g",
    missing: "Enter the dose",
  }),
  waterG: optional(
    numberInRange({ label: "Water", min: 1, max: 5000, step: 0.1, unit: "g" }),
  ),
  yieldG: optional(
    numberInRange({
      label: "Yield",
      min: 0.1,
      max: 1000,
      step: 0.1,
      unit: "g",
    }),
  ),
  waterTempC: optional(
    numberInRange({
      label: "Water temperature",
      min: 0,
      max: 100,
      step: 0.1,
      unit: "°C",
    }),
  ),
  totalTimeS: optional(totalTimeS),
  grinder: optionalText(60),
  grindSetting: optionalText(30),
  rating,
  extraction: optional(
    numberInRange({ label: "Extraction", min: -2, max: 2, step: 1 }),
  ),
  acidity: tasteScore("Acidity"),
  sweetness: tasteScore("Sweetness"),
  body: tasteScore("Body"),
  bitterness: tasteScore("Bitterness"),
  notes: optionalText(2000),
  nextTime: optionalText(500),
});

function methodOf(value: unknown) {
  return typeof value === "object" && value !== null && "method" in value
    ? value.method
    : undefined;
}

/**
 * A brew as the form sends it: the common fields, the method with its own
 * params, and the output the method measures its ratio by (water, or yield
 * for espresso).
 */
export const brewInputSchema = brewFields
  .and(brewParamsSchema)
  .superRefine(
    (brew, ctx) => {
      if (getMethod(brew.method).ratioBasis === "water") {
        if (brew.waterG == null) {
          ctx.addIssue({
            code: "custom",
            path: ["waterG"],
            message: "Enter the water",
          });
        }
      } else if (brew.yieldG == null) {
        ctx.addIssue({
          code: "custom",
          path: ["yieldG"],
          message: "Enter the yield",
        });
      }
    },
    {
      // Zod skips refinements once a field has failed; run this one anyway
      // so a blank dose and a blank water are reported together. It only
      // needs a method it recognises.
      when: ({ value }) => isBrewMethod(methodOf(value)),
    },
  )
  // The form keeps the other output's last value when the method switches
  // basis; it's not part of this brew, so don't store it.
  .transform((brew): typeof brew =>
    getMethod(brew.method).ratioBasis === "water"
      ? { ...brew, yieldG: null }
      : { ...brew, waterG: null },
  );

// Distributes over the method union, so params stay narrowed by method.
type Blankable<T, K extends keyof T> = T extends unknown
  ? Omit<T, K> & { [P in K]: T[P] | null }
  : never;

/**
 * What the brew form holds and sends: blanks as null or "", time as ISO. The
 * dose and rating are required, but the form starts with them blank, so they
 * can be null here; the schema reports them as missing.
 */
export type BrewFormValues = Blankable<
  z.input<typeof brewInputSchema>,
  "doseG" | "rating"
>;
export type BrewInput = z.output<typeof brewInputSchema>;
