"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import {
  Controller,
  type FieldPath,
  type Resolver,
  useForm,
  useWatch,
} from "react-hook-form";
import { toast } from "sonner";

import { BeanFormDialog } from "@/components/bean/bean-form-dialog";
import { FormField } from "@/components/form-field";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldTitle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { ActionFailure, ActionResult } from "@/lib/action-result";
import { type BrewMethod, getMethod } from "@/lib/brew-methods";
import { toDateTimeLocal } from "@/lib/format";
import { type DefaultedField, switchMethod } from "@/lib/method-defaults";
import { type RatioAction, type RatioState, ratioReducer } from "@/lib/ratio";
import {
  type BrewFormValues,
  type BrewInput,
  brewInputSchema,
} from "@/lib/validations/brew";
import { createBrew } from "@/server/actions/brews";
import type { BrewDTO } from "@/server/data/brews";

import { type BeanOption, BeanPicker } from "./bean-picker";
import { FormSection } from "./form-section";
import { MethodPicker } from "./method-picker";
import { NumberInput, durationFormat } from "./number-input";
import { RatingInput } from "./rating-input";
import { RatioFields, outputField } from "./ratio-fields";
import { ReadoutBar } from "./readout-bar";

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

type BrewFormProps = {
  /** The beans on the shelf, newest first. */
  beans: readonly BeanOption[];
  /** Grinders from earlier brews, offered as suggestions. */
  grinders: readonly string[];
  /** YYYY-MM-DD, for days off roast. */
  today: string;
};

