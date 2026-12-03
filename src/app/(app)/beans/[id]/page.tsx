import { ChevronLeftIcon, PencilIcon, PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type ReactNode, cache } from "react";

import { BeanArchiveButton } from "@/components/bean/bean-archive-button";
import { BeanFormDialog } from "@/components/bean/bean-form-dialog";
import { DaysOffRoast } from "@/components/bean/days-off-roast";
import { roastBackground } from "@/components/bean/roast-colors";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  beanShelfHref,
  processLabels,
  roastLevelLabels,
  todayInUTC,
} from "@/lib/beans";
import { formatCalendarDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getBean } from "@/server/data/beans";
import { requireUser } from "@/server/session";

// Shared by generateMetadata and the page, so the bean is loaded once.
const loadBean = cache(async (id: string) => {
  const user = await requireUser();
  return getBean(user.id, id);
});

export async function generateMetadata({
  params,
}: PageProps<"/beans/[id]">): Promise<Metadata> {
  const bean = await loadBean((await params).id);
  return { title: bean?.name ?? "Bean not found" };
}

function Detail({
  term,
  children,
  wide,
}: {
  term: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={cn(wide && "sm:col-span-2")}>
      <dt className="text-sm text-muted-foreground">{term}</dt>
      <dd className="mt-1">
        {children ?? <span className="text-muted-foreground">Not set</span>}
      </dd>
    </div>
  );
}

export default async function BeanPage({ params }: PageProps<"/beans/[id]">) {
  const bean = await loadBean((await params).id);
  // Someone else's bean comes back as null too, so it gets the same 404.
  if (!bean) notFound();

  const archived = bean.archivedAt !== null;
  const roast = bean.roastLevel && roastBackground[bean.roastLevel];
  // UTC until the user's time zone is stored with their preferences.
  const today = todayInUTC();

  return (
    <>
      <Link
        href={beanShelfHref({ archived })}
        className="mb-3 inline-flex items-center gap-1 rounded-sm text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeftIcon aria-hidden="true" className="size-4" />
        Bean shelf
      </Link>
      <PageHeader
        title={bean.name}
        description={bean.roaster}
        actions={
          <>
            <BeanFormDialog
              bean={bean}
              trigger={
                <Button variant="outline">
                  <PencilIcon />
                  Edit
                </Button>
              }
            />
            <BeanArchiveButton id={bean.id} archived={archived} />
          </>
        }
      />
      {bean.archivedAt && (
        <p className="mb-4 rounded-lg border bg-sunken px-4 py-3 text-sm">
          Archived on {formatCalendarDate(bean.archivedAt)}. It won&apos;t be
          offered when you log a brew, and its brews stay in your log.
        </p>
      )}
      <section
        aria-labelledby="bean-details"
        className={cn(
          "overflow-hidden rounded-xl border bg-card",
          archived && "grayscale",
        )}
      >
        <div aria-hidden="true" className={cn("h-1.5", roast ?? "bg-line")} />
        <h2 id="bean-details" className="sr-only">
          Details
        </h2>
        <dl className="grid gap-x-8 gap-y-4 px-5 py-4.5 sm:grid-cols-2">
          <Detail term="Roast level">
            {bean.roastLevel && (
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={cn("size-2.5 rounded-sm", roast)}
                />
                {roastLevelLabels[bean.roastLevel]}
              </span>
            )}
          </Detail>
          <Detail term="Roast date">
            {bean.roastDate && (
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {formatCalendarDate(bean.roastDate)}
                <DaysOffRoast
                  roastDate={bean.roastDate}
                  today={today}
                  className="text-sm text-muted-foreground"
                />
              </span>
            )}
          </Detail>
          <Detail term="Origin">{bean.origin}</Detail>
          <Detail term="Process">
            {bean.process && processLabels[bean.process]}
          </Detail>
          <Detail term="Varietal">{bean.varietal}</Detail>
          <Detail term="Roaster's tasting notes" wide>
            {bean.tastingNotes}
          </Detail>
        </dl>
      </section>
      <section aria-labelledby="bean-brews" className="mt-8">
        <h2 id="bean-brews" className="mb-3 section-title">
          Brews
        </h2>
        <EmptyState
          action={
            !archived && (
              <Button asChild>
                <Link href="/brews/new">
                  <PlusIcon />
                  Log a brew
                </Link>
              </Button>
            )
          }
        >
          No brews with this bean yet.
        </EmptyState>
      </section>
    </>
  );
}
