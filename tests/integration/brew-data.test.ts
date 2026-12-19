import { beforeEach, describe, expect, it } from "vitest";

import { createBean, setBeanArchived } from "@/server/data/beans";
import {
  BREWS_PAGE_SIZE,
  type BrewDTO,
  createBrew,
  deleteBrew,
  getBrew,
  getLatestBrewFor,
  listBrews,
  listGrinders,
  updateBrew,
} from "@/server/data/brews";
import { db } from "@/server/db";

import { beanInput, brewInput, createUser } from "./factories";

let jason: { id: string };
let other: { id: string };

beforeEach(async () => {
  jason = await createUser("Jason");
  other = await createUser("Other");
});

async function addBrew(
  userId: string,
  overrides: Record<string, unknown> = {},
): Promise<BrewDTO> {
  const result = await createBrew(userId, brewInput(overrides));
  if (!result.ok) throw new Error(`Could not add brew: ${result.missing}`);
  return result.brew;
}

async function addBean(userId: string, name = "Kiamugumo AA") {
  return createBean(userId, beanInput({ name }));
}

function ids(brews: { id: string }[]) {
  return brews.map((brew) => brew.id);
}

function day(date: string) {
  return `${date}T08:00:00.000Z`;
}

describe("createBrew", () => {
  it("stores the brew for the user and returns a DTO with plain numbers", async () => {
    const bean = await addBean(jason.id);

    const result = await createBrew(
      jason.id,
      brewInput({
        beanId: bean.id,
        params: { bloomWaterG: 45, pours: 3 },
        doseG: 15.3,
        waterG: 250.5,
        waterTempC: 93.5,
        totalTimeS: 175,
        grinder: "Comandante C40",
        extraction: -1,
        acidity: 4,
        notes: "Bright",
      }),
    );

    expect(result).toEqual({
      ok: true,
      brew: {
        id: expect.any(String),
        method: "V60",
        params: { bloomWaterG: 45, pours: 3 },
        bean: {
          id: bean.id,
          name: "Kiamugumo AA",
          roaster: "Ridgeline Roasters",
        },
        brewedAt: "2026-11-02T08:00:00.000Z",
        doseG: 15.3,
        waterG: 250.5,
        yieldG: null,
        waterTempC: 93.5,
        grinder: "Comandante C40",
        grindSetting: null,
        totalTimeS: 175,
        rating: 8,
        extraction: -1,
        acidity: 4,
        sweetness: null,
        body: null,
        bitterness: null,
        notes: "Bright",
        nextTime: null,
        createdAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/),
        updatedAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/),
      },
    });
    const row = await db.brew.findFirstOrThrow();
    expect(row.userId).toBe(jason.id);
  });

  it("stores a brew without a bean", async () => {
    const brew = await addBrew(jason.id);
    expect(brew.bean).toBeNull();
  });

  it("refuses another user's bean, an archived bean and a missing one", async () => {
    const othersBean = await addBean(other.id);
    const archived = await addBean(jason.id);
    await setBeanArchived(jason.id, archived.id, true);

    for (const beanId of [othersBean.id, archived.id, "no-such-bean"]) {
      expect(await createBrew(jason.id, brewInput({ beanId }))).toEqual({
        ok: false,
        missing: "bean",
      });
    }
    expect(await db.brew.count()).toBe(0);
  });
});

describe("getBrew", () => {
  it("returns the user's brew", async () => {
    const brew = await addBrew(jason.id);
    expect(await getBrew(jason.id, brew.id)).toEqual(brew);
  });

  it("returns null for another user's brew, the same as a missing one", async () => {
    const brew = await addBrew(other.id);
    expect(await getBrew(jason.id, brew.id)).toBeNull();
    expect(await getBrew(jason.id, "no-such-brew")).toBeNull();
  });

  it("drops stored params that no longer match the method", async () => {
    const brew = await addBrew(jason.id, { params: { pours: 3 } });
    await db.brew.update({
      where: { id: brew.id },
      data: { params: { pours: "three", grams: 1 } },
    });

    expect(await getBrew(jason.id, brew.id)).toMatchObject({
      method: "V60",
      params: {},
    });
  });

  it("keeps the brew when its bean is deleted", async () => {
    const bean = await addBean(jason.id);
    const brew = await addBrew(jason.id, { beanId: bean.id });
    await db.bean.delete({ where: { id: bean.id } });

    expect(await getBrew(jason.id, brew.id)).toMatchObject({ bean: null });
  });
});

