import type { Metadata } from "next";
import Link from "next/link";

import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-280 flex-1 flex-col px-4 md:px-8">
      <header className="py-5">
        <Link href="/" className="rounded-sm">
          <Wordmark />
        </Link>
      </header>
      <main className="flex flex-1 flex-col items-start justify-center gap-4 pb-24">
        <p aria-hidden="true" className="readout-xl text-muted-foreground">
          404
        </p>
        <h1 className="page-title">Page not found</h1>
        <p className="max-w-md text-muted-foreground">
          The address may be mistyped, or the page has moved. Your brews are
          safe on the dashboard.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/dashboard">Go to dashboard</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Home</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
