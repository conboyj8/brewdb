import { z } from "zod";

import { formatDuration } from "./format";

export const BREW_METHOD_IDS = [
  "V60",
  "KALITA_WAVE",
  "CHEMEX",
  "AEROPRESS",
  "FRENCH_PRESS",
  "CLEVER",
  "ESPRESSO",
  "MOKA_POT",
  "COLD_BREW",
  "OTHER",
] as const;

export type BrewMethod = (typeof BREW_METHOD_IDS)[number];

/** What the ratio is measured against: water in, or (for espresso) beverage out. */
export type RatioBasis = "water" | "yield";

export type ParamField =
  | {
      key: string;
      label: string;
      kind: "number";
      unit?: "g" | "bar" | "h";
      min: number;
      max: number;
      step: number;
    }
  // Whole seconds, entered as m:ss.
  | { key: string; label: string; kind: "duration"; max: number }
  | { key: string; label: string; kind: "boolean" }
  | {
      key: string;
      label: string;
      kind: "select";
      options: readonly { value: string; label: string }[];
    }
  | { key: string; label: string; kind: "text"; maxLength: number };

export type MethodConfig = {
  id: BrewMethod;
  label: string;
  category: "pour-over" | "immersion" | "pressure" | "cold" | "other";
  ratioBasis: RatioBasis;
  defaults: { ratio: number; waterTempC?: number; totalTimeS?: number };
  fields: readonly ParamField[];
};

const pourOverFields = [
  {
    key: "bloomWaterG",
    label: "Bloom water",
    kind: "number",
    unit: "g",
    min: 1,
    max: 500,
    step: 1,
  },
  { key: "bloomTimeS", label: "Bloom time", kind: "duration", max: 600 },
  { key: "pours", label: "Pours", kind: "number", min: 1, max: 20, step: 1 },
  { key: "filter", label: "Filter", kind: "text", maxLength: 60 },
] as const satisfies readonly ParamField[];

const aeroPressFields = [
  { key: "inverted", label: "Inverted", kind: "boolean" },
  { key: "steepTimeS", label: "Steep time", kind: "duration", max: 1200 },
  {
    key: "filterType",
    label: "Filter",
    kind: "select",
    options: [
      { value: "PAPER", label: "Paper" },
      { value: "METAL", label: "Metal" },
    ],
  },
  { key: "pressTimeS", label: "Press time", kind: "duration", max: 300 },
] as const satisfies readonly ParamField[];

const frenchPressFields = [
  { key: "steepTimeS", label: "Steep time", kind: "duration", max: 1800 },
  { key: "skimmed", label: "Skimmed", kind: "boolean" },
] as const satisfies readonly ParamField[];

const cleverFields = [
  { key: "steepTimeS", label: "Steep time", kind: "duration", max: 1200 },
  { key: "drawdownTimeS", label: "Drawdown time", kind: "duration", max: 600 },
] as const satisfies readonly ParamField[];

const espressoFields = [
  { key: "preInfusionS", label: "Pre-infusion", kind: "duration", max: 120 },
  {
    key: "pressureBar",
    label: "Pressure",
    kind: "number",
    unit: "bar",
    min: 1,
    max: 15,
    step: 0.1,
  },
  {
    key: "basketG",
    label: "Basket size",
    kind: "number",
    unit: "g",
    min: 1,
    max: 40,
    step: 1,
  },
] as const satisfies readonly ParamField[];

const mokaPotFields = [
  {
    key: "heat",
    label: "Heat",
    kind: "select",
    options: [
      { value: "LOW", label: "Low" },
      { value: "MEDIUM", label: "Medium" },
      { value: "HIGH", label: "High" },
    ],
  },
  { key: "preheatedWater", label: "Preheated water", kind: "boolean" },
] as const satisfies readonly ParamField[];

const coldBrewFields = [
  {
    key: "steepHours",
    label: "Steep time",
    kind: "number",
    unit: "h",
    min: 1,
    max: 72,
    step: 1,
  },
  { key: "dilution", label: "Dilution", kind: "text", maxLength: 20 },
  { key: "refrigerated", label: "Refrigerated", kind: "boolean" },
] as const satisfies readonly ParamField[];

