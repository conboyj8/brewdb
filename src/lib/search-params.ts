/**
 * The first value of a search param. Next passes a repeated param
 * (?q=a&q=b) as an array, and a page should still get a single string.
 */
export function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
