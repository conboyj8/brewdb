import { beforeEach, describe, expect, it } from "vitest";

import { db } from "@/server/db";

import { createUser } from "./factories";

// These write straight through Prisma, skipping validation, to prove the
// database enforces the ranges on its own.

let userId: string;

beforeEach(async () => {
  userId = (await createUser()).id;
});

function insertBrew(overrides: Record<string, unknown>) {
  return db.brew.create({
    data: {
      userId,
      method: "V60",
      doseG: 15,
      waterG: 250,
      rating: 8,
      ...overrides,
    },
  });
}

describe("brew check constraints", () => {
  it("accepts a brew inside every range", async () => {
    await expect(
      insertBrew({
        rating: 10,
        extraction: -2,
        acidity: 1,
        sweetness: 5,
        body: 3,
        bitterness: 1,
      }),
    ).resolves.toMatchObject({ rating: 10 });
  });

  it.each([0, 11, -1])("rejects a rating of %i", async (rating) => {
    await expect(insertBrew({ rating })).rejects.toThrow(/brew_rating_check/);
  });

  it.each([-3, 3])("rejects an extraction of %i", async (extraction) => {
    await expect(insertBrew({ extraction })).rejects.toThrow(
      /brew_extraction_check/,
    );
  });

  it.each(["acidity", "sweetness", "body", "bitterness"])(
    "rejects %s outside 1 to 5",
    async (column) => {
      await expect(insertBrew({ [column]: 0 })).rejects.toThrow(
        `brew_${column}_check`,
      );
      await expect(insertBrew({ [column]: 6 })).rejects.toThrow(
        `brew_${column}_check`,
      );
    },
  );

  it.each(["doseG", "waterG", "yieldG"])(
    "rejects a %s of zero",
    async (column) => {
      await expect(insertBrew({ [column]: 0 })).rejects.toThrow(
        `brew_${column}_check`,
      );
    },
  );

  it("allows the optional columns to be empty", async () => {
    await expect(
      insertBrew({ waterG: null, yieldG: null, extraction: null }),
    ).resolves.toMatchObject({ waterG: null, yieldG: null });
  });
});
