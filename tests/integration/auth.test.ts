import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { signOut } from "@/server/actions/auth";
import { getSession, requireUser } from "@/server/session";

// next/headers only works inside a request; tests set the incoming headers here.
const request = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock("next/headers", () => ({ headers: async () => request.headers }));

const password = "correct-horse-battery";

async function signUp(email = "jason@example.com") {
  const { headers, response } = await auth.api.signUpEmail({
    body: { name: "Jason", email, password },
    returnHeaders: true,
  });
  // Turn the Set-Cookie headers into the Cookie header a browser would send back.
  const cookie = headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  return { user: response.user, cookie };
}

beforeEach(() => {
  request.headers = new Headers();
});

describe("email and password sign-up", () => {
  it("creates a user and a session that can be read back from the cookie", async () => {
    const { user, cookie } = await signUp();

    const session = await auth.api.getSession({
      headers: new Headers({ cookie }),
    });

    expect(session?.user).toMatchObject({
      id: user.id,
      email: "jason@example.com",
    });
  });

  it("stores a password hash, not the password", async () => {
    const { user } = await signUp();

    const account = await db.account.findFirstOrThrow({
      where: { userId: user.id },
    });

    expect(account.providerId).toBe("credential");
    expect(account.password).toBeTruthy();
    expect(account.password).not.toContain(password);
  });

  it("stores email addresses in lower case", async () => {
    const { user } = await signUp("Jason@Example.COM");

    expect(user.email).toBe("jason@example.com");
  });

  it("rejects a second account with the same email in any case", async () => {
    await signUp("jason@example.com");

    await expect(signUp("JASON@example.com")).rejects.toMatchObject({
      body: { code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" },
    });
    expect(await db.user.count()).toBe(1);
  });

  it("rejects a password shorter than 10 characters", async () => {
    await expect(
      auth.api.signUpEmail({
        body: {
          name: "Jason",
          email: "jason@example.com",
          password: "123456789",
        },
      }),
    ).rejects.toMatchObject({ body: { code: "PASSWORD_TOO_SHORT" } });
    expect(await db.user.count()).toBe(0);
  });
});

describe("session helpers", () => {
  it("getSession returns null without a session cookie", async () => {
    await expect(getSession()).resolves.toBeNull();
  });

  it("requireUser redirects to /sign-in without a session", async () => {
    await expect(requireUser()).rejects.toMatchObject({
      digest: expect.stringContaining(";/sign-in;"),
    });
  });

  it("requireUser redirects when the cookie's session no longer exists", async () => {
    const { cookie } = await signUp();
    await db.session.deleteMany();
    request.headers = new Headers({ cookie });

    await expect(requireUser()).rejects.toMatchObject({
      digest: expect.stringContaining(";/sign-in;"),
    });
  });

  it("requireUser returns the signed-in user", async () => {
    const { user, cookie } = await signUp();
    request.headers = new Headers({ cookie });

    await expect(requireUser()).resolves.toMatchObject({
      id: user.id,
      email: "jason@example.com",
    });
  });
});

describe("sign-out", () => {
  it("deletes the session and redirects to sign-in", async () => {
    const { user, cookie } = await signUp();
    request.headers = new Headers({ cookie });

    await expect(signOut()).rejects.toMatchObject({
      digest: expect.stringContaining(";/sign-in;"),
    });
    expect(await db.session.count({ where: { userId: user.id } })).toBe(0);
    await expect(
      auth.api.getSession({ headers: new Headers({ cookie }) }),
    ).resolves.toBeNull();
  });
});
