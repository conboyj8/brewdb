import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Bean shelf",
};

export default function BeanShelfPage() {
  return (
    <>
      <PageHeader title="Bean shelf" />
      <p className="text-muted-foreground">No beans on the shelf yet.</p>
    </>
  );
}
