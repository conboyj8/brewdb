import type { Metadata } from "next";

import { BrewForm } from "@/components/brew/brew-form";
import { todayInUTC } from "@/lib/beans";
import { listBeans } from "@/server/data/beans";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Log a brew",
};

export default async function LogBrewPage() {
  const user = await requireUser();
  const beans = await listBeans(user.id);

  return (
    <BrewForm
      beans={beans.map(({ id, name, roaster, roastDate }) => ({
        id,
        name,
        roaster,
        roastDate,
      }))}
      // UTC until the user's time zone is stored with their preferences.
      today={todayInUTC()}
    />
  );
}
