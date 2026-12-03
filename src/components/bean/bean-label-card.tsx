import Link from "next/link";
import type { ReactNode } from "react";

import { processLabels, roastLevelLabels } from "@/lib/beans";
import { cn } from "@/lib/utils";
import type { BeanDTO } from "@/server/data/beans";

import { DaysOffRoast } from "./days-off-roast";
import { roastBackground } from "./roast-colors";

type BeanLabelCardProps = {
  bean: BeanDTO;
  /** YYYY-MM-DD, for days off roast. */
  today: string;
  /** Controls shown in the card's top corner, e.g. its overflow menu. */
  actions?: ReactNode;
};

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
      className="relative flex flex-col overflow-hidden rounded-xl border bg-card"
    >
      <div
        aria-hidden="true"
        className={cn("h-1.5", roast ?? "bg-line", archived && "grayscale")}
      />
      <div className="flex flex-1 flex-col gap-2.5 px-4.5 pt-3 pb-4">
        <div className="flex min-h-8 items-center justify-between gap-2">
          {bean.roastLevel && (
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span
                aria-hidden="true"
                className={cn(
                  "size-2.5 rounded-sm",
                  roast,
                  archived && "grayscale",
                )}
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
      <div className="flex items-center justify-between gap-3 border-t px-4.5 py-3 text-sm">
        <DaysOffRoast roastDate={bean.roastDate} today={today} />
      </div>
    </article>
  );
}
