import type { ReactNode } from "react";

import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { MobileTopBar } from "@/components/layout/mobile-top-bar";
import { Sidebar } from "@/components/layout/sidebar";
import { UserMenu } from "@/components/layout/user-menu";
import { requireUser } from "@/server/session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { name, email } = await requireUser();
  const user = { name, email };

  return (
    <div className="flex flex-1">
      <Sidebar footer={<UserMenu user={user} variant="sidebar" />} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar end={<UserMenu user={user} />} />
        {/* Bottom padding on phones keeps content clear of the fixed tab bar. */}
        <main className="w-full max-w-288 flex-1 px-4 pt-6 pb-28 md:px-8 md:pt-7 md:pb-12">
          {children}
        </main>
        <MobileTabBar />
      </div>
    </div>
  );
}
