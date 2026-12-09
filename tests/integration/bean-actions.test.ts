import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  archiveBean,
  createBean,
  restoreBean,
  updateBean,
} from "@/server/actions/beans";
import * as beanData from "@/server/data/beans";
import { db } from "@/server/db";
import { requireUser } from "@/server/session";

import { beanInput, createUser } from "./factories";

vi.mock("@/server/session", () => ({ requireUser: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

type User = Awaited<ReturnType<typeof requireUser>>;

let jason: User;
let other: User;

const form = {
  name: "Kiamugumo AA",
  roaster: "Ridgeline Roasters",
  origin: "",
  process: null,
  roastLevel: "LIGHT",
  roastDate: "2026-10-28",
  varietal: "",
  tastingNotes: "",
} as const;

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

describe("createBean", () => {
  it("adds a bean to the signed-in user's shelf", async () => {
    const result = await createBean(form);

    expect(result).toEqual({
      ok: true,
      data: expect.objectContaining({
        name: "Kiamugumo AA",
        origin: null,
        roastLevel: "LIGHT",
        roastDate: "2026-10-28",
      }),
    });
    expect(await beanData.listBeans(jason.id)).toEqual([
      { ...(result.ok && result.data), brewCount: 0, averageRating: null },
    ]);
    expect(revalidatePath).toHaveBeenCalledWith("/beans");
  });

  it("ignores a userId sent with the input", async () => {
    await createBean({ ...form, userId: other.id } as typeof form);

    expect(await beanData.listBeans(other.id)).toEqual([]);
    expect(await beanData.listBeans(jason.id)).toHaveLength(1);
  });

  it("returns an error for each invalid field and saves nothing", async () => {
    const result = await createBean({
      ...form,
      name: " ",
      roaster: "x".repeat(81),
      roastDate: "2999-01-01",
    });

    expect(result).toEqual({
      ok: false,
      error: "Check the highlighted fields",
      fieldErrors: {
        name: ["Enter the bean's name"],
        roaster: ["Use 80 characters or fewer"],
        roastDate: ["Roast date can't be in the future"],
      },
    });
    expect(await db.bean.count()).toBe(0);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("sends signed-out visitors to sign in and saves nothing", async () => {
    signedOut();

    await expect(createBean(form)).rejects.toMatchObject(redirectToSignIn);
    expect(await db.bean.count()).toBe(0);
  });
});

describe("updateBean", () => {
  it("saves changes to the user's bean", async () => {
    const bean = await beanData.createBean(jason.id, beanInput());

    const result = await updateBean(bean.id, { ...form, name: "Kiamugumo AB" });

    expect(result).toMatchObject({ ok: true, data: { name: "Kiamugumo AB" } });
    expect(await beanData.getBean(jason.id, bean.id)).toMatchObject({
      name: "Kiamugumo AB",
    });
    expect(revalidatePath).toHaveBeenCalledWith("/beans");
    expect(revalidatePath).toHaveBeenCalledWith(`/beans/${bean.id}`);
  });

  it("treats another user's bean exactly like a missing one", async () => {
    const theirs = await beanData.createBean(other.id, beanInput());

    const result = await updateBean(theirs.id, form);

    expect(result).toEqual({ ok: false, error: "Bean not found" });
    expect(result).toEqual(await updateBean("missing", form));
    expect(await beanData.getBean(other.id, theirs.id)).toEqual(theirs);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("returns field errors before looking the bean up", async () => {
    const theirs = await beanData.createBean(other.id, beanInput());

    const result = await updateBean(theirs.id, { ...form, roaster: "" });

    expect(result).toEqual(
      await updateBean("missing", { ...form, roaster: "" }),
    );
    expect(result).toMatchObject({
      ok: false,
      fieldErrors: { roaster: ["Enter the roaster"] },
    });
  });

  it("rejects an id that isn't a string", async () => {
    const bean = await beanData.createBean(jason.id, beanInput());

    const result = await updateBean(filterInsteadOfId, {
      ...form,
      name: "Renamed",
    });

    expect(result).toEqual({ ok: false, error: "Bean not found" });
    expect(await beanData.getBean(jason.id, bean.id)).toEqual(bean);
  });

  it("sends signed-out visitors to sign in and changes nothing", async () => {
    const bean = await beanData.createBean(jason.id, beanInput());
    signedOut();

    await expect(
      updateBean(bean.id, { ...form, name: "Renamed" }),
    ).rejects.toMatchObject(redirectToSignIn);
    expect(await beanData.getBean(jason.id, bean.id)).toEqual(bean);
  });
});

describe("archiveBean and restoreBean", () => {
  it("move the user's bean off the shelf and back", async () => {
    const bean = await beanData.createBean(jason.id, beanInput());

    const archived = await archiveBean(bean.id);
    expect(archived).toMatchObject({
      ok: true,
      data: { id: bean.id, archivedAt: expect.any(String) },
    });
    expect(await beanData.listBeans(jason.id)).toEqual([]);
    expect(revalidatePath).toHaveBeenCalledWith("/beans");
    expect(revalidatePath).toHaveBeenCalledWith(`/beans/${bean.id}`);

    const restored = await restoreBean(bean.id);
    expect(restored).toMatchObject({
      ok: true,
      data: { id: bean.id, archivedAt: null },
    });
    expect(await beanData.listBeans(jason.id, { archived: true })).toEqual([]);
  });

  it.each([
    ["archiveBean", archiveBean],
    ["restoreBean", restoreBean],
  ])(
    "%s treats another user's bean exactly like a missing one",
    async (_name, action) => {
      const theirs = await beanData.createBean(other.id, beanInput());
      await beanData.setBeanArchived(
        other.id,
        theirs.id,
        action === restoreBean,
      );
      const before = await beanData.getBean(other.id, theirs.id);

      const result = await action(theirs.id);

      expect(result).toEqual({ ok: false, error: "Bean not found" });
      expect(result).toEqual(await action("missing"));
      expect(await beanData.getBean(other.id, theirs.id)).toEqual(before);
      expect(revalidatePath).not.toHaveBeenCalled();
    },
  );

  it("rejects an id that isn't a string", async () => {
    await beanData.createBean(jason.id, beanInput());

    expect(await archiveBean(filterInsteadOfId)).toEqual({
      ok: false,
      error: "Bean not found",
    });
    expect(await beanData.listBeans(jason.id)).toHaveLength(1);
  });

  it("sends signed-out visitors to sign in", async () => {
    const bean = await beanData.createBean(jason.id, beanInput());
    signedOut();

    await expect(archiveBean(bean.id)).rejects.toMatchObject(redirectToSignIn);
    expect(await beanData.listBeans(jason.id)).toHaveLength(1);
  });
});
