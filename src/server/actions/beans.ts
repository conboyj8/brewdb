"use server";

import "server-only";

import { revalidatePath } from "next/cache";

import { type ActionResult, invalidInput } from "@/lib/action-result";
import { type BeanFormValues, beanInputSchema } from "@/lib/validations/bean";
import * as beanData from "@/server/data/beans";
import type { BeanDTO } from "@/server/data/beans";
import { requireUser } from "@/server/session";

const beanNotFound = { ok: false, error: "Bean not found" } as const;

// Action arguments are deserialised from the request, so the declared type
// isn't a guarantee. An object here would reach Prisma as a filter, e.g.
// { not: "" } matching every bean the user has.
function isId(id: unknown): id is string {
  return typeof id === "string";
}

function revalidateBean(id: string) {
  revalidatePath("/beans");
  revalidatePath(`/beans/${id}`);
}

export async function createBean(
  input: BeanFormValues,
): Promise<ActionResult<BeanDTO>> {
  const user = await requireUser();
  const parsed = beanInputSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  const bean = await beanData.createBean(user.id, parsed.data);
  revalidatePath("/beans");
  return { ok: true, data: bean };
}

export async function updateBean(
  id: string,
  input: BeanFormValues,
): Promise<ActionResult<BeanDTO>> {
  const user = await requireUser();
  const parsed = beanInputSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  if (!isId(id)) return beanNotFound;

  const bean = await beanData.updateBean(user.id, id, parsed.data);
  if (!bean) return beanNotFound;
  revalidateBean(bean.id);
  return { ok: true, data: bean };
}

async function setArchived(
  id: string,
  archived: boolean,
): Promise<ActionResult<BeanDTO>> {
  const user = await requireUser();
  if (!isId(id)) return beanNotFound;

  const bean = await beanData.setBeanArchived(user.id, id, archived);
  if (!bean) return beanNotFound;
  revalidateBean(bean.id);
  return { ok: true, data: bean };
}

export async function archiveBean(id: string) {
  return setArchived(id, true);
}

export async function restoreBean(id: string) {
  return setArchived(id, false);
}
