import { execFileSync } from "node:child_process";

import type { TestProject } from "vitest/node";

// Runs once before the integration tests. Brings the test database up to the
// latest migration; setup.ts empties the tables before each test.
export default function setup(project: TestProject) {
  const url = project.config.env.DATABASE_URL;
  const database = url ? new URL(url).pathname.slice(1) : "";

  // The tests truncate every table, so never point them at a real database.
  if (!database.endsWith("_test")) {
    throw new Error(
      `Integration tests need a database whose name ends in _test, got "${database}". Check DATABASE_URL in .env.test.`,
    );
  }

  try {
    execFileSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
      env: { ...process.env, DATABASE_URL: url },
      stdio: "pipe",
    });
  } catch (error) {
    const output = (error as { stderr?: Buffer }).stderr?.toString() ?? "";
    throw new Error(
      `Could not migrate ${database}. Is Postgres running (pnpm db:up)?\n${output}`,
    );
  }
}
