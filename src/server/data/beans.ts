import "server-only";

import type { Bean, Process, RoastLevel } from "@/generated/prisma/client";
import type { BeanInput } from "@/lib/validations/bean";
import { containsText } from "@/server/data/search";
import { db } from "@/server/db";

export type BeanDTO = {
  id: string;
  name: string;
  roaster: string;
  origin: string | null;
  process: Process | null;
  roastLevel: RoastLevel | null;
  /** A calendar date (YYYY-MM-DD), not a moment, so no time zone applies. */
  roastDate: string | null;
  varietal: string | null;
  tastingNotes: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BeanStats = {
  brewCount: number;
  /** On the stored 1–10 scale; null until the bean has a brew. */
  averageRating: number | null;
};

export type BeanWithStatsDTO = BeanDTO & BeanStats;

export type ListBeansOptions = {
  archived?: boolean;
  q?: string;
};

function toBeanDTO(bean: Bean): BeanDTO {
  return {
    id: bean.id,
    name: bean.name,
    roaster: bean.roaster,
    origin: bean.origin,
    process: bean.process,
    roastLevel: bean.roastLevel,
    roastDate: bean.roastDate?.toISOString().slice(0, 10) ?? null,
    varietal: bean.varietal,
    tastingNotes: bean.tastingNotes,
    archivedAt: bean.archivedAt?.toISOString() ?? null,
    createdAt: bean.createdAt.toISOString(),
    updatedAt: bean.updatedAt.toISOString(),
  };
}

function toBeanData(input: BeanInput) {
  return {
    ...input,
    roastDate: input.roastDate ? new Date(input.roastDate) : null,
  };
}

/**
 * The user's beans on the shelf, newest first, or their archived beans, most
 * recently archived first, each with its brew count and average rating. `q`
 * matches the name, roaster, origin or varietal.
 */
export async function listBeans(
  userId: string,
  { archived = false, q }: ListBeansOptions = {},
): Promise<BeanWithStatsDTO[]> {
  const search = q?.trim();

  const findBeans = db.bean.findMany({
    where: {
      userId,
      archivedAt: archived ? { not: null } : null,
      ...(search && {
        OR: [
          { name: containsText(search) },
          { roaster: containsText(search) },
          { origin: containsText(search) },
          { varietal: containsText(search) },
        ],
      }),
    },
    orderBy: archived
      ? [{ archivedAt: "desc" }, { id: "desc" }]
      : [{ createdAt: "desc" }, { id: "desc" }],
  });

  // One aggregate over the user's brews, run alongside the bean query, rather
  // than a count and an average per bean.
  const groupBrews = db.brew.groupBy({
    by: ["beanId"],
    where: { userId, beanId: { not: null } },
    _count: { _all: true },
    _avg: { rating: true },
  });

  const [beans, brewGroups] = await Promise.all([findBeans, groupBrews]);
  const statsByBean = new Map(brewGroups.map((group) => [group.beanId, group]));

  return beans.map((bean) => {
    const stats = statsByBean.get(bean.id);
    return {
      ...toBeanDTO(bean),
      brewCount: stats?._count._all ?? 0,
      averageRating: stats?._avg.rating ?? null,
    };
  });
}

/** How many beans the user has on the shelf and archived, ignoring any search. */
export async function countBeans(
  userId: string,
): Promise<{ shelf: number; archived: number }> {
  const [shelf, archived] = await Promise.all([
    db.bean.count({ where: { userId, archivedAt: null } }),
    db.bean.count({ where: { userId, archivedAt: { not: null } } }),
  ]);
  return { shelf, archived };
}

/** One of the user's beans, archived or not. Null if it's missing or not theirs. */
export async function getBean(
  userId: string,
  id: string,
): Promise<BeanDTO | null> {
  const bean = await db.bean.findFirst({ where: { id, userId } });
  return bean ? toBeanDTO(bean) : null;
}

export async function createBean(
  userId: string,
  input: BeanInput,
): Promise<BeanDTO> {
  const bean = await db.bean.create({
    data: { ...toBeanData(input), userId },
  });
  return toBeanDTO(bean);
}

// The writes below filter on id and userId in the same statement, so another
// user's bean matches no rows and comes back as null, just like a missing one.

export async function updateBean(
  userId: string,
  id: string,
  input: BeanInput,
): Promise<BeanDTO | null> {
  const [bean] = await db.bean.updateManyAndReturn({
    where: { id, userId },
    data: toBeanData(input),
  });
  return bean ? toBeanDTO(bean) : null;
}

export async function setBeanArchived(
  userId: string,
  id: string,
  archived: boolean,
): Promise<BeanDTO | null> {
  const [bean] = await db.bean.updateManyAndReturn({
    where: { id, userId },
    data: { archivedAt: archived ? new Date() : null },
  });
  return bean ? toBeanDTO(bean) : null;
}