const methods = {
  V60: {
    id: "V60",
    label: "V60",
    category: "pour-over",
    ratioBasis: "water",
    defaults: { ratio: 16, waterTempC: 94, totalTimeS: 180 },
    fields: pourOverFields,
  },
  KALITA_WAVE: {
    id: "KALITA_WAVE",
    label: "Kalita Wave",
    category: "pour-over",
    ratioBasis: "water",
    defaults: { ratio: 16, waterTempC: 94, totalTimeS: 210 },
    fields: pourOverFields,
  },
  CHEMEX: {
    id: "CHEMEX",
    label: "Chemex",
    category: "pour-over",
    ratioBasis: "water",
    defaults: { ratio: 16, waterTempC: 95, totalTimeS: 270 },
    fields: pourOverFields,
  },
  AEROPRESS: {
    id: "AEROPRESS",
    label: "AeroPress",
    category: "immersion",
    ratioBasis: "water",
    defaults: { ratio: 15, waterTempC: 85, totalTimeS: 120 },
    fields: aeroPressFields,
  },
  FRENCH_PRESS: {
    id: "FRENCH_PRESS",
    label: "French press",
    category: "immersion",
    ratioBasis: "water",
    defaults: { ratio: 15, waterTempC: 95, totalTimeS: 240 },
    fields: frenchPressFields,
  },
  CLEVER: {
    id: "CLEVER",
    label: "Clever Dripper",
    category: "immersion",
    ratioBasis: "water",
    defaults: { ratio: 16, waterTempC: 94, totalTimeS: 180 },
    fields: cleverFields,
  },
  ESPRESSO: {
    id: "ESPRESSO",
    label: "Espresso",
    category: "pressure",
    ratioBasis: "yield",
    defaults: { ratio: 2, waterTempC: 93, totalTimeS: 28 },
    fields: espressoFields,
  },
  MOKA_POT: {
    id: "MOKA_POT",
    label: "Moka pot",
    category: "pressure",
    ratioBasis: "water",
    defaults: { ratio: 10 },
    fields: mokaPotFields,
  },
  COLD_BREW: {
    id: "COLD_BREW",
    label: "Cold brew",
    category: "cold",
    ratioBasis: "water",
    defaults: { ratio: 8 },
    fields: coldBrewFields,
  },
  OTHER: {
    id: "OTHER",
    label: "Other",
    category: "other",
    ratioBasis: "water",
    defaults: { ratio: 16 },
    fields: [],
  },
} as const satisfies { [M in BrewMethod]: MethodConfig & { id: M } };

/** Every method, in the order the method picker shows them. */
export const BREW_METHODS: readonly MethodConfig[] = BREW_METHOD_IDS.map(
  (id) => methods[id],
);

export function getMethod(id: BrewMethod): MethodConfig {
  return methods[id];
}

type ParamValue<F extends ParamField> = F extends { kind: "boolean" }
  ? boolean
  : F extends { kind: "select"; options: readonly { value: infer V }[] }
    ? V
    : F extends { kind: "text" }
      ? string
      : number;

type ParamsShape<Fields extends readonly ParamField[]> = {
  [F in Fields[number] as F["key"]]: z.ZodOptional<z.ZodType<ParamValue<F>>>;
};

const listFormat = new Intl.ListFormat("en-GB", { type: "disjunction" });

function fieldSchema(field: ParamField): z.ZodType {
  const { label } = field;

  switch (field.kind) {
    case "number": {
      const unit = field.unit ? ` ${field.unit}` : "";
      const range = `${label} must be between ${field.min} and ${field.max}${unit}`;
      return z
        .number({ error: range })
        .min(field.min, range)
        .max(field.max, range)
        .multipleOf(
          field.step,
          field.step === 1
            ? `${label} must be a whole number`
            : `${label} must be in steps of ${field.step}${unit}`,
        );
    }
    case "duration": {
      const range = `${label} must be between 0:00 and ${formatDuration(field.max)}`;
      return z
        .number({ error: range })
        .int(`${label} must be a whole number of seconds`)
        .min(0, range)
        .max(field.max, range);
    }
    case "boolean":
      return z.boolean({ error: `${label} must be yes or no` });
    case "select": {
      const choices = listFormat.format(
        field.options.map((option) => option.label),
      );
      return z.enum(
        field.options.map((option) => option.value),
        `${label} must be ${choices}`,
      );
    }
    case "text":
      return z
        .string({ error: `${label} must be text` })
        .trim()
        .max(field.maxLength, `Use ${field.maxLength} characters or fewer`)
        .transform((value) => value || undefined);
  }
}

function paramsSchema<Fields extends readonly ParamField[]>(fields: Fields) {
  // Object.fromEntries can't carry the keys into the type, so restore the
  // shape the fields describe.
  const shape = Object.fromEntries(
    fields.map((field) => [field.key, fieldSchema(field).optional()]),
  ) as ParamsShape<Fields>;
  return z.strictObject(shape);
}

function methodSchema<
  Id extends BrewMethod,
  Fields extends readonly ParamField[],
>({ id, fields }: { id: Id; fields: Fields }) {
  return z.object({ method: z.literal(id), params: paramsSchema(fields) });
}

/**
 * A method and its method-specific params. Zod picks the branch from
 * `method`, so params are checked against that method's fields only, and
 * keys from any other method are rejected.
 */
export const brewParamsSchema = z.discriminatedUnion(
  "method",
  [
    methodSchema(methods.V60),
    methodSchema(methods.KALITA_WAVE),
    methodSchema(methods.CHEMEX),
    methodSchema(methods.AEROPRESS),
    methodSchema(methods.FRENCH_PRESS),
    methodSchema(methods.CLEVER),
    methodSchema(methods.ESPRESSO),
    methodSchema(methods.MOKA_POT),
    methodSchema(methods.COLD_BREW),
    methodSchema(methods.OTHER),
  ],
  { error: "Choose a brew method from the list" },
);

export type BrewParams = z.infer<typeof brewParamsSchema>;
