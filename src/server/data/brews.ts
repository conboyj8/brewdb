import "server-only";

import type { BrewMethod, Prisma } from "@/generated/prisma/client";
import { type BrewParams, brewParamsSchema } from "@/lib/brew-methods";
import type { BrewInput } from "@/lib/validations/brew";
import { containsText } from "@/server/data/search";
import { db } from "@/server/db";

export const BREWS_PAGE_SIZE = 20;

/** The bean a brew used, enough to name it. */
export type BrewBeanDTO = { id: string; name: string; roaster: string };

/** A brew with its method's params, narrowed by `method`. */
export type BrewDTO = BrewParams & {
  id: string;
  bean: BrewBeanDTO | null;
  brewedAt: string;
  doseG: number;
  waterG: number | null;
  yieldG: number | null;
  waterTempC: number | null;
  grinder: string | null;
  grindSetting: string | null;
  totalTimeS: number | null;
  rating: number;
  extraction: number | null;
  acidity: number | null;
  sweetness: number | null;
  body: number | null;
  bitterness: number | null;
  notes: string | null;
  nextTime: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BrewSort = "newest" | "oldest" | "rating";

export type BrewFilters = {
  /** Any of these methods; all methods when empty. */
  methods?: BrewMethod[];
  beanId?: string;
  /** On the stored 1–10 scale. */
  minRating?: number;
  /** Brewed at or after this moment. */
  from?: Date;
  /** Brewed before this moment, so a day's range is [midnight, next midnight). */
  to?: Date;
  /** Matches the brew's notes or next-time note. */
  q?: string;
  sort?: BrewSort;
  /** 1-based. */
  page?: number;
};

export type BrewPage = {
  brews: BrewDTO[];
  total: number;
  page: number;
  pageCount: number;
};

/** A write that didn't happen because the brew, or the bean chosen for it, isn't the user's. */
export type BrewWriteResult =
  { ok: true; brew: BrewDTO } | { ok: false; missing: "brew" | "bean" };

const include = {
  bean: { select: { id: true, name: true, roaster: true } },
} satisfies Prisma.BrewInclude;

type BrewRow = Prisma.BrewGetPayload<{ include: typeof include }>;

// Every order ends on id, so brews with the same time or rating keep their
// places from one page to the next.
const orderBy = {
  newest: [{ brewedAt: "desc" }, { id: "desc" }],
  oldest: [{ brewedAt: "asc" }, { id: "asc" }],
  rating: [{ rating: "desc" }, { brewedAt: "desc" }, { id: "desc" }],
} satisfies Record<BrewSort, Prisma.BrewOrderByWithRelationInput[]>;

/**
 * Params were checked when they were written, but the JSON column can't
 * enforce a shape. If one no longer matches its method's schema, show the
 * brew without them rather than fail the page.
 */
function readParams(method: BrewMethod, params: Prisma.JsonValue): BrewParams {
  const parsed = brewParamsSchema.safeParse({ method, params });
  return parsed.success ? parsed.data : { method, params: {} };
}

function toBrewDTO(brew: BrewRow): BrewDTO {
  return {
    id: brew.id,
    ...readParams(brew.method, brew.params),
    bean: brew.bean,
    brewedAt: brew.brewedAt.toISOString(),
    doseG: brew.doseG.toNumber(),
    waterG: brew.waterG?.toNumber() ?? null,
    yieldG: brew.yieldG?.toNumber() ?? null,
    waterTempC: brew.waterTempC?.toNumber() ?? null,
    grinder: brew.grinder,
    grindSetting: brew.grindSetting,
    totalTimeS: brew.totalTimeS,
    rating: brew.rating,
    extraction: brew.extraction,
    acidity: brew.acidity,
    sweetness: brew.sweetness,
    body: brew.body,
    bitterness: brew.bitterness,
    notes: brew.notes,
    nextTime: brew.nextTime,
    createdAt: brew.createdAt.toISOString(),
    updatedAt: brew.updatedAt.toISOString(),
  };
}

/** The user's brews that match the filters, one page at a time, newest first by default. */
export async function listBrews(
  userId: string,
  {
    methods,
    beanId,
    minRating,
    from,
    to,
    q,
    sort = "newest",
    page = 1,
  }: BrewFilters = {},
): Promise<BrewPage> {
  const search = q?.trim();
  const current = Number.isInteger(page) && page > 0 ? page : 1;

  const where: Prisma.BrewWhereInput = {
    userId,
    // Prisma ignores conditions that are undefined.
    method: methods?.length ? { in: methods } : undefined,
    beanId,
    rating: minRating === undefined ? undefined : { gte: minRating },
    brewedAt: { gte: from, lt: to },
    ...(search && {
      OR: [{ notes: containsText(search) }, { nextTime: containsText(search) }],
    }),
  };

  const [brews, total] = await Promise.all([
    db.brew.findMany({
      where,
      include,
      orderBy: orderBy[sort],
      skip: (current - 1) * BREWS_PAGE_SIZE,
      take: BREWS_PAGE_SIZE,
    }),
    db.brew.count({ where }),
  ]);

  return {
    brews: brews.map(toBrewDTO),
    total,
    page: current,
    pageCount: Math.ceil(total / BREWS_PAGE_SIZE),
  };
}

/** One of the user's brews. Null if it's missing or not theirs. */
export async function getBrew(
  userId: string,
  id: string,
): Promise<BrewDTO | null> {
  const brew = await db.brew.findFirst({ where: { id, userId }, include });
  return brew ? toBrewDTO(brew) : null;
}

/** The user's most recent brew of this bean with this method, if any. */
export async function getLatestBrewFor(
  userId: string,
  beanId: string,
  method: BrewMethod,
): Promise<BrewDTO | null> {
  const brew = await db.brew.findFirst({
    where: { userId, beanId, method },
    orderBy: orderBy.newest,
    include,
  });
  return brew ? toBrewDTO(brew) : null;
}

/** The grinders the user has logged brews with, most recently used first. */
export async function listGrinders(userId: string): Promise<string[]> {
  const groups = await db.brew.groupBy({
    by: ["grinder"],
    where: { userId, grinder: { not: null } },
    _max: { brewedAt: true },
    orderBy: { _max: { brewedAt: "desc" } },
  });
  return groups.flatMap(({ grinder }) => (grinder ? [grinder] : []));
}

/**
 * Whether the user can put this bean on a brew: it must be theirs and on the
 * shelf. When editing, the brew may keep a bean that has since been archived.
 * A bean never changes owner, so checking before the write leaves no gap that
 * matters; at worst the bean is archived a moment before the brew is saved.
 */
async function canUseBean(userId: string, beanId: string, brewId?: string) {
  const matches = await db.bean.count({
    where: {
      id: beanId,
      userId,
      OR: [
        { archivedAt: null },
        ...(brewId ? [{ brews: { some: { id: brewId } } }] : []),
      ],
    },
  });
  return matches > 0;
}

export async function createBrew(
  userId: string,
  input: BrewInput,
): Promise<BrewWriteResult> {
  if (input.beanId && !(await canUseBean(userId, input.beanId))) {
    return { ok: false, missing: "bean" };
  }

  const brew = await db.brew.create({
    data: { ...input, userId },
    include,
  });
  return { ok: true, brew: toBrewDTO(brew) };
}

// Like the bean writes, these filter on id and userId in the same statement,
// so another user's brew matches no rows, just like a missing one.

export async function updateBrew(
  userId: string,
  id: string,
  input: BrewInput,
): Promise<BrewWriteResult> {
  if (input.beanId && !(await canUseBean(userId, input.beanId, id))) {
    return { ok: false, missing: "bean" };
  }

  const [brew] = await db.brew.updateManyAndReturn({
    where: { id, userId },
    data: input,
    include,
  });
  return brew
    ? { ok: true, brew: toBrewDTO(brew) }
    : { ok: false, missing: "brew" };
}

/** Deletes the brew for good. False if it's missing or not the user's. */
export async function deleteBrew(userId: string, id: string): Promise<boolean> {
  const { count } = await db.brew.deleteMany({ where: { id, userId } });
  return count > 0;
}
