"use server";

import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/server/auth";

export async function signOut() {
  // Deletes the session row; nextCookies() clears the cookie on the response.
  await auth.api.signOut({ headers: await headers() });
  redirect("/sign-in");
}
