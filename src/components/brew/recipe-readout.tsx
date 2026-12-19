import type { CSSProperties, ReactNode } from "react";

import type { RatioBasis } from "@/lib/brew-methods";
import { EN_DASH, formatDecimal, formatDuration } from "@/lib/format";
import { computeRatio } from "@/lib/ratio";
import { cn } from "@/lib/utils";

type RecipeReadoutProps = {
  /** Espresso is measured by yield (beverage out); other methods by water in. */
  basis: RatioBasis;
  doseG: number | null;
  outputG: number | null;
  /** Shown as given; otherwise worked out from the dose and output. */
  ratio?: number | null;
  /** null shows an en dash; leaving both tempC and timeS out hides the group. */
  tempC?: number | null;
  timeS?: number | null;
  size?: "sm" | "md" | "lg" | "xl";
  /** Counts a whole-gram water figure up from zero once, like a scale. */
  countUp?: boolean;
  className?: string;
};

const sizeClasses = {
  sm: "readout-sm",
  md: "readout-md",
  lg: "readout-lg",
  xl: "readout-xl",
};

function Unit({ children }: { children: ReactNode }) {
  return (
    <span className="ml-[0.12em] text-[max(0.45em,11px)] font-medium tracking-normal text-muted-foreground font-stretch-100%">
      {children}
    </span>
  );
}

function Operator({ children }: { children: ReactNode }) {
  return (
    <span className="mx-[0.28em] text-[max(0.6em,12px)] font-normal text-muted-foreground">
      {children}
    </span>
  );
}

function Figure({ value, unit }: { value: string; unit?: string }) {
  return (
    <span>
      {value}
      {unit && value !== EN_DASH && <Unit>{unit}</Unit>}
    </span>
  );
}

function spoken(label: string, value: string, unit = "") {
  return value === EN_DASH
    ? `${label} not set`
    : `${label} ${value}${unit && ` ${unit}`}`;
}

export function RecipeReadout({
  basis,
  doseG,
  outputG,
  ratio: givenRatio,
  tempC,
  timeS,
  size = "md",
  countUp = false,
  className,
}: RecipeReadoutProps) {
  const ratio =
    givenRatio === undefined ? computeRatio(doseG, outputG) : givenRatio;

  const dose = formatDecimal(doseG, 1);
  const ratioText = formatDecimal(ratio, 1);
  const output = formatDecimal(outputG, basis === "yield" ? 1 : 0);
  const temp =
    tempC == null
      ? EN_DASH
      : formatDecimal(tempC, Number.isInteger(tempC) ? 0 : 1);
  const time = formatDuration(timeS);
  const showExtras = tempC !== undefined || timeS !== undefined;

  const description = [
    spoken("Dose", dose, "g"),
    spoken("ratio", ratioText === EN_DASH ? EN_DASH : `1:${ratioText}`),
    spoken(basis, output, "g"),
    ...(showExtras
      ? [spoken("temperature", temp, "°C"), spoken("time", time)]
      : []),
  ].join(", ");

  return (
    <span className={cn(sizeClasses[size], className)}>
      <span className="sr-only">{description}</span>
      <span
        aria-hidden="true"
        className="inline-flex items-baseline whitespace-nowrap"
      >
        <Figure value={dose} unit="g" />
        <Operator>×</Operator>
        <span>{ratioText}</span>
        <Operator>=</Operator>
        {countUp && basis === "water" && outputG != null ? (
          <span>
            <span
              className="count-up"
              style={{ "--count-to": Math.round(outputG) } as CSSProperties}
            />
            <Unit>g</Unit>
          </span>
        ) : (
          <Figure value={output} unit={basis === "yield" ? "g out" : "g"} />
        )}
        {showExtras && (
          <span className="ml-[0.6em] inline-flex items-baseline gap-[0.5em] border-l border-line pl-[0.6em] text-[0.72em]">
            <Figure value={temp} unit="°C" />
            <span>{time}</span>
          </span>
        )}
      </span>
    </span>
  );
}