describe("updateBrew", () => {
  it("replaces the brew's fields and clears the ones left blank", async () => {
    const brew = await addBrew(jason.id, {
      grinder: "Comandante C40",
      notes: "Bright",
      acidity: 4,
    });

    const result = await updateBrew(
      jason.id,
      brew.id,
      brewInput({
        method: "ESPRESSO",
        params: { pressureBar: 9 },
        doseG: 18,
        yieldG: 36,
        rating: 6,
      }),
    );

    expect(result).toEqual({
      ok: true,
      brew: expect.objectContaining({
        id: brew.id,
        method: "ESPRESSO",
        params: { pressureBar: 9 },
        doseG: 18,
        waterG: null,
        yieldG: 36,
        rating: 6,
        grinder: null,
        notes: null,
        acidity: null,
      }),
    });
  });

  it("refuses another user's brew and changes nothing, like a missing one", async () => {
    const brew = await addBrew(other.id);

    expect(
      await updateBrew(jason.id, brew.id, brewInput({ rating: 1 })),
    ).toEqual({ ok: false, missing: "brew" });
    expect(
      await updateBrew(jason.id, "no-such-brew", brewInput({ rating: 1 })),
    ).toEqual({ ok: false, missing: "brew" });
    expect(await getBrew(other.id, brew.id)).toEqual(brew);
  });

  it("refuses another user's bean", async () => {
    const brew = await addBrew(jason.id);
    const othersBean = await addBean(other.id);

    expect(
      await updateBrew(jason.id, brew.id, brewInput({ beanId: othersBean.id })),
    ).toEqual({ ok: false, missing: "bean" });
    expect((await getBrew(jason.id, brew.id))?.bean).toBeNull();
  });

  it("keeps a bean archived since, but won't switch to another archived bean", async () => {
    const used = await addBean(jason.id, "Used");
    const unused = await addBean(jason.id, "Unused");
    const brew = await addBrew(jason.id, { beanId: used.id });
    await setBeanArchived(jason.id, used.id, true);
    await setBeanArchived(jason.id, unused.id, true);

    expect(
      await updateBrew(
        jason.id,
        brew.id,
        brewInput({ beanId: used.id, rating: 9 }),
      ),
    ).toMatchObject({ ok: true, brew: { rating: 9, bean: { id: used.id } } });
    expect(
      await updateBrew(jason.id, brew.id, brewInput({ beanId: unused.id })),
    ).toEqual({ ok: false, missing: "bean" });
  });
});

describe("deleteBrew", () => {
  it("deletes the user's brew", async () => {
    const brew = await addBrew(jason.id);

    expect(await deleteBrew(jason.id, brew.id)).toBe(true);
    expect(await getBrew(jason.id, brew.id)).toBeNull();
  });

  it("returns false and keeps another user's brew", async () => {
    const brew = await addBrew(other.id);

    expect(await deleteBrew(jason.id, brew.id)).toBe(false);
    expect(await deleteBrew(jason.id, "no-such-brew")).toBe(false);
    expect(await getBrew(other.id, brew.id)).toEqual(brew);
  });
});

