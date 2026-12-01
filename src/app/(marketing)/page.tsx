import { BeanIcon, ChartLineIcon, RepeatIcon } from "lucide-react";
import Link from "next/link";

import { RecipeReadout } from "@/components/brew/recipe-readout";
import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";
import { getSession } from "@/server/session";

const features = [
  {
    icon: RepeatIcon,
    title: "Brew again in two taps",
    body: "Open a brew you liked and start the next one with the same bean, dose, ratio and grind already filled in.",
  },
  {
    icon: ChartLineIcon,
    title: "See your sweet spot",
    body: "Rate your cups and Insights shows the ratio range where your best brews land for each method.",
  },
  {
    icon: BeanIcon,
    title: "A shelf for your beans",
    body: "Keep each bag's roaster, origin and roast date, and see how many days off roast it is every time you brew.",
  },
];

export default async function LandingPage() {
  const signedIn = Boolean(await getSession());

  return (
    <div className="mx-auto flex w-full max-w-280 flex-1 flex-col px-4 md:px-8">
      <header className="flex items-center justify-between gap-4 py-5">
        <Wordmark />
        <nav aria-label="Account" className="flex items-center gap-2">
          {signedIn ? (
            <Button asChild size="sm">
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/sign-in">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/sign-up">Create account</Link>
              </Button>
            </>
          )}
        </nav>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="flex flex-col gap-6 py-12 md:py-24">
          <div aria-hidden="true" className="overflow-hidden">
            <RecipeReadout
              basis="water"
              doseG={15}
              outputG={250}
              size="xl"
              countUp
              className="max-sm:text-5xl"
            />
          </div>
          <h1 className="max-w-3xl text-4xl/11 font-[740] tracking-[-0.015em] font-stretch-112% md:text-6xl/16">
            Log every brew. Repeat the good ones.
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Method, dose, ratio, grind and how it tasted, for every cup.
          </p>
          <div className="flex flex-wrap gap-3">
            {signedIn ? (
              <Button asChild size="lg">
                <Link href="/dashboard">Go to dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg">
                  <Link href="/sign-up">Create account</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/sign-in">Sign in</Link>
                </Button>
              </>
            )}
          </div>
        </section>

        <section
          aria-label="Features"
          className="grid gap-8 border-t py-12 md:grid-cols-3"
        >
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex flex-col gap-2">
              <Icon
                aria-hidden
                className="size-6 text-cherry"
                strokeWidth={1.6}
              />
              <h2 className="section-title">{title}</h2>
              <p className="text-muted-foreground">{body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="flex flex-wrap justify-between gap-2 border-t py-6 text-sm text-muted-foreground">
        <span>Built by Jason Conboy.</span>
        <a
          href="https://github.com/conboyj8/brewdb"
          className="font-semibold text-cherry underline underline-offset-3"
        >
          Source on GitHub
        </a>
      </footer>
    </div>
  );
}
