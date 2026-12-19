"use client";

import { type ComponentProps, useState } from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { formatDuration, parseDecimal, parseDuration } from "@/lib/format";
import { parseRatio } from "@/lib/ratio";

/** How a number is written in the input and read back from what's typed. */
export type NumberFormat = {
  /** Null when the text can't be read. */
  parse: (text: string) => number | null;
  format: (value: number) => string;
  inputMode?: "decimal" | "numeric";
};

export const decimalFormat: NumberFormat = {
  parse: parseDecimal,
  format: String,
  inputMode: "decimal",
};

// No inputMode: the phone keyboards it picks have no colon.
export const durationFormat: NumberFormat = {
  parse: parseDuration,
  format: formatDuration,
};

export const ratioFormat: NumberFormat = {
  parse: parseRatio,
  format: String,
  inputMode: "decimal",
};

/** Blank is null; text that can't be read is NaN, which the schema rejects. */
function read(text: string, { parse }: NumberFormat): number | null {
  if (text.trim() === "") return null;
  return parse(text) ?? Number.NaN;
}

function write(value: number | null, { format }: NumberFormat): string {
  return value === null || Number.isNaN(value) ? "" : format(value);
}

type NumberInputProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "prefix"
> & {
  value: number | null;
  onValueChange: (value: number | null) => void;
  format?: NumberFormat;
  /** Shown before the number, e.g. "1:" for a ratio. */
  prefix?: string;
  /** Shown after the number, e.g. "g". */
  unit?: string;
};

/**
 * A number typed as text. It keeps what's typed, so "15." or "2:5" can be
 * finished, and rewrites it only when the value is changed from outside:
 * a method default, or the water following the dose.
 */
export function NumberInput({
  value,
  onValueChange,
  format = decimalFormat,
  prefix,
  unit,
  ...inputProps
}: NumberInputProps) {
  const [text, setText] = useState(() => write(value, format));
  const [lastValue, setLastValue] = useState(value);

  // Adjusting state while rendering, rather than in an effect, so the new
  // text shows in the same render as the new value.
  if (!Object.is(value, lastValue)) {
    setLastValue(value);
    if (!Object.is(read(text, format), value)) {
      setText(write(value, format));
    }
  }

  return (
    <InputGroup>
      {prefix && (
        <InputGroupAddon aria-hidden="true">
          <InputGroupText className="text-lg readout">{prefix}</InputGroupText>
        </InputGroupAddon>
      )}
      <InputGroupInput
        {...inputProps}
        type="text"
        inputMode={format.inputMode}
        autoComplete="off"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          onValueChange(read(event.target.value, format));
        }}
        className="text-lg readout"
      />
      {unit && (
        <InputGroupAddon align="inline-end" aria-hidden="true">
          {unit}
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
