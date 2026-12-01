import {
  BeanIcon,
  ChartLineIcon,
  LayoutGridIcon,
  ListIcon,
  PlusIcon,
  SlidersHorizontalIcon,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  /** Shorter label for the mobile tab bar. */
  tabLabel?: string;
  icon: LucideIcon;
};

export const dashboardNav: NavItem = {
  href: "/dashboard",
  label: "Dashboard",
  icon: LayoutGridIcon,
};
export const logBrewNav: NavItem = {
  href: "/brews/new",
  label: "Log a brew",
  icon: PlusIcon,
};
export const brewLogNav: NavItem = {
  href: "/brews",
  label: "Brew log",
  icon: ListIcon,
};
export const beansNav: NavItem = {
  href: "/beans",
  label: "Bean shelf",
  tabLabel: "Beans",
  icon: BeanIcon,
};
export const insightsNav: NavItem = {
  href: "/insights",
  label: "Insights",
  icon: ChartLineIcon,
};
export const settingsNav: NavItem = {
  href: "/settings",
  label: "Settings",
  icon: SlidersHorizontalIcon,
};

export const sidebarNav = [
  dashboardNav,
  logBrewNav,
  brewLogNav,
  beansNav,
  insightsNav,
];

export const navHrefs = [...sidebarNav, settingsNav].map(({ href }) => href);
