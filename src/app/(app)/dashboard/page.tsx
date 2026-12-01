import type { Metadata } from "next";

import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  // Pages check too: the layout doesn't re-render on client-side navigation.
  const user = await requireUser();

  return (
    <main className="mx-auto flex w-full max-w-280 flex-col gap-1 px-4 py-8 md:px-8">
      <h1 className="page-title">Dashboard</h1>
      <p className="text-muted-foreground">Signed in as {user.name}.</p>
    </main>
  );
}
