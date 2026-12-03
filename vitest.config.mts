import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { parse } from "dotenv";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      // The real module throws outside a React Server environment. Next resolves
      // it to this empty file on the server; tests do the same.
      "server-only": fileURLToPath(
        new URL("./node_modules/server-only/empty.js", import.meta.url),
      ),
    },
  },
  test: {
    // Lets each project run on its own before it has any tests.
    passWithNoTests: true,
    coverage: {
      include: ["src/lib/**/*.ts"],
    },
    projects: [
      {
        test: {
          name: "unit",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: [...configDefaults.exclude, "src/components/**"],
          environment: "node",
        },
      },
      {
        test: {
          name: "component",
          include: ["src/components/**/*.test.tsx"],
          environment: "jsdom",
          setupFiles: ["tests/component/setup.ts"],
        },
      },
      {
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.ts"],
          environment: "node",
          // Test files share one database, so run them one at a time.
          fileParallelism: false,
          // Taken from the file rather than process.env so a DATABASE_URL
          // exported in the shell can never point these tests at the dev database.
          env: parse(readFileSync(".env.test")),
          globalSetup: ["tests/integration/global-setup.ts"],
          setupFiles: ["tests/integration/setup.ts"],
        },
      },
    ],
  },
});
