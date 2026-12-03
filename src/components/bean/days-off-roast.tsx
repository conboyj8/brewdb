import {
  REST_BAR_SEGMENTS,
  daysOffRoast,
  formatDaysOffRoast,
  restBarPosition,
  restStage,
} from "@/lib/beans";
import { cn } from "@/lib/utils";

const stageText = {
  resting: "still resting",
  peak: "at its peak",
  fading: "past its peak",
};

type DaysOffRoastProps = {
  /** YYYY-MM-DD */
  roastDate: string | null;
  /** YYYY-MM-DD */
  today: string;
  className?: string;
};

export function DaysOffRoast({
  roastDate,
  today,
  className,
}: DaysOffRoastProps) {
  if (!roastDate) {
    return (
      <span className={cn("text-muted-foreground", className)}>
        No roast date
      </span>
    );
  }

  const days = daysOffRoast(roastDate, today);

  return (
    <span className={cn("flex items-center gap-2", className)}>
      <span
        aria-hidden="true"
        className="relative grid h-1.5 w-18 shrink-0 gap-0.5"
        style={{
          gridTemplateColumns: REST_BAR_SEGMENTS.map((w) => `${w}fr`).join(" "),
        }}
      >
        <span className="rounded-xs bg-sunken" />
        <span className="rounded-xs bg-balanced/35" />
        <span className="rounded-xs bg-sunken" />
        <span
          className="absolute -top-0.75 h-3 w-0.75 -translate-x-1/2 rounded-xs bg-foreground"
          style={{ left: `${restBarPosition(days)}%` }}
        />
      </span>
      <span>
        {formatDaysOffRoast(days)}
        <span className="sr-only">, {stageText[restStage(days)]}</span>
      </span>
    </span>
  );
}
