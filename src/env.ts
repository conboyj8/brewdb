import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.url({
    protocol: /^postgres(ql)?$/,
    error: "Must be a postgresql:// connection string",
  }),
  BETTER_AUTH_SECRET: z
    .string()
    .min(32, "Must be at least 32 characters (openssl rand -base64 32)"),
  BETTER_AUTH_URL: z.url({
    protocol: /^https?$/,
    error: "Must be the app's base URL, e.g. http://localhost:3000",
  }),
});

export type Env = z.infer<typeof envSchema>;

function parseEnv(): Env {
  // Lets CI build without real secrets. Nothing reads the values during a build.
  if (process.env.SKIP_ENV_VALIDATION === "1") {
    return process.env as unknown as Env;
  }

  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}\nCopy .env.example to .env and fill in the values.`,
    );
  }
  return result.data;
}

export const env = parseEnv();
