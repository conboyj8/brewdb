import type { ReactNode } from "react";

import { Sidebar } from "@/components/layout/sidebar";
import { requireUser } from "@/server/session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireUser();

  return (
    <div className="flex flex-1">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="w-full max-w-288 flex-1 px-4 pt-6 pb-12 md:px-8 md:pt-7">
          {children}
        </main>
      </div>
    </div>
  );
}
