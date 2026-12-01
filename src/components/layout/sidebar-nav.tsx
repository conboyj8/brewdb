"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { activeNavHref } from "@/lib/nav";

import { navHrefs, settingsNav, sidebarNav, type NavItem } from "./nav-items";

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;

  return (
    <li>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-[520] text-muted-foreground transition-colors hover:bg-card hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:ring-1 aria-[current=page]:ring-border aria-[current=page]:ring-inset aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-2 aria-[current=page]:before:-left-3 aria-[current=page]:before:w-[3px] aria-[current=page]:before:rounded-r-[3px] aria-[current=page]:before:bg-cherry md:max-lg:justify-center"
          >
            <Icon aria-hidden className="size-4.5 shrink-0" strokeWidth={1.6} />
            <span className="md:max-lg:sr-only">{item.label}</span>
          </Link>
        </TooltipTrigger>
        {/* Only needed while the sidebar is collapsed to icons. */}
        <TooltipContent side="right" className="lg:hidden">
          {item.label}
        </TooltipContent>
      </Tooltip>
    </li>
  );
}

export function SidebarNav() {
  const active = activeNavHref(usePathname(), navHrefs);

  return (
    <nav aria-label="Main" className="flex flex-col">
      <ul className="flex flex-col gap-0.5">
        {sidebarNav.map((item) => (
          <SidebarLink
            key={item.href}
            item={item}
            active={item.href === active}
          />
        ))}
      </ul>
      <div aria-hidden="true" className="mx-2.5 my-2 h-px bg-border" />
      <ul>
        <SidebarLink item={settingsNav} active={settingsNav.href === active} />
      </ul>
    </nav>
  );
}
