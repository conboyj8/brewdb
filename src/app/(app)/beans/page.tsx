import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";

import { BeanActionsMenu } from "@/components/bean/bean-actions-menu";
import { BeanFormDialog } from "@/components/bean/bean-form-dialog";
import { BeanLabelCard } from "@/components/bean/bean-label-card";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { todayInUTC } from "@/lib/beans";
import { listBeans } from "@/server/data/beans";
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

export default async function BeanShelfPage() {
  const user = await requireUser();
  const beans = await listBeans(user.id);
  // UTC until the user's time zone is stored with their preferences.
  const today = todayInUTC();

  return (
    <>
      <PageHeader
        title="Bean shelf"
        description="The bags you're brewing with, one tap away when you log a brew."
        actions={<AddBeanButton />}
      />
      {beans.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {beans.map((bean) => (
            <li key={bean.id} className="grid">
              <BeanLabelCard
                bean={bean}
                today={today}
                actions={<BeanActionsMenu bean={bean} />}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-10 text-center">
          <p className="max-w-md text-muted-foreground">
            No beans on the shelf yet. Add the bag you&apos;re brewing with so
            it&apos;s one tap next time.
          </p>
          <AddBeanButton />
        </div>
      )}
    </>
  );
}
