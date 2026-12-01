import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/server/auth";

/**
 * The current session, or null. Cached per request, so a layout and the page
 * inside it share one lookup.
 */
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

/**
 * The signed-in user, for pages and Server Actions that need one. This is the
 * authoritative check: the session token is looked up in the database, so a
 * cookie that merely exists isn't enough.
 */
export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session.user;
}
