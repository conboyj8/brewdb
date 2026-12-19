import { methodIcons } from "@/components/icons/methods";
import { formatRoasterLine } from "@/lib/beans";
import { type BrewMethod, getMethod } from "@/lib/brew-methods";
import { cn } from "@/lib/utils";

import type { BeanOption } from "./bean-picker";
import { RecipeReadout } from "./recipe-readout";

type ReadoutBarProps = {
  method: BrewMethod;
  doseG: number | null;
  ratio: number | null;
  outputG: number | null;
  waterTempC: number | null;
  totalTimeS: number | null;
  bean?: BeanOption;
  /** YYYY-MM-DD, for days off roast. */
  today: string;
};

function Divider({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("w-px shrink-0 self-stretch bg-line", className)}
    />
  );
}

/** The recipe so far, pinned above the form as it's filled in. */
export function ReadoutBar({
  method,
  doseG,
  ratio,
  outputG,
  waterTempC,
  totalTimeS,
  bean,
  today,
}: ReadoutBarProps) {
  const { label, ratioBasis } = getMethod(method);
  const Icon = methodIcons[method];

  return (
    <div className="sticky top-0 z-10 flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 sm:gap-5 sm:px-5 sm:py-3.5">
      <span className="flex shrink-0 items-center gap-2 font-semibold">
        <Icon className="size-6 sm:size-7" />
        <span className="max-sm:sr-only">{label}</span>
      </span>
      <Divider />
      <RecipeReadout
        basis={ratioBasis}
        doseG={doseG}
        ratio={ratio}
        outputG={outputG}
        tempC={waterTempC}
        timeS={totalTimeS}
        size="lg"
        // The bean name gives way first. Clipped rather than scrolled: a
        // scrolling box would become a tab stop.
        className="min-w-0 overflow-x-clip max-sm:readout-md sm:shrink-0"
      />
      {bean && (
        <>
          <Divider className="max-lg:hidden" />
          <span className="min-w-0 flex-1 text-sm max-lg:hidden">
            <span className="block truncate font-semibold">{bean.name}</span>
            <span className="block truncate text-muted-foreground">
              {formatRoasterLine(bean, today)}
            </span>
          </span>
        </>
      )}
    </div>
  );
}
