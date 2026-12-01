import Link from "next/link";
import type { ReactNode } from "react";

import { Wordmark } from "./wordmark";

export function MobileTopBar({ end }: { end?: ReactNode }) {
  return (
    <header className="flex items-center justify-between px-4 pt-3 md:hidden">
      <Link href="/dashboard" className="rounded-sm">
        <Wordmark className="text-[1.0625rem]" />
      </Link>
      {end}
    </header>
  );
}
