import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { env } from "@/env";
import { db } from "@/server/db";

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: prismaAdapter(db, {
    provider: "postgresql",
    // Sign-up writes the user and their credential account together.
    transaction: true,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
  },
  // Must stay last: it copies Set-Cookie headers from auth calls made inside
  // Server Actions onto the Next.js response.
  plugins: [nextCookies()],
});
