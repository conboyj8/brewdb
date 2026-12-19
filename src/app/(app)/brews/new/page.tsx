import type { Metadata } from "next";

import { BrewForm } from "@/components/brew/brew-form";

export const metadata: Metadata = {
  title: "Log a brew",
};

export default function LogBrewPage() {
  return <BrewForm />;
}
