import { randomUUID } from "node:crypto";

import { type BeanInput, beanInputSchema } from "@/lib/validations/bean";
import { db } from "@/server/db";

/** A user row without credentials, for tests that don't go through sign-in. */
export async function createUser(name = "Jason") {
  const id = randomUUID();
  return db.user.create({
    data: { id, name, email: `${id}@example.com` },
  });
}

/** Valid bean input, parsed the same way the server action parses it. */
export function beanInput(overrides: Record<string, unknown> = {}): BeanInput {
  return beanInputSchema.parse({
    name: "Kiamugumo AA",
    roaster: "Ridgeline Roasters",
    ...overrides,
  });
}
