import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DEFAULT_SIGNED_IN_PATH, safeNextPath } from "@/lib/redirect";
import { getSession } from "@/server/session";

import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  const next = safeNextPath((await searchParams).next);
  // Checked here rather than in proxy.ts: a cookie whose session has expired
  // would otherwise bounce between this page and the app forever.
  if (await getSession()) redirect(next);

  return (
    <>
      <header>
        <h1 className="page-title">Sign in</h1>
        <p className="mt-1 text-muted-foreground">
          Pick up where your last brew left off.
        </p>
      </header>
      <SignInForm next={next} />
      <p className="text-sm text-muted-foreground">
        New to BrewDB?{" "}
        <Link
          href={{
            pathname: "/sign-up",
            query: next === DEFAULT_SIGNED_IN_PATH ? {} : { next },
          }}
          className="font-semibold text-cherry underline underline-offset-3"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
