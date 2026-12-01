/**
 * The nav href for the current page: an exact match, or else the longest href
 * that is a parent path. /brews/new picks "/brews/new" over "/brews", and
 * /brews/abc falls back to "/brews".
 */
export function activeNavHref(pathname: string, hrefs: readonly string[]) {
  let best: string | undefined;
  for (const href of hrefs) {
    const matches = pathname === href || pathname.startsWith(`${href}/`);
    if (matches && (!best || href.length > best.length)) best = href;
  }
  return best;
}