export function BrewForm({ beans, grinders, today }: BrewFormProps) {
  const id = useId();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [addingBean, setAddingBean] = useState(false);
  const [addedBeans, setAddedBeans] = useState<BeanOption[]>([]);
  const addBeanButton = useRef<HTMLButtonElement>(null);
  const beanPicker = useRef<HTMLButtonElement>(null);
  // Where focus goes when the Add bean dialog closes: back to Add bean, or to
  // the picker once it shows the new bean.
  const focusAfterAddingBean = useRef<HTMLElement | null>(null);
  // The ratio is display state; the form submits the dose and output.
  const [ratio, setRatio] = useState<number | null>(
    getMethod(DEFAULT_METHOD).defaults.ratio,
  );
  // Read only in event handlers, so a ref: changing it needn't re-render.
  const touched = useRef(new Set<DefaultedField>());
  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    setError,
    formState: { errors, isSubmitted },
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
  const [method, doseG, waterG, yieldG, waterTempC, totalTimeS, beanId] =
    useWatch({
      control,
      name: [
        "method",
        "doseG",
        "waterG",
        "yieldG",
        "waterTempC",
        "totalTimeS",
        "beanId",
      ],
    });
  const basis = getMethod(method).ratioBasis;
  // After a failed save, fields filled in for the user are checked again too,
  // like the ones they type in.
  const setOptions = { shouldDirty: true, shouldValidate: isSubmitted };

  // The server doesn't know the user's time zone, so "now" is filled in once
  // the form is running in the browser.
  useEffect(() => {
    if (!getValues("brewedAt")) {
      setValue("brewedAt", new Date().toISOString());
    }
  }, [getValues, setValue]);

  // A bean added here shows straight away, even before the page's own list
  // is refreshed to include it.
  const beanOptions = [
    ...addedBeans.filter((added) => !beans.some(({ id }) => id === added.id)),
    ...beans,
  ];

  function currentRecipe(): RatioState {
    return {
      basis,
      doseG: getValues("doseG") ?? null,
      ratio,
      outputG: getValues(outputField[basis]) ?? null,
    };
  }

  function showRecipe(recipe: RatioState) {
    setRatio(recipe.ratio);
    setValue("doseG", recipe.doseG, setOptions);
    setValue(outputField[recipe.basis], recipe.outputG, setOptions);
  }

  function dispatchRatio(action: RatioAction) {
    // Editing the water or yield sets the ratio, so it counts as touching it.
    if (action.type !== "dose") touched.current.add("ratio");
    showRecipe(ratioReducer(currentRecipe(), action));
  }

  function changeMethod(next: BrewMethod) {
    const recipe = currentRecipe();
    const fields = switchMethod(
      {
        recipe,
        waterTempC: getValues("waterTempC") ?? null,
        totalTimeS: getValues("totalTimeS") ?? null,
        touched: touched.current,
      },
      getMethod(next),
    );

    touched.current = new Set(fields.touched);
    if (fields.recipe.basis !== recipe.basis) {
      // The old output isn't part of this brew now. Clear it so something
      // half-typed there can't fail validation where nobody can see it.
      setValue(outputField[recipe.basis], null);
    }
    showRecipe(fields.recipe);
    setValue("waterTempC", fields.waterTempC, setOptions);
    setValue("totalTimeS", fields.totalTimeS, setOptions);
  }

  function showErrors(result: ActionFailure) {
    const fields = Object.entries(result.fieldErrors ?? {});
    if (fields.length === 0) {
      setFormError(result.error);
      return;
    }
    fields.forEach(([name, [message]], index) => {
      setError(
        name as FieldPath<BrewFormValues>,
        { message },
        { shouldFocus: index === 0 },
      );
    });
  }

  function save() {
    setFormError(null);
    // The form's own values rather than the resolver's output: the action
    // parses them with the same schema, and expects the time as a string.
    const values = getValues();
    // A transition, so the button stays pending until the dashboard shows.
    startTransition(async () => {
      let result: ActionResult<BrewDTO>;
      try {
        result = await createBrew(values);
      } catch {
        setFormError(
          "The brew wasn't saved. Check your connection and try again.",
        );
        return;
      }

      if (!result.ok) {
        showErrors(result);
        return;
      }
      toast.success("Brew saved");
      router.push("/dashboard");
    });
  }

  function openAddBean() {
    focusAfterAddingBean.current = addBeanButton.current;
    setAddingBean(true);
  }

  function selectAddedBean(bean: BeanOption) {
    setAddedBeans((added) => [bean, ...added]);
    setValue("beanId", bean.id, setOptions);
    focusAfterAddingBean.current = beanPicker.current;
  }

  return (
    <>
      <form
        onSubmit={(event) =>
          isPending ? event.preventDefault() : handleSubmit(save)(event)
        }
        noValidate
      >
        <PageHeader
          title="Log a brew"
          actions={
            <>
              <Button variant="ghost" asChild>
                <Link href="/dashboard">Cancel</Link>
              </Button>
              {/* aria-disabled rather than disabled: a disabled button drops keyboard focus. */}
              <Button type="submit" aria-disabled={isPending}>
                <CheckIcon aria-hidden="true" />
                {isPending ? "Saving…" : "Save brew"}
              </Button>
            </>
          }
        />
        <div className="flex max-w-3xl flex-col gap-4">
          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}
          <ReadoutBar
            method={method}
            doseG={doseG ?? null}
            ratio={ratio}
            outputG={(basis === "water" ? waterG : yieldG) ?? null}
            waterTempC={waterTempC ?? null}
            totalTimeS={totalTimeS ?? null}
            bean={beanOptions.find((bean) => bean.id === beanId)}
            today={today}
          />
          <FormSection title="Method" titleId={`${id}-method`}>
            <Controller
              control={control}
              name="method"
              render={({ field }) => (
                <MethodPicker
                  name={field.name}
                  labelledBy={`${id}-method`}
                  value={field.value}
                  onChange={(next) => {
                    changeMethod(next);
                    field.onChange(next);
                  }}
                />
              )}
            />
          </FormSection>
          <FormSection title="Coffee">
            <div className="grid items-start gap-4 sm:grid-cols-[1.6fr_1fr]">
              <Controller
                control={control}
                name="beanId"
                render={({ field, fieldState: { error } }) => (
                  <FormField
                    id={`${id}-bean`}
                    label="Bean"
                    error={error}
                    hint={
                      <>
                        Not on the shelf?{" "}
                        <Button
                          ref={addBeanButton}
                          type="button"
                          variant="link"
                          size="xs"
                          className="h-auto p-0 text-sm"
                          onClick={openAddBean}
                        >
                          Add bean
                        </Button>
                      </>
                    }
                  >
                    {(controlProps, labelId) => (
                      <BeanPicker
                        {...controlProps}
                        labelId={labelId}
                        ref={(element) => {
                          field.ref(element);
                          beanPicker.current = element;
                        }}
                        beans={beanOptions}
                        today={today}
                        value={field.value ?? null}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                      />
                    )}
                  </FormField>
                )}
              />
              <Controller
                control={control}
                name="brewedAt"
                render={({ field, fieldState: { error } }) => (
                  <FormField
                    id={`${id}-brewed-at`}
                    label="Brewed at"
                    error={error}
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
            <RatioFields
              control={control}
              idPrefix={id}
              basis={basis}
              ratio={ratio}
              dispatch={dispatchRatio}
            />
            <div className="mt-5 grid grid-cols-2 items-start gap-4 lg:grid-cols-[1fr_1.35fr_1fr_1fr]">
              <Controller
                control={control}
                name="waterTempC"
                render={({ field, fieldState: { error } }) => (
                  <FormField
                    id={`${id}-water-temp`}
                    label="Water temperature"
                    unit="°C"
                    error={error}
                  >
                    {(controlProps) => (
                      <NumberInput
                        {...controlProps}
                        ref={field.ref}
                        name={field.name}
                        unit="°C"
                        value={field.value ?? null}
                        onValueChange={(value) => {
                          touched.current.add("waterTempC");
                          field.onChange(value);
                        }}
                        onBlur={field.onBlur}
                      />
                    )}
                  </FormField>
                )}
              />
              <FormField
                id={`${id}-grinder`}
                label="Grinder"
                error={errors.grinder}
              >
                {(controlProps) => (
                  <>
                    <Input
                      {...controlProps}
                      autoComplete="off"
                      list={grinders.length > 0 ? `${id}-grinders` : undefined}
                      {...register("grinder")}
                    />
                    {grinders.length > 0 && (
                      <datalist id={`${id}-grinders`}>
                        {grinders.map((grinder) => (
                          <option key={grinder} value={grinder} />
                        ))}
                      </datalist>
                    )}
                  </>
                )}
              </FormField>
              <FormField
                id={`${id}-grind-setting`}
                label="Grind setting"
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
              <Controller
                control={control}
                name="totalTimeS"
                render={({ field, fieldState: { error } }) => (
                  <FormField
                    id={`${id}-total-time`}
                    label="Total time"
                    unit="m:ss"
                    error={error}
                  >
                    {(controlProps) => (
                      <NumberInput
                        {...controlProps}
                        ref={field.ref}
                        name={field.name}
                        format={durationFormat}
                        unit="m:ss"
                        value={field.value ?? null}
                        onValueChange={(value) => {
                          touched.current.add("totalTimeS");
                          field.onChange(value);
                        }}
                        onBlur={field.onBlur}
                      />
                    )}
                  </FormField>
                )}
              />
            </div>
          </FormSection>
          <FormSection title="How was it">
            <Controller
              control={control}
              name="rating"
              render={({ field, fieldState: { error } }) => (
                <Field data-invalid={!!error}>
                  <FieldTitle id={`${id}-rating`}>Rating</FieldTitle>
                  <RatingInput
                    ref={field.ref}
                    name={field.name}
                    labelledBy={`${id}-rating`}
                    describedBy={error ? `${id}-rating-error` : undefined}
                    invalid={!!error}
                    value={field.value ?? null}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                  <FieldError id={`${id}-rating-error`} errors={[error]} />
                </Field>
              )}
            />
          </FormSection>
        </div>
      </form>
      {/* Outside the form: React events bubble through portals, so the bean
          form's submit would otherwise reach this form too. */}
      <BeanFormDialog
        open={addingBean}
        onOpenChange={setAddingBean}
        returnFocusTo={focusAfterAddingBean}
        onSaved={selectAddedBean}
      />
    </>
  );
}
