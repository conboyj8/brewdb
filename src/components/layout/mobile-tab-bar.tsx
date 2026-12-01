"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { activeNavHref } from "@/lib/nav";

import {
  beansNav,
  brewLogNav,
  dashboardNav,
  insightsNav,
  logBrewNav,
  navHrefs,
  type NavItem,
} from "./nav-items";

function Tab({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;

  return (
    <li className="flex">
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className="flex flex-1 flex-col items-center gap-1 rounded-lg pt-1.5 pb-1 text-[0.6875rem] font-[560] text-muted-foreground aria-[current=page]:text-foreground"
      >
        <Icon aria-hidden className="size-5" strokeWidth={1.6} />
        {item.tabLabel ?? item.label}
      </Link>
    </li>
  );
}

export function MobileTabBar() {
  const active = activeNavHref(usePathname(), navHrefs);
  const LogIcon = logBrewNav.icon;

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <ul className="grid grid-cols-5">
        <Tab item={dashboardNav} active={active === dashboardNav.href} />
        <Tab item={brewLogNav} active={active === brewLogNav.href} />
        <li className="flex justify-center">
          <Link
            href={logBrewNav.href}
            aria-label={logBrewNav.label}
            aria-current={active === logBrewNav.href ? "page" : undefined}
            className="-mt-6 grid size-13 place-items-center rounded-full bg-primary text-primary-foreground ring-4 ring-background"
          >
            <LogIcon aria-hidden className="size-6" strokeWidth={1.6} />
          </Link>
        </li>
        <Tab item={beansNav} active={active === beansNav.href} />
        <Tab item={insightsNav} active={active === insightsNav.href} />
      </ul>
    </nav>
  );
}
