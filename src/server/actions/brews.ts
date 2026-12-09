"use server";

import "server-only";

import { revalidatePath } from "next/cache";

import {
  type ActionFailure,
  type ActionResult,
  invalidInput,
} from "@/lib/action-result";
import { type BrewFormValues, brewInputSchema } from "@/lib/validations/brew";
import { isId } from "@/server/action-input";
import * as brewData from "@/server/data/brews";
import type { BrewDTO, BrewWriteResult } from "@/server/data/brews";
import { requireUser } from "@/server/session";

const brewNotFound = { ok: false, error: "Brew not found" } as const;

// The bean picker only offers the user's own beans on the shelf, so this is a
// bean archived in another tab, or a crafted request.
const beanUnavailable: ActionFailure = {
  ok: false,
  error: "Check the highlighted fields",
  fieldErrors: { beanId: ["Choose a bean from your shelf"] },
};

// A brew appears in the log, on its bean's page and shelf card, and in the
// dashboard and insights, so refresh all of them.
function revalidateBrews() {
  revalidatePath("/brews", "layout");
  revalidatePath("/beans", "layout");
  revalidatePath("/dashboard");
  revalidatePath("/insights");
}

function toActionResult(result: BrewWriteResult): ActionResult<BrewDTO> {
  if (!result.ok) {
    return result.missing === "bean" ? beanUnavailable : brewNotFound;
  }
  revalidateBrews();
  return { ok: true, data: result.brew };
}

export async function createBrew(
  input: BrewFormValues,
): Promise<ActionResult<BrewDTO>> {
  const user = await requireUser();
  const parsed = brewInputSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  return toActionResult(await brewData.createBrew(user.id, parsed.data));
}

export async function updateBrew(
  id: string,
  input: BrewFormValues,
): Promise<ActionResult<BrewDTO>> {
  const user = await requireUser();
  const parsed = brewInputSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  if (!isId(id)) return brewNotFound;

  return toActionResult(await brewData.updateBrew(user.id, id, parsed.data));
}

export async function deleteBrew(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!isId(id)) return brewNotFound;

  const deleted = await brewData.deleteBrew(user.id, id);
  if (!deleted) return brewNotFound;
  revalidateBrews();
  return { ok: true, data: undefined };
}
