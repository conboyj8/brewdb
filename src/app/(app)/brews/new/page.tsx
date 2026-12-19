import type { Metadata } from "next";

import { BrewForm } from "@/components/brew/brew-form";
import { todayInUTC } from "@/lib/beans";
import { listBeans } from "@/server/data/beans";
import { listGrinders } from "@/server/data/brews";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Log a brew",
};

export default async function LogBrewPage() {
  const user = await requireUser();
  const [beans, grinders] = await Promise.all([
    listBeans(user.id),
    listGrinders(user.id),
  ]);

  return (
    <BrewForm
      beans={beans.map(({ id, name, roaster, roastDate }) => ({
        id,
        name,
        roaster,
        roastDate,
      }))}
      grinders={grinders}
      // UTC until the user's time zone is stored with their preferences.
      today={todayInUTC()}
    />
  );
}
