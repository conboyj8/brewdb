"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useId } from "react";
import { Controller, type Resolver, useForm } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type BrewMethod, getMethod } from "@/lib/brew-methods";
import { toDateTimeLocal } from "@/lib/format";
import {
  type BrewFormValues,
  type BrewInput,
  brewInputSchema,
} from "@/lib/validations/brew";

import { FormSection } from "./form-section";
import { MethodPicker } from "./method-picker";

const DEFAULT_METHOD: BrewMethod = "V60";

function initialValues(method: BrewMethod): BrewFormValues {
  const { defaults } = getMethod(method);
  return {
    method,
    params: {},
    beanId: null,
    brewedAt: "",
    doseG: null,
    waterG: null,
    yieldG: null,
    waterTempC: defaults.waterTempC ?? null,
    totalTimeS: defaults.totalTimeS ?? null,
    grinder: "",
    grindSetting: "",
    rating: null,
    extraction: null,
    acidity: null,
    sweetness: null,
    body: null,
    bitterness: null,
    notes: "",
    nextTime: "",
  };
}

export function BrewForm() {
  const id = useId();
  const {
    control,
    register,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<BrewFormValues, unknown, BrewInput>({
    // The form holds a blank dose or rating as null, which the schema's input
    // type doesn't allow; the schema rejects it at runtime with the right
    // message, so only the type needs widening.
    resolver: zodResolver(brewInputSchema) as Resolver<
      BrewFormValues,
      unknown,
      BrewInput
    >,
    defaultValues: initialValues(DEFAULT_METHOD),
  });

  // The server doesn't know the user's time zone, so "now" is filled in once
  // the form is running in the browser.
  useEffect(() => {
    if (!getValues("brewedAt")) {
      setValue("brewedAt", new Date().toISOString());
    }
  }, [getValues, setValue]);

  return (
    <form noValidate>
      <PageHeader
        title="Log a brew"
        actions={
          <Button variant="ghost" asChild>
            <Link href="/dashboard">Cancel</Link>
          </Button>
        }
      />
      <div className="flex max-w-3xl flex-col gap-4">
        <FormSection title="Method" titleId={`${id}-method`}>
          <Controller
            control={control}
            name="method"
            render={({ field }) => (
              <MethodPicker
                name={field.name}
                labelledBy={`${id}-method`}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </FormSection>
        <FormSection title="Coffee">
          <div className="grid gap-4 sm:grid-cols-[1.6fr_1fr]">
            <Controller
              control={control}
              name="brewedAt"
              render={({ field, fieldState: { error } }) => (
                <FormField
                  id={`${id}-brewed-at`}
                  label="Brewed at"
                  error={error}
                  className="sm:col-start-2"
                >
                  {(controlProps) => (
                    <Input
                      {...controlProps}
                      ref={field.ref}
                      name={field.name}
                      type="datetime-local"
                      value={
                        field.value
                          ? toDateTimeLocal(new Date(field.value))
                          : ""
                      }
                      onChange={(event) =>
                        field.onChange(
                          event.target.value &&
                            new Date(event.target.value).toISOString(),
                        )
                      }
                      onBlur={field.onBlur}
                    />
                  )}
                </FormField>
              )}
            />
          </div>
        </FormSection>
        <FormSection title="Recipe">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id={`${id}-grinder`}
              label="Grinder"
              optional
              error={errors.grinder}
            >
              {(controlProps) => (
                <Input
                  {...controlProps}
                  autoComplete="off"
                  {...register("grinder")}
                />
              )}
            </FormField>
            <FormField
              id={`${id}-grind-setting`}
              label="Grind setting"
              optional
              error={errors.grindSetting}
            >
              {(controlProps) => (
                <Input
                  {...controlProps}
                  autoComplete="off"
                  {...register("grindSetting")}
                />
              )}
            </FormField>
          </div>
        </FormSection>
      </div>
    </form>
  );
}
