import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { BeanActionsMenu } from "@/components/bean/bean-actions-menu";
import { BeanFormDialog } from "@/components/bean/bean-form-dialog";
import { BeanLabelCard } from "@/components/bean/bean-label-card";
import { BeanSearch } from "@/components/bean/bean-search";
import { RestoreBeanButton } from "@/components/bean/restore-bean-button";
import { ShelfTabs } from "@/components/bean/shelf-tabs";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { beanShelfHref, todayInUTC } from "@/lib/beans";
import { firstParam } from "@/lib/search-params";
import { countBeans, listBeans } from "@/server/data/beans";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Bean shelf",
};

function AddBeanButton() {
  return (
    <BeanFormDialog
      trigger={
        <Button>
          <PlusIcon />
          Add bean
        </Button>
      }
    />
  );
}

function EmptyState({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-10 text-center">
      <p className="max-w-md text-muted-foreground">{children}</p>
      {action}
    </div>
  );
}

export default async function BeanShelfPage({
  searchParams,
}: PageProps<"/beans">) {
  const params = await searchParams;
  const archived = firstParam(params.tab) === "archived";
  const q = firstParam(params.q)?.trim() ?? "";
  const user = await requireUser();
  const [beans, counts] = await Promise.all([
    listBeans(user.id, { archived, q }),
    countBeans(user.id),
  ]);
  // UTC until the user's time zone is stored with their preferences.
  const today = todayInUTC();

  return (
    <>
      <PageHeader
        title="Bean shelf"
        description="The bags you're brewing with, one tap away when you log a brew."
        actions={<AddBeanButton />}
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <ShelfTabs archived={archived} q={q} counts={counts} />
        <BeanSearch q={q} archived={archived} />
      </div>
      {/* Announces the result count as the search changes. */}
      <p role="status" className="sr-only">
        {q &&
          `${beans.length} ${beans.length === 1 ? "bean matches" : "beans match"} "${q}"`}
      </p>
      {beans.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {beans.map((bean) => (
            <li key={bean.id} className="grid">
              <BeanLabelCard
                bean={bean}
                today={today}
                actions={
                  archived ? (
                    <RestoreBeanButton id={bean.id} name={bean.name} />
                  ) : (
                    <BeanActionsMenu bean={bean} />
                  )
                }
              />
            </li>
          ))}
        </ul>
      ) : q ? (
        <EmptyState
          action={
            <Button variant="outline" asChild>
              <Link href={beanShelfHref({ archived })}>Clear search</Link>
            </Button>
          }
        >
          No beans match &ldquo;{q}&rdquo;.
        </EmptyState>
      ) : archived ? (
        <EmptyState>
          Nothing archived. When a bag is finished, archive it to clear the
          shelf; its brews stay in your log.
        </EmptyState>
      ) : (
        <EmptyState action={<AddBeanButton />}>
          No beans on the shelf yet. Add the bag you&apos;re brewing with so
          it&apos;s one tap next time.
        </EmptyState>
      )}
    </>
  );
}
