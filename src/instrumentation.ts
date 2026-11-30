export async function register() {
  // Import for the side effect: env.ts throws on startup if the environment is invalid.
  await import("./env");
}
