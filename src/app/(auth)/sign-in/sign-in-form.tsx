"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { signInSchema, type SignInInput } from "@/lib/validations/auth";

import { NETWORK_ERROR, authErrorMessage } from "../auth-error";

const FORM_ERROR_ID = "sign-in-error";

export function SignInForm({ next }: { next: string }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [credentialsRejected, setCredentialsRejected] = useState(false);
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: SignInInput) {
    setFormError(null);
    setCredentialsRejected(false);
    try {
      const { error } = await authClient.signIn.email(values);
      if (error) {
        if (error.status === 401) {
          // One message for both cases, so the form doesn't reveal which
          // email addresses have accounts.
          setFormError("Email or password is incorrect");
          setCredentialsRejected(true);
          setFocus("password", { shouldSelect: true });
        } else {
          setFormError(
            authErrorMessage(error, "You weren't signed in. Try again."),
          );
        }
        return;
      }
    } catch {
      setFormError(NETWORK_ERROR);
      return;
    }

    router.push(next);
    router.refresh();
  }

  function describedBy(fieldError: string | undefined) {
    if (fieldError) return fieldError;
    return credentialsRejected ? FORM_ERROR_ID : undefined;
  }

  return (
    <form
      onSubmit={(event) =>
        isSubmitting ? event.preventDefault() : handleSubmit(onSubmit)(event)
      }
      noValidate
    >
      <FieldGroup>
        <Field data-invalid={!!errors.email || credentialsRejected}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.email || credentialsRejected}
            aria-describedby={describedBy(errors.email && "email-error")}
            {...register("email")}
          />
          <FieldError id="email-error" errors={[errors.email]} />
        </Field>
        <Field data-invalid={!!errors.password || credentialsRejected}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password || credentialsRejected}
            aria-describedby={describedBy(errors.password && "password-error")}
            {...register("password")}
          />
          <FieldError id="password-error" errors={[errors.password]} />
        </Field>
        {formError && (
          <p
            id={FORM_ERROR_ID}
            role="alert"
            className="text-sm text-destructive"
          >
            {formError}
          </p>
        )}
        {/* aria-disabled rather than disabled: a disabled button drops keyboard focus. */}
        <Button type="submit" aria-disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </FieldGroup>
    </form>
  );
}
