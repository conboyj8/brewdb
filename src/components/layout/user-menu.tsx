"use client";

import { LogOutIcon, MonitorIcon } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { signOut } from "@/server/actions/auth";

import { settingsNav } from "./nav-items";

type UserMenuProps = {
  user: { name: string; email: string };
  /** "sidebar" shows the name and email next to the avatar on wide screens. */
  variant?: "sidebar" | "avatar";
};

function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-8 shrink-0 place-items-center rounded-full border bg-muted text-sm font-bold"
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

export function UserMenu({ user, variant = "avatar" }: UserMenuProps) {
  const { theme, setTheme } = useTheme();
  const SettingsIcon = settingsNav.icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={
          variant === "avatar" ? `Account menu for ${user.name}` : undefined
        }
        className={cn(
          "flex items-center gap-2.5 rounded-lg text-left",
          variant === "sidebar" &&
            "w-full p-2 hover:bg-card md:max-lg:justify-center md:max-lg:p-1",
        )}
      >
        <Avatar name={user.name} />
        {variant === "sidebar" && (
          <span className="min-w-0 md:max-lg:sr-only">
            <span className="block truncate text-sm font-semibold">
              {user.name}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={variant === "sidebar" ? "start" : "end"}
        side={variant === "sidebar" ? "top" : "bottom"}
        className="w-56"
      >
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate font-semibold text-foreground">
            {user.name}
          </span>
          <span className="block truncate text-muted-foreground">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={settingsNav.href}>
            <SettingsIcon />
            {settingsNav.label}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <MonitorIcon />
            Theme
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
              <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="system">
                System
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <form action={signOut}>
          {/* Keep the menu (and so this form) mounted until the action redirects. */}
          <DropdownMenuItem
            asChild
            onSelect={(event) => event.preventDefault()}
          >
            <button type="submit" className="w-full">
              <LogOutIcon />
              Sign out
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
