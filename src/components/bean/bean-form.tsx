"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type ComponentProps, useId, useState, useTransition } from "react";
import {
  Controller,
  type FieldError as FormFieldError,
  type UseFormRegisterReturn,
  useForm,
  useWatch,
} from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ActionFailure, ActionResult } from "@/lib/action-result";
import {
  PROCESSES,
  ROAST_LEVELS,
  processLabels,
  roastLevelLabels,
} from "@/lib/beans";
import { cn } from "@/lib/utils";
import {
  type BeanFormValues,
  type BeanInput,
  beanInputSchema,
} from "@/lib/validations/bean";
import { createBean, updateBean } from "@/server/actions/beans";
import type { BeanDTO } from "@/server/data/beans";

import { roastBackground } from "./roast-colors";

// Select items can't have an empty value, so "no process" needs a stand-in.
const NO_PROCESS = "none";

function toFormValues(bean?: BeanDTO): BeanFormValues {
  return {
    name: bean?.name ?? "",
    roaster: bean?.roaster ?? "",
    origin: bean?.origin ?? "",
    process: bean?.process ?? null,
    roastLevel: bean?.roastLevel ?? null,
    roastDate: bean?.roastDate ?? "",
    varietal: bean?.varietal ?? "",
    tastingNotes: bean?.tastingNotes ?? "",
  };
}

function Optional() {
  return <span className="font-normal text-muted-foreground">Optional</span>;
}

type TextFieldProps = Omit<ComponentProps<"input">, "id"> & {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: FormFieldError;
  registration: UseFormRegisterReturn;
};

function TextField({
  id,
  label,
  optional,
  hint,
  error,
  registration,
  ...inputProps
}: TextFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>
        {label}
        {optional && <Optional />}
      </FieldLabel>
      <Input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
        {...inputProps}
        {...registration}
      />
      {error ? (
        <FieldError id={errorId} errors={[error]} />
      ) : (
        hint && <FieldDescription id={hintId}>{hint}</FieldDescription>
      )}
    </Field>
  );
}

type BeanFormProps = {
  /** The bean to edit. Without one, the form adds a new bean. */
  bean?: BeanDTO;
  onSaved: (bean: BeanDTO) => void;
  onCancel: () => void;
};

export function BeanForm({ bean, onSaved, onCancel }: BeanFormProps) {
  const id = useId();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    control,
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<BeanFormValues, unknown, BeanInput>({
    resolver: zodResolver(beanInputSchema),
    defaultValues: toFormValues(bean),
  });
  const roastLevel = useWatch({ control, name: "roastLevel" });
  const submitLabel = bean
    ? { idle: "Save changes", pending: "Saving…" }
    : { idle: "Add bean", pending: "Adding…" };

  function showErrors(result: ActionFailure) {
    const fields = Object.entries(result.fieldErrors ?? {});
    if (fields.length === 0) {
      setFormError(result.error);
      return;
    }
    fields.forEach(([name, [message]], index) => {
      setError(
        name as keyof BeanFormValues,
        { message },
        { shouldFocus: index === 0 },
      );
    });
  }

  function onSubmit(values: BeanInput) {
    setFormError(null);
    // A transition, so the page refresh from the action's revalidation counts
    // as pending too and the dialog closes with the new data already shown.
    startTransition(async () => {
      let result: ActionResult<BeanDTO>;
      try {
        result = bean
          ? await updateBean(bean.id, values)
          : await createBean(values);
      } catch {
        setFormError(
          "The bean wasn't saved. Check your connection and try again.",
        );
        return;
      }

      if (result.ok) onSaved(result.data);
      else showErrors(result);
    });
  }

  return (
    <form
      onSubmit={(event) =>
        isPending ? event.preventDefault() : handleSubmit(onSubmit)(event)
      }
      noValidate
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex-1 overflow-y-auto px-5.5 py-5">
        <FieldGroup className="gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={`${id}-name`}
              label="Name"
              autoComplete="off"
              error={errors.name}
              registration={register("name")}
            />
            <TextField
              id={`${id}-roaster`}
              label="Roaster"
              autoComplete="off"
              error={errors.roaster}
              registration={register("roaster")}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={`${id}-origin`}
              label="Origin"
              optional
              autoComplete="off"
              error={errors.origin}
              registration={register("origin")}
            />
            <Controller
              control={control}
              name="process"
              render={({ field, fieldState: { error } }) => (
                <Field data-invalid={!!error}>
                  <FieldLabel htmlFor={`${id}-process`}>
                    Process
                    <Optional />
                  </FieldLabel>
                  <Select
                    value={field.value ?? NO_PROCESS}
                    onValueChange={(value) =>
                      field.onChange(value === NO_PROCESS ? null : value)
                    }
                  >
                    <SelectTrigger
                      id={`${id}-process`}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      aria-invalid={!!error}
                      aria-describedby={
                        error ? `${id}-process-error` : undefined
                      }
                      className={cn(
                        "w-full",
                        !field.value && "text-muted-foreground",
                      )}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_PROCESS}>Not set</SelectItem>
                      {PROCESSES.map((process) => (
                        <SelectItem key={process} value={process}>
                          {processLabels[process]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError id={`${id}-process-error`} errors={[error]} />
                </Field>
              )}
            />
          </div>
          <Field data-invalid={!!errors.roastLevel}>
            <div className="flex items-center justify-between gap-2">
              <FieldTitle id={`${id}-roast-level`}>
                Roast level
                <Optional />
              </FieldTitle>
              {roastLevel && (
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="h-auto p-0"
                  aria-label="Clear roast level"
                  onClick={() =>
                    setValue("roastLevel", null, { shouldDirty: true })
                  }
                >
                  Clear
                </Button>
              )}
            </div>
            <div
              role="radiogroup"
              aria-labelledby={`${id}-roast-level`}
              className="grid grid-cols-5 gap-1"
            >
              {ROAST_LEVELS.map((level) => (
                <label
                  key={level}
                  className="flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border px-0.5 py-2 text-center text-xs leading-3.5 has-checked:border-foreground has-checked:ring-1 has-checked:ring-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
                >
                  <input
                    type="radio"
                    value={level}
                    className="sr-only"
                    {...register("roastLevel")}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2 w-full max-w-11 rounded-sm",
                      roastBackground[level],
                    )}
                  />
                  {roastLevelLabels[level]}
                </label>
              ))}
            </div>
            <FieldError errors={[errors.roastLevel]} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={`${id}-roast-date`}
              label="Roast date"
              optional
              type="date"
              error={errors.roastDate}
              registration={register("roastDate")}
            />
            <TextField
              id={`${id}-varietal`}
              label="Varietal"
              optional
              autoComplete="off"
              error={errors.varietal}
              registration={register("varietal")}
            />
          </div>
          <TextField
            id={`${id}-tasting-notes`}
            label="Roaster's tasting notes"
            optional
            autoComplete="off"
            hint="What's on the bag. Your own notes go on each brew."
            error={errors.tastingNotes}
            registration={register("tastingNotes")}
          />
          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}
        </FieldGroup>
      </div>
      <div className="flex justify-end gap-2 border-t px-5.5 py-3.5">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        {/* aria-disabled rather than disabled: a disabled button drops keyboard focus. */}
        <Button type="submit" aria-disabled={isPending}>
          {isPending ? submitLabel.pending : submitLabel.idle}
        </Button>
      </div>
    </form>
  );
}
