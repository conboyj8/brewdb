export const NETWORK_ERROR =
  "Couldn't reach BrewDB. Check your connection and try again.";

/** Messages for errors that aren't about a particular field. */
export function authErrorMessage(error: { status: number }, fallback: string) {
  if (error.status === 429) {
    return "Too many attempts. Wait a minute, then try again.";
  }
  return fallback;
}
