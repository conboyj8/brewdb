import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Log a brew",
};

export default function LogBrewPage() {
  return (
    <>
      <PageHeader title="Log a brew" />
      <p className="text-muted-foreground">
        The brew form arrives with brew logging.
      </p>
    </>
  );
}