describe("listBrews", () => {
  it("lists only the user's brews, newest first", async () => {
    const older = await addBrew(jason.id, { brewedAt: day("2026-11-01") });
    const newer = await addBrew(jason.id, { brewedAt: day("2026-11-03") });
    await addBrew(other.id, { brewedAt: day("2026-11-02") });

    expect(await listBrews(jason.id)).toEqual({
      brews: [newer, older],
      total: 2,
      page: 1,
      pageCount: 1,
    });
  });

  it("orders brews at the same moment by id, the same way every time", async () => {
    const brews = await Promise.all(
      [1, 2, 3].map(() => addBrew(jason.id, { brewedAt: day("2026-11-01") })),
    );
    const byIdDesc = ids(brews).sort().reverse();

    expect(ids((await listBrews(jason.id)).brews)).toEqual(byIdDesc);
    expect(ids((await listBrews(jason.id, { sort: "oldest" })).brews)).toEqual(
      [...byIdDesc].reverse(),
    );
  });

  it("sorts oldest first, or by rating with the newest first among ties", async () => {
    const a = await addBrew(jason.id, {
      brewedAt: day("2026-11-01"),
      rating: 6,
    });
    const b = await addBrew(jason.id, {
      brewedAt: day("2026-11-02"),
      rating: 9,
    });
    const c = await addBrew(jason.id, {
      brewedAt: day("2026-11-03"),
      rating: 6,
    });

    expect(ids((await listBrews(jason.id, { sort: "oldest" })).brews)).toEqual(
      ids([a, b, c]),
    );
    expect(ids((await listBrews(jason.id, { sort: "rating" })).brews)).toEqual(
      ids([b, c, a]),
    );
  });

  it("filters by any of several methods", async () => {
    const v60 = await addBrew(jason.id, { brewedAt: day("2026-11-01") });
    const espresso = await addBrew(jason.id, {
      method: "ESPRESSO",
      yieldG: 36,
      brewedAt: day("2026-11-02"),
    });
    await addBrew(jason.id, { method: "CHEMEX" });

    expect(
      ids((await listBrews(jason.id, { methods: ["V60", "ESPRESSO"] })).brews),
    ).toEqual(ids([espresso, v60]));
    expect((await listBrews(jason.id, { methods: [] })).total).toBe(3);
  });

  it("filters by bean", async () => {
    const bean = await addBean(jason.id);
    const withBean = await addBrew(jason.id, { beanId: bean.id });
    await addBrew(jason.id);

    expect(ids((await listBrews(jason.id, { beanId: bean.id })).brews)).toEqual(
      [withBean.id],
    );
  });

  it("filters by minimum rating, inclusive", async () => {
    await addBrew(jason.id, { rating: 5 });
    const six = await addBrew(jason.id, { rating: 6 });
    const nine = await addBrew(jason.id, { rating: 9 });

    expect(
      ids((await listBrews(jason.id, { minRating: 6, sort: "rating" })).brews),
    ).toEqual(ids([nine, six]));
  });

  it("filters by a date range that includes its start and excludes its end", async () => {
    await addBrew(jason.id, { brewedAt: "2026-10-31T23:59:59.999Z" });
    const start = await addBrew(jason.id, {
      brewedAt: "2026-11-01T00:00:00.000Z",
    });
    const end = await addBrew(jason.id, {
      brewedAt: "2026-11-30T23:59:59.999Z",
    });
    await addBrew(jason.id, { brewedAt: "2026-12-01T00:00:00.000Z" });

    const november = {
      from: new Date("2026-11-01T00:00:00Z"),
      to: new Date("2026-12-01T00:00:00Z"),
    };
    expect(ids((await listBrews(jason.id, november)).brews)).toEqual(
      ids([end, start]),
    );
    expect((await listBrews(jason.id, { from: november.from })).total).toBe(3);
    expect((await listBrews(jason.id, { to: november.to })).total).toBe(3);
  });

  it("searches notes and next-time notes, ignoring case", async () => {
    const inNotes = await addBrew(jason.id, {
      brewedAt: day("2026-11-02"),
      notes: "Juicy, BLACKCURRANT finish",
    });
    const inNextTime = await addBrew(jason.id, {
      brewedAt: day("2026-11-01"),
      nextTime: "Chase the blackcurrant with a finer grind",
    });
    await addBrew(jason.id, { notes: "Chocolate", grinder: "Blackcurrant" });

    expect(
      ids((await listBrews(jason.id, { q: " blackcurrant " })).brews),
    ).toEqual(ids([inNotes, inNextTime]));
    expect((await listBrews(jason.id, { q: "  " })).total).toBe(3);
  });

  it("treats % and _ in the search as plain characters", async () => {
    const percent = await addBrew(jason.id, { notes: "Up 10% on the dose" });
    await addBrew(jason.id, { notes: "Up 10 on the dose" });

    expect(ids((await listBrews(jason.id, { q: "10%" })).brews)).toEqual([
      percent.id,
    ]);
    expect((await listBrews(jason.id, { q: "_" })).total).toBe(0);
  });

  it("combines filters", async () => {
    const bean = await addBean(jason.id);
    const match = await addBrew(jason.id, {
      beanId: bean.id,
      rating: 8,
      notes: "Sweet",
    });
    await addBrew(jason.id, { beanId: bean.id, rating: 4, notes: "Sweet" });
    await addBrew(jason.id, { rating: 8, notes: "Sweet" });
    await addBrew(jason.id, { beanId: bean.id, rating: 8, notes: "Flat" });

    const { brews } = await listBrews(jason.id, {
      methods: ["V60"],
      beanId: bean.id,
      minRating: 7,
      q: "sweet",
    });
    expect(ids(brews)).toEqual([match.id]);
  });

  it("pages through the brews without gaps or repeats", async () => {
    const total = BREWS_PAGE_SIZE * 2 + 5;
    await db.brew.createMany({
      data: Array.from({ length: total }, (_, i) => ({
        userId: jason.id,
        method: "V60" as const,
        // Brews come in pairs that share a moment, and the pair at positions
        // 20 and 21 straddles the first page break.
        brewedAt: new Date(Date.UTC(2026, 10, 1, 0, Math.floor(i / 2))),
        doseG: 15,
        waterG: 250,
        rating: 8,
      })),
    });

    const pages = await Promise.all(
      [1, 2, 3].map((page) => listBrews(jason.id, { page })),
    );
    expect(pages.map((page) => page.brews.length)).toEqual([
      BREWS_PAGE_SIZE,
      BREWS_PAGE_SIZE,
      5,
    ]);
    expect(
      pages.map((page) => [page.page, page.total, page.pageCount]),
    ).toEqual([
      [1, total, 3],
      [2, total, 3],
      [3, total, 3],
    ]);

    const paged = pages.flatMap((page) => ids(page.brews));
    const all = await db.brew.findMany({
      orderBy: [{ brewedAt: "desc" }, { id: "desc" }],
      select: { id: true },
    });
    expect(paged).toEqual(ids(all));
  });

  it("returns an empty page past the end and treats a bad page as the first", async () => {
    const brew = await addBrew(jason.id);

    expect(await listBrews(jason.id, { page: 2 })).toEqual({
      brews: [],
      total: 1,
      page: 2,
      pageCount: 1,
    });
    for (const page of [0, -1, 1.5, Number.NaN]) {
      expect(await listBrews(jason.id, { page })).toMatchObject({
        brews: [brew],
        page: 1,
      });
    }
  });

  it("returns no pages for a user with no brews", async () => {
    expect(await listBrews(jason.id)).toEqual({
      brews: [],
      total: 0,
      page: 1,
      pageCount: 0,
    });
  });
});

