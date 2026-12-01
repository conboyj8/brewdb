import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Sends signed-out visitors to sign-in before any app page renders. It only
// checks that a session cookie exists, without a database call, so it's a
// convenience: requireUser() on the server is what actually protects data.
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const signIn = new URL("/sign-in", request.url);
  signIn.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(signIn);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/brews/:path*",
    "/beans/:path*",
    "/insights/:path*",
    "/settings/:path*",
  ],
};
