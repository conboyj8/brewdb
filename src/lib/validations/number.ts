import { z } from "zod";

type NumberRange = {
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
  /** Shown when the value is missing; otherwise the range message is. */
  missing?: string;
};

/** A number within a range, on a grid of `step`, with messages that name the field. */
export function numberInRange({
  label,
  min,
  max,
  step,
  unit,
  missing,
}: NumberRange) {
  const suffix = unit ? ` ${unit}` : "";
  const range = `${label} must be between ${min} and ${max}${suffix}`;
  return z
    .number({
      error: (issue) => (issue.input == null && missing) || range,
    })
    .min(min, range)
    .max(max, range)
    .multipleOf(
      step,
      step === 1
        ? `${label} must be a whole number`
        : `${label} must be in steps of ${step}${suffix}`,
    );
}