describe("getLatestBrewFor", () => {
  it("returns the most recent brew of the bean with the method", async () => {
    const bean = await addBean(jason.id);
    const otherBean = await addBean(jason.id, "Guji Hambela");
    await addBrew(jason.id, { beanId: bean.id, brewedAt: day("2026-11-01") });
    const latest = await addBrew(jason.id, {
      beanId: bean.id,
      brewedAt: day("2026-11-02"),
    });
    await addBrew(jason.id, {
      beanId: bean.id,
      method: "CHEMEX",
      brewedAt: day("2026-11-03"),
    });
    await addBrew(jason.id, {
      beanId: otherBean.id,
      brewedAt: day("2026-11-04"),
    });

    expect(await getLatestBrewFor(jason.id, bean.id, "V60")).toEqual(latest);
  });

  it("returns null when the user hasn't brewed it that way", async () => {
    const bean = await addBean(jason.id);
    await addBrew(jason.id, { beanId: bean.id });

    expect(await getLatestBrewFor(jason.id, bean.id, "CHEMEX")).toBeNull();
    expect(await getLatestBrewFor(other.id, bean.id, "V60")).toBeNull();
  });
});

describe("listGrinders", () => {
  it("lists each grinder once, most recently used first", async () => {
    await addBrew(jason.id, {
      grinder: "Comandante C40",
      brewedAt: day("2026-11-01"),
    });
    await addBrew(jason.id, {
      grinder: "Niche Zero",
      brewedAt: day("2026-11-02"),
    });
    await addBrew(jason.id, {
      grinder: "Comandante C40",
      brewedAt: day("2026-11-03"),
    });
    await addBrew(jason.id, { grinder: "Ode", brewedAt: day("2026-10-01") });

    expect(await listGrinders(jason.id)).toEqual([
      "Comandante C40",
      "Niche Zero",
      "Ode",
    ]);
  });

  it("leaves out brews with no grinder and other users' grinders", async () => {
    await addBrew(jason.id, { grinder: null });
    await addBrew(other.id, { grinder: "Niche Zero" });

    expect(await listGrinders(jason.id)).toEqual([]);
  });
});
