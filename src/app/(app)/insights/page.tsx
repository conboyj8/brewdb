import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Insights",
};

export default function InsightsPage() {
  return (
    <>
      <PageHeader title="Insights" />
      <p className="text-muted-foreground">
        Log a few brews and your patterns will show up here.
      </p>
    </>
  );
}
