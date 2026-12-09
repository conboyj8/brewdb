import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { BrewFormValues } from "@/lib/validations/brew";
import { createBrew, deleteBrew, updateBrew } from "@/server/actions/brews";
import * as beanData from "@/server/data/beans";
import * as brewData from "@/server/data/brews";
import { db } from "@/server/db";
import { requireUser } from "@/server/session";

import { beanInput, brewInput, createUser } from "./factories";

vi.mock("@/server/session", () => ({ requireUser: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

type User = Awaited<ReturnType<typeof requireUser>>;

let jason: User;
let other: User;

// What the form sends: blanks as null or "", the time as an ISO string.
const form: BrewFormValues = {
  method: "V60",
  params: { bloomWaterG: 45, filter: "" },
  beanId: null,
  brewedAt: "2026-11-02T08:12:00.000Z",
  doseG: 15,
  waterG: 250,
  yieldG: null,
  waterTempC: 94,
  totalTimeS: 175,
  grinder: "",
  grindSetting: "",
  rating: 8,
  extraction: null,
  acidity: null,
  sweetness: null,
  body: null,
  bitterness: null,
  notes: "",
  nextTime: "",
};

// A crafted request can send any JSON value where the action expects an id.
const filterInsteadOfId = { not: "" } as unknown as string;

beforeEach(async () => {
  vi.resetAllMocks();
  jason = await createUser("Jason");
  other = await createUser("Other");
  vi.mocked(requireUser).mockResolvedValue(jason);
});

function signedOut() {
  vi.mocked(requireUser).mockImplementation(async () => redirect("/sign-in"));
}

const redirectToSignIn = {
  digest: expect.stringContaining(";/sign-in;"),
};

const beanUnavailable = {
  ok: false,
  error: "Check the highlighted fields",
  fieldErrors: { beanId: ["Choose a bean from your shelf"] },
};

function expectBrewPagesRevalidated() {
  expect(revalidatePath).toHaveBeenCalledWith("/brews", "layout");
  expect(revalidatePath).toHaveBeenCalledWith("/beans", "layout");
  expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
  expect(revalidatePath).toHaveBeenCalledWith("/insights");
}

async function brewsOf(user: User) {
  return (await brewData.listBrews(user.id)).brews;
}

describe("createBrew", () => {
  it("logs a brew for the signed-in user", async () => {
    const bean = await beanData.createBean(jason.id, beanInput());

    const result = await createBrew({ ...form, beanId: bean.id });

    expect(result).toEqual({
      ok: true,
      data: expect.objectContaining({
        method: "V60",
        params: { bloomWaterG: 45 },
        bean: expect.objectContaining({ id: bean.id }),
        doseG: 15,
        waterG: 250,
        grinder: null,
        notes: null,
      }),
    });
    expect(await brewsOf(jason)).toEqual([result.ok && result.data]);
    expectBrewPagesRevalidated();
  });

  it("ignores a userId sent with the input", async () => {
    await createBrew({ ...form, userId: other.id } as BrewFormValues);

    expect(await brewsOf(other)).toEqual([]);
    expect(await brewsOf(jason)).toHaveLength(1);
  });

  it("returns an error for each invalid field and saves nothing", async () => {
    const result = await createBrew({
      ...form,
      doseG: null as unknown as number,
      waterG: null,
      rating: 11,
      params: { bloomWaterG: 0 },
    });

    expect(result).toEqual({
      ok: false,
      error: "Check the highlighted fields",
      fieldErrors: {
        doseG: ["Enter the dose"],
        waterG: ["Enter the water"],
        rating: ["Rating must be between half a star and 5 stars"],
        "params.bloomWaterG": ["Bloom water must be between 1 and 500 g"],
      },
    });
    expect(await db.brew.count()).toBe(0);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("requires a yield for espresso and stores it without water", async () => {
    const espresso = { ...form, method: "ESPRESSO", params: {} } as const;

    expect(await createBrew(espresso)).toMatchObject({
      ok: false,
      fieldErrors: { yieldG: ["Enter the yield"] },
    });

    const result = await createBrew({ ...espresso, doseG: 18, yieldG: 36 });
    expect(result).toMatchObject({
      ok: true,
      data: { method: "ESPRESSO", yieldG: 36, waterG: null },
    });
  });

  it("won't put another user's bean on the brew", async () => {
    const theirs = await beanData.createBean(other.id, beanInput());

    const result = await createBrew({ ...form, beanId: theirs.id });

    expect(result).toEqual(beanUnavailable);
    expect(result).toEqual(await createBrew({ ...form, beanId: "missing" }));
    expect(await db.brew.count()).toBe(0);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("won't put an archived bean on a new brew", async () => {
    const bean = await beanData.createBean(jason.id, beanInput());
    await beanData.setBeanArchived(jason.id, bean.id, true);

    expect(await createBrew({ ...form, beanId: bean.id })).toEqual(
      beanUnavailable,
    );
  });

  it("sends signed-out visitors to sign in and saves nothing", async () => {
    signedOut();

    await expect(createBrew(form)).rejects.toMatchObject(redirectToSignIn);
    expect(await db.brew.count()).toBe(0);
  });
});

describe("updateBrew", () => {
  it("saves changes to the user's brew", async () => {
    const created = await brewData.createBrew(jason.id, brewInput());
    if (!created.ok) throw new Error("Could not add brew");

    const result = await updateBrew(created.brew.id, {
      ...form,
      rating: 9,
      nextTime: "Same again",
    });

    expect(result).toMatchObject({
      ok: true,
      data: { id: created.brew.id, rating: 9, nextTime: "Same again" },
    });
    expect(await brewData.getBrew(jason.id, created.brew.id)).toMatchObject({
      rating: 9,
    });
    expectBrewPagesRevalidated();
  });

  it("treats another user's brew exactly like a missing one", async () => {
    const theirs = await brewData.createBrew(other.id, brewInput());
    if (!theirs.ok) throw new Error("Could not add brew");

    const result = await updateBrew(theirs.brew.id, { ...form, rating: 1 });

    expect(result).toEqual({ ok: false, error: "Brew not found" });
    expect(result).toEqual(await updateBrew("missing", form));
    expect(await brewData.getBrew(other.id, theirs.brew.id)).toEqual(
      theirs.brew,
    );
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("won't move the brew to another user's bean", async () => {
    const created = await brewData.createBrew(jason.id, brewInput());
    if (!created.ok) throw new Error("Could not add brew");
    const theirs = await beanData.createBean(other.id, beanInput());

    expect(
      await updateBrew(created.brew.id, { ...form, beanId: theirs.id }),
    ).toEqual(beanUnavailable);
    expect(await brewData.getBrew(jason.id, created.brew.id)).toEqual(
      created.brew,
    );
  });

  it("returns field errors before looking the brew up", async () => {
    const theirs = await brewData.createBrew(other.id, brewInput());
    if (!theirs.ok) throw new Error("Could not add brew");

    const result = await updateBrew(theirs.brew.id, { ...form, rating: 0 });

    expect(result).toEqual(await updateBrew("missing", { ...form, rating: 0 }));
    expect(result).toMatchObject({
      ok: false,
      fieldErrors: {
        rating: ["Rating must be between half a star and 5 stars"],
      },
    });
  });

  it("rejects an id that isn't a string", async () => {
    const created = await brewData.createBrew(jason.id, brewInput());
    if (!created.ok) throw new Error("Could not add brew");

    const result = await updateBrew(filterInsteadOfId, { ...form, rating: 1 });

    expect(result).toEqual({ ok: false, error: "Brew not found" });
    expect(await brewData.getBrew(jason.id, created.brew.id)).toEqual(
      created.brew,
    );
  });

  it("sends signed-out visitors to sign in and changes nothing", async () => {
    const created = await brewData.createBrew(jason.id, brewInput());
    if (!created.ok) throw new Error("Could not add brew");
    signedOut();

    await expect(
      updateBrew(created.brew.id, { ...form, rating: 1 }),
    ).rejects.toMatchObject(redirectToSignIn);
    expect(await brewData.getBrew(jason.id, created.brew.id)).toEqual(
      created.brew,
    );
  });
});

describe("deleteBrew", () => {
  it("deletes the user's brew", async () => {
    const created = await brewData.createBrew(jason.id, brewInput());
    if (!created.ok) throw new Error("Could not add brew");

    expect(await deleteBrew(created.brew.id)).toEqual({
      ok: true,
      data: undefined,
    });
    expect(await db.brew.count()).toBe(0);
    expectBrewPagesRevalidated();
  });

  it("treats another user's brew exactly like a missing one", async () => {
    const theirs = await brewData.createBrew(other.id, brewInput());
    if (!theirs.ok) throw new Error("Could not add brew");

    const result = await deleteBrew(theirs.brew.id);

    expect(result).toEqual({ ok: false, error: "Brew not found" });
    expect(result).toEqual(await deleteBrew("missing"));
    expect(await db.brew.count()).toBe(1);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("rejects an id that isn't a string", async () => {
    await brewData.createBrew(jason.id, brewInput());

    expect(await deleteBrew(filterInsteadOfId)).toEqual({
      ok: false,
      error: "Brew not found",
    });
    expect(await db.brew.count()).toBe(1);
  });

  it("sends signed-out visitors to sign in and deletes nothing", async () => {
    const created = await brewData.createBrew(jason.id, brewInput());
    if (!created.ok) throw new Error("Could not add brew");
    signedOut();

    await expect(deleteBrew(created.brew.id)).rejects.toMatchObject(
      redirectToSignIn,
    );
    expect(await db.brew.count()).toBe(1);
  });
});
