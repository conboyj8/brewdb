import { beforeEach, describe, expect, it } from "vitest";

import { createBrew } from "@/server/data/brews";
import { db } from "@/server/db";
import {
  countBeans,
  createBean,
  getBean,
  listBeans,
  setBeanArchived,
  updateBean,
} from "@/server/data/beans";

import { beanInput, brewInput, createUser } from "./factories";

let jason: { id: string };
let other: { id: string };

beforeEach(async () => {
  jason = await createUser("Jason");
  other = await createUser("Other");
});

async function addBean(
  userId: string,
  overrides: Record<string, unknown> = {},
  createdAt?: Date,
) {
  const bean = await createBean(userId, beanInput(overrides));
  if (createdAt)
    await db.bean.update({ where: { id: bean.id }, data: { createdAt } });
  return bean;
}

function names(beans: { name: string }[]) {
  return beans.map((bean) => bean.name);
}

describe("createBean", () => {
  it("stores the bean for the user and returns a DTO", async () => {
    const bean = await createBean(
      jason.id,
      beanInput({
        origin: "Kenya, Kirinyaga",
        process: "WASHED",
        roastLevel: "LIGHT",
        roastDate: "2026-10-28",
        varietal: "SL28, SL34",
        tastingNotes: "Blackcurrant, grapefruit, brown sugar",
      }),
    );

    expect(bean).toEqual({
      id: expect.any(String),
      name: "Kiamugumo AA",
      roaster: "Ridgeline Roasters",
      origin: "Kenya, Kirinyaga",
      process: "WASHED",
      roastLevel: "LIGHT",
      roastDate: "2026-10-28",
      varietal: "SL28, SL34",
      tastingNotes: "Blackcurrant, grapefruit, brown sugar",
      archivedAt: null,
      createdAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/),
      updatedAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/),
    });
    const row = await db.bean.findUniqueOrThrow({ where: { id: bean.id } });
    expect(row.userId).toBe(jason.id);
  });

  it("keeps the roast date as the same calendar day", async () => {
    const bean = await addBean(jason.id, { roastDate: "2026-01-01" });

    const [row] = await db.$queryRaw<{ roastDate: string }[]>`
      SELECT "roastDate"::text FROM bean WHERE id = ${bean.id}
    `;
    expect(row?.roastDate).toBe("2026-01-01");
    expect((await getBean(jason.id, bean.id))?.roastDate).toBe("2026-01-01");
  });
});

describe("listBeans", () => {
  it("lists the user's shelf, newest first", async () => {
    await addBean(jason.id, { name: "Older" }, new Date("2026-11-01"));
    await addBean(jason.id, { name: "Newer" }, new Date("2026-11-20"));
    await addBean(other.id, { name: "Someone else's" });

    expect(names(await listBeans(jason.id))).toEqual(["Newer", "Older"]);
  });

  it("keeps archived beans off the shelf and lists them, most recently archived first", async () => {
    const first = await addBean(jason.id, { name: "Archived first" });
    const second = await addBean(jason.id, { name: "Archived second" });
    await addBean(jason.id, { name: "On the shelf" });
    await setBeanArchived(jason.id, first.id, true);
    await setBeanArchived(jason.id, second.id, true);

    expect(names(await listBeans(jason.id))).toEqual(["On the shelf"]);
    expect(names(await listBeans(jason.id, { archived: true }))).toEqual([
      "Archived second",
      "Archived first",
    ]);
  });

  it.each([
    ["name", "kiamugumo"],
    ["roaster", "RIDGELINE"],
    ["origin", "kirinyaga"],
    ["varietal", "sl28"],
  ])("finds beans by %s, ignoring case", async (_field, q) => {
    await addBean(jason.id, {
      name: "Kiamugumo AA",
      roaster: "Ridgeline Roasters",
      origin: "Kenya, Kirinyaga",
      varietal: "SL28, SL34",
    });
    await addBean(jason.id, {
      name: "Guji Hambela",
      roaster: "Harbour Coffee",
      origin: "Ethiopia, Guji",
      varietal: "Heirloom",
    });

    expect(names(await listBeans(jason.id, { q }))).toEqual(["Kiamugumo AA"]);
  });

  it("doesn't search the roaster's tasting notes", async () => {
    await addBean(jason.id, { tastingNotes: "Blackcurrant" });

    expect(await listBeans(jason.id, { q: "blackcurrant" })).toEqual([]);
  });

  it("ignores a blank search and trims the search text", async () => {
    await addBean(jason.id, { name: "Kiamugumo AA" });
    await addBean(jason.id, { name: "Guji Hambela" });

    expect(await listBeans(jason.id, { q: "   " })).toHaveLength(2);
    expect(names(await listBeans(jason.id, { q: "  guji " }))).toEqual([
      "Guji Hambela",
    ]);
  });

  it("treats %, _ and \\ in the search as plain characters", async () => {
    await addBean(jason.id, { name: "100% Bourbon" });
    await addBean(jason.id, { name: "Guji Hambela" });

    expect(names(await listBeans(jason.id, { q: "%" }))).toEqual([
      "100% Bourbon",
    ]);
    expect(await listBeans(jason.id, { q: "_" })).toEqual([]);
    expect(await listBeans(jason.id, { q: "\\" })).toEqual([]);
  });

  it("only searches the user's own beans", async () => {
    await addBean(other.id, { name: "Kiamugumo AA" });

    expect(await listBeans(jason.id, { q: "kiamugumo" })).toEqual([]);
    expect(await listBeans(jason.id, { archived: true })).toEqual([]);
  });
});

