import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        actions={
          <>
            <SignOutButton />
            <Button asChild>
              <Link href="/brews/new">
                <PlusIcon />
                Log a brew
              </Link>
            </Button>
          </>
        }
      />
      <p className="text-muted-foreground">
        Nothing logged yet. Your recent brews and best recipes will show up
        here.
      </p>
    </>
  );
}
