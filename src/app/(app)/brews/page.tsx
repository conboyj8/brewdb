import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Brew log",
};

export default function BrewLogPage() {
  return (
    <>
      <PageHeader
        title="Brew log"
        actions={
          <Button asChild>
            <Link href="/brews/new">
              <PlusIcon />
              Log a brew
            </Link>
          </Button>
        }
      />
      <p className="text-muted-foreground">No brews logged yet.</p>
    </>
  );
}
