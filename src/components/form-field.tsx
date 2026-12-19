import type { ReactNode } from "react";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

export function Optional() {
  return <span className="font-normal text-muted-foreground">Optional</span>;
}

/** The attributes that tie a control to its label, hint and error. */
export type FieldControlProps = {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
};

type FormFieldProps = {
  id: string;
  label: string;
  /** Read after the label by screen readers, for a unit shown inside the input. */
  unit?: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: { message?: string };
  className?: string;
  /**
   * Renders the control. `labelId` is for controls whose own content would
   * otherwise replace the label as their name, such as a button.
   */
  children: (control: FieldControlProps, labelId: string) => ReactNode;
};

/**
 * A label, a control and its hint or error. The control is rendered by
 * `children`, so it can be any input as long as it spreads the props given.
 */
export function FormField({
  id,
  label,
  unit,
  optional,
  hint,
  error,
  className,
  children,
}: FormFieldProps) {
  const labelId = `${id}-label`;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel id={labelId} htmlFor={id}>
        {label}
        {unit && <span className="sr-only"> ({unit})</span>}
        {optional && <Optional />}
      </FieldLabel>
      {children(
        {
          id,
          "aria-invalid": !!error,
          "aria-describedby": error ? errorId : hint ? hintId : undefined,
        },
        labelId,
      )}
      {error ? (
        <FieldError id={errorId} errors={[error]} />
      ) : (
        hint && <FieldDescription id={hintId}>{hint}</FieldDescription>
      )}
    </Field>
  );
}
