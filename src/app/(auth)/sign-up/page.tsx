import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DEFAULT_SIGNED_IN_PATH, safeNextPath } from "@/lib/redirect";
import { getSession } from "@/server/session";

import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = {
  title: "Create your account",
};

export default async function SignUpPage({
  searchParams,
}: PageProps<"/sign-up">) {
  const next = safeNextPath((await searchParams).next);
  // Checked here rather than in proxy.ts: a cookie whose session has expired
  // would otherwise bounce between this page and the app forever.
  if (await getSession()) redirect(next);

  return (
    <>
      <header>
        <h1 className="page-title">Create your account</h1>
        <p className="mt-1 text-muted-foreground">
          Log your first brew in a minute.
        </p>
      </header>
      <SignUpForm next={next} />
      <p className="text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={{
            pathname: "/sign-in",
            query: next === DEFAULT_SIGNED_IN_PATH ? {} : { next },
          }}
          className="font-semibold text-cherry underline underline-offset-3"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
