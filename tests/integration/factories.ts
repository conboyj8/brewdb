import { randomUUID } from "node:crypto";

import { type BeanInput, beanInputSchema } from "@/lib/validations/bean";
import { type BrewInput, brewInputSchema } from "@/lib/validations/brew";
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

/** A valid V60 brew, parsed the same way the server action parses it. */
export function brewInput(overrides: Record<string, unknown> = {}): BrewInput {
  return brewInputSchema.parse({
    method: "V60",
    params: {},
    brewedAt: "2026-11-02T08:00:00.000Z",
    doseG: 15,
    waterG: 250,
    rating: 8,
    ...overrides,
  });
}
