import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { proxy } from "./proxy";

function request(path: string, cookie?: string) {
  return new NextRequest(`http://localhost:3000${path}`, {
    headers: cookie ? { cookie } : {},
  });
}

describe("proxy", () => {
  it("sends a visitor without a session cookie to sign-in, keeping the page as next", () => {
    const response = proxy(request("/brews?method=V60&page=2"));

    expect(response.status).toBe(307);
    const location = new URL(response.headers.get("location") ?? "");
    expect(location.pathname).toBe("/sign-in");
    expect(location.searchParams.get("next")).toBe("/brews?method=V60&page=2");
  });

  it.each([
    ["in development", "better-auth.session_token=token.signature"],
    ["in production", "__Secure-better-auth.session_token=token.signature"],
  ])("lets a request with a session cookie through %s", (_, cookie) => {
    const response = proxy(request("/dashboard", cookie));

    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("ignores unrelated cookies", () => {
    const response = proxy(request("/dashboard", "theme=dark"));

    expect(response.status).toBe(307);
  });
});