describe("listBeans brew stats", () => {
  async function addBrews(userId: string, beanId: string, ratings: number[]) {
    for (const rating of ratings) {
      await createBrew(userId, brewInput({ beanId, rating }));
    }
  }

  it("counts each bean's brews and averages their ratings", async () => {
    const brewed = await addBean(jason.id, { name: "Brewed" });
    const unbrewed = await addBean(jason.id, { name: "Unbrewed" });
    await addBrews(jason.id, brewed.id, [6, 7, 9]);
    await createBrew(jason.id, brewInput());

    const beans = await listBeans(jason.id);

    expect(beans.find((bean) => bean.id === brewed.id)).toMatchObject({
      brewCount: 3,
      averageRating: 22 / 3,
    });
    expect(beans.find((bean) => bean.id === unbrewed.id)).toMatchObject({
      brewCount: 0,
      averageRating: null,
    });
  });

  it("includes stats for archived beans", async () => {
    const bean = await addBean(jason.id);
    await addBrews(jason.id, bean.id, [8]);
    await setBeanArchived(jason.id, bean.id, true);

    expect(await listBeans(jason.id, { archived: true })).toMatchObject([
      { id: bean.id, brewCount: 1, averageRating: 8 },
    ]);
  });

  it("only counts the user's own brews", async () => {
    const bean = await addBean(jason.id);
    await addBrews(jason.id, bean.id, [4]);
    // The data layer won't link another user's brew to this bean; write one
    // directly to check the stats are scoped anyway.
    await db.brew.create({
      data: { ...brewInput({ rating: 10 }), userId: other.id, beanId: bean.id },
    });

    expect(await listBeans(jason.id)).toMatchObject([
      { brewCount: 1, averageRating: 4 },
    ]);
  });
});

describe("countBeans", () => {
  it("counts the user's shelf and archived beans separately", async () => {
    const archived = await addBean(jason.id);
    await setBeanArchived(jason.id, archived.id, true);
    await addBean(jason.id);
    await addBean(jason.id);
    await addBean(other.id);

    expect(await countBeans(jason.id)).toEqual({ shelf: 2, archived: 1 });
    expect(await countBeans(other.id)).toEqual({ shelf: 1, archived: 0 });
  });
});

describe("getBean", () => {
  it("returns the user's bean, archived or not", async () => {
    const bean = await addBean(jason.id);
    await setBeanArchived(jason.id, bean.id, true);

    expect(await getBean(jason.id, bean.id)).toMatchObject({
      id: bean.id,
      archivedAt: expect.any(String),
    });
  });

  it("returns null for another user's bean, the same as a missing one", async () => {
    const theirs = await addBean(other.id);

    expect(await getBean(jason.id, theirs.id)).toBeNull();
    expect(await getBean(jason.id, "missing")).toBeNull();
  });
});

describe("updateBean", () => {
  it("replaces the bean's fields and clears the ones left blank", async () => {
    const bean = await addBean(jason.id, {
      origin: "Kenya",
      process: "WASHED",
      roastDate: "2026-10-28",
    });

    const updated = await updateBean(
      jason.id,
      bean.id,
      beanInput({ name: "Kiamugumo AB", roastLevel: "MEDIUM" }),
    );

    expect(updated).toMatchObject({
      id: bean.id,
      name: "Kiamugumo AB",
      origin: null,
      process: null,
      roastLevel: "MEDIUM",
      roastDate: null,
    });
    expect(updated!.updatedAt > bean.updatedAt).toBe(true);
    expect(await getBean(jason.id, bean.id)).toEqual(updated);
  });

  it("returns null and changes nothing for another user's bean", async () => {
    const theirs = await addBean(other.id, { name: "Theirs" });

    expect(
      await updateBean(jason.id, theirs.id, beanInput({ name: "Mine now" })),
    ).toBeNull();
    expect(await getBean(other.id, theirs.id)).toEqual(theirs);
  });

  it("returns null for a missing bean", async () => {
    expect(await updateBean(jason.id, "missing", beanInput())).toBeNull();
  });
});

describe("setBeanArchived", () => {
  it("archives and restores the user's bean", async () => {
    const bean = await addBean(jason.id);

    const archived = await setBeanArchived(jason.id, bean.id, true);
    expect(archived?.archivedAt).toEqual(expect.any(String));

    const restored = await setBeanArchived(jason.id, bean.id, false);
    expect(restored?.archivedAt).toBeNull();
    expect(names(await listBeans(jason.id))).toEqual([bean.name]);
  });

  it("returns null and changes nothing for another user's bean", async () => {
    const theirs = await addBean(other.id);

    expect(await setBeanArchived(jason.id, theirs.id, true)).toBeNull();
    expect(await getBean(other.id, theirs.id)).toEqual(theirs);
  });
});
