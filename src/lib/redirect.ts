export const DEFAULT_SIGNED_IN_PATH = "/dashboard";

// Any origin works: it only anchors relative paths so the URL parser can tell
// whether a value would leave the site.
const BASE = "http://localhost";

/**
 * The `next` query value as a same-site path, or the dashboard. Guards against
 * open redirects: "//evil.com", "/\evil.com" and "/\t/evil.com" all look like
 * paths but browsers treat them as links to another host.
 */
export function safeNextPath(value: string | string[] | null | undefined) {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return DEFAULT_SIGNED_IN_PATH;
  }

  const url = new URL(value, BASE);
  if (url.origin !== BASE) return DEFAULT_SIGNED_IN_PATH;

  return `${url.pathname}${url.search}${url.hash}`;
}
