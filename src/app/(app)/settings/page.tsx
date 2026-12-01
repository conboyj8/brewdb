import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" />
      <p className="text-muted-foreground">
        Profile and brewing preferences will live here.
      </p>
    </>
  );
}
