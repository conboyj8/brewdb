import Link from "next/link";

import { beanShelfHref } from "@/lib/beans";
import { cn } from "@/lib/utils";

type ShelfTabsProps = {
  archived: boolean;
  /** Kept when switching tabs. */
  q: string;
  counts: { shelf: number; archived: number };
};

/**
 * On the shelf / Archived. Links rather than ARIA tabs: each one is a URL the
 * server renders, so they behave like any other navigation.
 */
export function ShelfTabs({ archived, q, counts }: ShelfTabsProps) {
  const tabs = [
    { label: "On the shelf", count: counts.shelf, archived: false },
    { label: "Archived", count: counts.archived, archived: true },
  ];

  return (
    <nav aria-label="Bean shelf">
      <ul className="inline-flex overflow-hidden rounded-lg border border-input bg-card">
        {tabs.map((tab, index) => (
          <li key={tab.label} className={cn(index > 0 && "border-l")}>
            <Link
              href={beanShelfHref({ archived: tab.archived, q })}
              aria-current={tab.archived === archived ? "page" : undefined}
              className="flex h-9 items-center gap-1.5 px-3 text-sm font-semibold hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
            >
              {tab.label}{" "}
              <span className="font-normal opacity-75">{tab.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
