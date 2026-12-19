"use client";

import { LinkIcon } from "lucide-react";
import { type Control, Controller } from "react-hook-form";

import { FormField } from "@/components/form-field";
import type { RatioBasis } from "@/lib/brew-methods";
import type { RatioAction } from "@/lib/ratio";
import type { BrewFormValues, BrewInput } from "@/lib/validations/brew";

import { NumberInput, ratioFormat } from "./number-input";

export const outputField = {
  water: "waterG",
  yield: "yieldG",
} as const satisfies Record<RatioBasis, keyof BrewFormValues>;

const outputLabel = { water: "Water", yield: "Yield" };

// Lined up with the middle of the inputs, below their labels, so an error
// under one field doesn't move it.
function Link() {
  return (
    <LinkIcon
      aria-hidden="true"
      className="mt-9.25 size-4 text-muted-foreground"
    />
  );
}

type RatioFieldsProps = {
  control: Control<BrewFormValues, unknown, BrewInput>;
  idPrefix: string;
  basis: RatioBasis;
  /** Display state only: the form submits the dose and output, not the ratio. */
  ratio: number | null;
  dispatch: (action: RatioAction) => void;
};

/**
 * Dose, ratio and output (water, or yield for espresso), kept in step by the
 * ratio reducer: edit one and the others follow.
 */
export function RatioFields({
  control,
  idPrefix,
  basis,
  ratio,
  dispatch,
}: RatioFieldsProps) {
  const output = outputLabel[basis];

  return (
    <div>
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-start gap-2 sm:gap-2.5">
        <Controller
          control={control}
          name="doseG"
          render={({ field, fieldState: { error } }) => (
            <FormField
              id={`${idPrefix}-dose`}
              label="Dose"
              unit="g"
              error={error}
            >
              {(controlProps) => (
                <NumberInput
                  {...controlProps}
                  ref={field.ref}
                  name={field.name}
                  unit="g"
                  value={field.value ?? null}
                  onValueChange={(doseG) => dispatch({ type: "dose", doseG })}
                  onBlur={field.onBlur}
                />
              )}
            </FormField>
          )}
        />
        <Link />
        <FormField id={`${idPrefix}-ratio`} label="Ratio">
          {(controlProps) => (
            <NumberInput
              {...controlProps}
              format={ratioFormat}
              prefix="1:"
              value={ratio}
              onValueChange={(next) => dispatch({ type: "ratio", ratio: next })}
            />
          )}
        </FormField>
        <Link />
        <Controller
          // A fresh field when the basis changes, so nothing typed for water
          // is left in the yield input.
          key={basis}
          control={control}
          name={outputField[basis]}
          render={({ field, fieldState: { error } }) => (
            <FormField
              id={`${idPrefix}-output`}
              label={output}
              unit="g"
              error={error}
            >
              {(controlProps) => (
                <NumberInput
                  {...controlProps}
                  ref={field.ref}
                  name={field.name}
                  unit="g"
                  value={field.value ?? null}
                  onValueChange={(outputG) =>
                    dispatch({ type: "output", outputG })
                  }
                  onBlur={field.onBlur}
                />
              )}
            </FormField>
          )}
        />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Change the dose and the {output.toLowerCase()} follows. Change the{" "}
        {output.toLowerCase()} and the ratio updates.
      </p>
    </div>
  );
}
