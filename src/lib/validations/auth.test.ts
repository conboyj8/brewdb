import { describe, expect, it } from "vitest";

import { signInSchema, signUpSchema } from "./auth";

function firstError(result: { error?: { issues: { message: string }[] } }) {
  return result.error?.issues[0]?.message;
}

describe("signUpSchema", () => {
  const valid = {
    name: "Jason",
    email: "jason@example.com",
    password: "correct-horse",
  };

  it("accepts a valid sign-up and trims the name and email", () => {
    const result = signUpSchema.safeParse({
      ...valid,
      name: "  Jason ",
      email: " jason@example.com ",
    });

    expect(result.data).toEqual(valid);
  });

  it.each([
    ["name", "   ", "Enter your name"],
    ["email", "", "Enter your email address"],
    ["email", "jason@", "Enter an email address like name@example.com"],
    ["password", "123456789", "Use at least 10 characters"],
    ["password", "x".repeat(129), "Use 128 characters or fewer"],
  ])("rejects %s %j with %s", (field, value, message) => {
    const result = signUpSchema.safeParse({ ...valid, [field]: value });

    expect(firstError(result)).toBe(message);
  });

  it("doesn't trim passwords", () => {
    const result = signUpSchema.safeParse({
      ...valid,
      password: " correct-horse ",
    });

    expect(result.data?.password).toBe(" correct-horse ");
  });
});

describe("signInSchema", () => {
  it("only asks for a password to be present", () => {
    const result = signInSchema.safeParse({
      email: "jason@example.com",
      password: "short",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an empty password", () => {
    const result = signInSchema.safeParse({
      email: "jason@example.com",
      password: "",
    });

    expect(firstError(result)).toBe("Enter your password");
  });
});
