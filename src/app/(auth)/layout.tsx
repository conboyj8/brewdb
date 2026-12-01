import Link from "next/link";
import type { ReactNode } from "react";

import { RecipeReadout } from "@/components/brew/recipe-readout";
import { Wordmark } from "@/components/layout/wordmark";

const recentBrews = [
  { label: "Yesterday, V60", doseG: 15, outputG: 240 },
  { label: "Today, V60", doseG: 15, outputG: 250 },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid flex-1 md:grid-cols-[1.1fr_1fr]">
      {/* Dark in both themes: the .dark class switches the tokens for this panel. */}
      <aside className="dark flex flex-col justify-between gap-6 bg-surface px-6 py-6 text-foreground md:px-12 md:py-10">
        <Link href="/" className="w-fit rounded-sm">
          <Wordmark />
        </Link>
        <div className="flex flex-col gap-7">
          <div aria-hidden="true" className="max-md:hidden">
            <RecipeReadout basis="water" doseG={15} outputG={250} size="xl" />
          </div>
          <p className="max-w-[34rem] text-3xl/9 font-[740] tracking-[-0.015em] font-stretch-112% md:text-[2.75rem]/12">
            Log every brew. Repeat the good ones.
          </p>
          <p className="max-w-[26rem] text-muted-foreground max-md:hidden">
            Method, dose, ratio, grind and how it tasted, for every cup. Then
            see what your best brews have in common.
          </p>
        </div>
        <div
          aria-hidden="true"
          className="flex flex-col gap-2.5 border-t pt-4 text-sm text-muted-foreground max-md:hidden"
        >
          {recentBrews.map((brew) => (
            <div
              key={brew.label}
              className="flex items-baseline justify-between"
            >
              <span>{brew.label}</span>
              <RecipeReadout
                basis="water"
                doseG={brew.doseG}
                outputG={brew.outputG}
                size="sm"
                className="text-foreground"
              />
            </div>
          ))}
        </div>
      </aside>
      <main className="flex items-center justify-center px-6 py-10">
        <div className="flex w-full max-w-90 flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}
