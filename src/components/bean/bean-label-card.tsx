import Link from "next/link";
import type { ReactNode } from "react";

import { formatBrewCount, processLabels, roastLevelLabels } from "@/lib/beans";
import { formatAverageStars } from "@/lib/rating";
import { cn } from "@/lib/utils";
import type { BeanStats, BeanWithStatsDTO } from "@/server/data/beans";

import { DaysOffRoast } from "./days-off-roast";
import { roastBackground } from "./roast-colors";

type BeanLabelCardProps = {
  bean: BeanWithStatsDTO;
  /** YYYY-MM-DD, for days off roast. */
  today: string;
  /** Controls shown in the card's top corner, e.g. its overflow menu. */
  actions?: ReactNode;
};

function BrewStats({ brewCount, averageRating }: BeanStats) {
  if (averageRating === null) {
    return <span className="text-muted-foreground">{formatBrewCount(0)}</span>;
  }

  const stars = formatAverageStars(averageRating);
  return (
    <span className="whitespace-nowrap text-muted-foreground">
      {formatBrewCount(brewCount)}, <span aria-hidden="true">{stars} avg</span>
      <span className="sr-only">average {stars} out of 5</span>
    </span>
  );
}

/** A bean shown like the label on its bag: roast band, name, roaster, details. */
export function BeanLabelCard({ bean, today, actions }: BeanLabelCardProps) {
  const archived = bean.archivedAt !== null;
  const roast = bean.roastLevel && roastBackground[bean.roastLevel];
  const details = [
    { term: "Origin", value: bean.origin },
    { term: "Process", value: bean.process && processLabels[bean.process] },
    { term: "Varietal", value: bean.varietal },
  ].filter((detail) => detail.value);

  return (
    <article
      aria-labelledby={`bean-${bean.id}`}
      className={cn(
        "@container relative flex flex-col overflow-hidden rounded-xl border bg-card",
        archived && "grayscale",
      )}
    >
      <div aria-hidden="true" className={cn("h-1.5", roast ?? "bg-line")} />
      <div className="flex flex-1 flex-col gap-2.5 px-4.5 pt-3 pb-4">
        <div className="flex min-h-8 items-center justify-between gap-2">
          {bean.roastLevel && (
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span
                aria-hidden="true"
                className={cn("size-2.5 rounded-sm", roast)}
              />
              {roastLevelLabels[bean.roastLevel]} roast
            </span>
          )}
          {/* Above the stretched link, so the controls stay clickable. */}
          {actions && <div className="relative z-10 ml-auto">{actions}</div>}
        </div>
        <div>
          <h2 id={`bean-${bean.id}`} className="section-title">
            <Link
              href={`/beans/${bean.id}`}
              className="after:absolute after:inset-0 after:rounded-xl hover:underline"
            >
              {bean.name}
            </Link>
          </h2>
          <p className="text-muted-foreground">{bean.roaster}</p>
        </div>
        {details.length > 0 && (
          <dl className="grid grid-cols-[4.5rem_1fr] gap-x-2.5 gap-y-0.5 text-sm">
            {details.map(({ term, value }) => (
              <div key={term} className="contents">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {/* Sized by the card rather than its text, so every card in a row lays
          its footer out the same way. */}
      <div className="flex flex-col gap-1.5 border-t px-4.5 py-3 text-sm @xs:flex-row @xs:flex-wrap @xs:items-center @xs:justify-between @xs:gap-x-3">
        <DaysOffRoast roastDate={bean.roastDate} today={today} />
        <BrewStats
          brewCount={bean.brewCount}
          averageRating={bean.averageRating}
        />
      </div>
    </article>
  );
}
