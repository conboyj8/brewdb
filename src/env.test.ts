import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// env.ts validates on import, so each test stubs the environment and imports a fresh copy.
async function importEnv() {
  const { env } = await import("./env");
  return env;
}

describe("env", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("SKIP_ENV_VALIDATION", undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    "postgresql://brewdb:brewdb@localhost:5432/brewdb",
    "postgres://brewdb:brewdb@localhost:5432/brewdb",
  ])("accepts %s", async (url) => {
    vi.stubEnv("DATABASE_URL", url);

    await expect(importEnv()).resolves.toMatchObject({ DATABASE_URL: url });
  });

  it("rejects a missing DATABASE_URL", async () => {
    vi.stubEnv("DATABASE_URL", undefined);

    await expect(importEnv()).rejects.toThrow(/DATABASE_URL/);
  });

  it("rejects a connection string for another database", async () => {
    vi.stubEnv("DATABASE_URL", "mysql://brewdb:brewdb@localhost:3306/brewdb");

    await expect(importEnv()).rejects.toThrow(
      "Must be a postgresql:// connection string",
    );
  });

  it("skips validation when SKIP_ENV_VALIDATION is 1", async () => {
    vi.stubEnv("SKIP_ENV_VALIDATION", "1");
    vi.stubEnv("DATABASE_URL", undefined);

    await expect(importEnv()).resolves.toBeDefined();
  });
});
