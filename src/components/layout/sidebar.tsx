import Link from "next/link";
import type { ReactNode } from "react";

import { SidebarNav } from "./sidebar-nav";
import { Wordmark } from "./wordmark";

// Full width on desktop, an icon rail on tablets, hidden on phones (the tab
// bar takes over there).
export function Sidebar({ footer }: { footer?: ReactNode }) {
  return (
    <aside className="sticky top-0 hidden h-dvh shrink-0 flex-col gap-5 border-r bg-background px-3 py-5 md:flex md:w-16 lg:w-58">
      <Link
        href="/dashboard"
        className="w-fit rounded-sm px-2 md:max-lg:mx-auto md:max-lg:px-0"
      >
        <Wordmark labelClassName="md:max-lg:sr-only" />
      </Link>
      <SidebarNav />
      {footer && <div className="mt-auto">{footer}</div>}
    </aside>
  );
}
