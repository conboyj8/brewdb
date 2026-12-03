import type { z } from "zod";

export type ActionFailure = {
  ok: false;
  error: string;
  fieldErrors?: Record<string, string[]>;
};

export type ActionResult<T = void> = { ok: true; data: T } | ActionFailure;

/**
 * The failed result for input that didn't match its schema. Field errors are
 * keyed by dotted path ("params.bloomS"), the same names React Hook Form uses,
 * so a form can put each message on its field.
 */
export function invalidInput(error: z.ZodError): ActionFailure {
  const fieldErrors: Record<string, string[]> = {};
  let formError: string | undefined;

  for (const issue of error.issues) {
    if (issue.path.length === 0) {
      formError ??= issue.message;
    } else {
      (fieldErrors[issue.path.join(".")] ??= []).push(issue.message);
    }
  }

  return {
    ok: false,
    error: formError ?? "Check the highlighted fields",
    fieldErrors,
  };
}
