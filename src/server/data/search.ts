import "server-only";

/**
 * A case-insensitive "contains" filter for Prisma. Prisma puts the text into
 * an ILIKE pattern as is, so escape LIKE's special characters to stop % and _
 * in the user's search acting as wildcards.
 */
export function containsText(text: string) {
  return {
    contains: text.replace(/[\\%_]/g, "\\$&"),
    mode: "insensitive",
  } as const;
}
