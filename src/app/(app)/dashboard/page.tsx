import type { Metadata } from "next";

import { SignOutButton } from "@/components/layout/sign-out-button";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  // Pages check too: the layout doesn't re-render on client-side navigation.
  const user = await requireUser();

  return (
    <main className="mx-auto flex w-full max-w-280 items-end justify-between gap-4 px-4 py-8 md:px-8">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Signed in as {user.name}.</p>
      </div>
      <SignOutButton />
    </main>
  );
}
