import "server-only";

// Action arguments are deserialised from the request, so the declared type
// isn't a guarantee. An object here would reach Prisma as a filter, e.g.
// { not: "" } matching every row the user has.
export function isId(id: unknown): id is string {
  return typeof id === "string";
}
