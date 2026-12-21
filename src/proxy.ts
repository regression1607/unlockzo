import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic gate: visitors without a session cookie never render private pages.
 * Pages still verify the session against the database themselves.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();
  const next = request.nextUrl.pathname + request.nextUrl.search;
  return NextResponse.redirect(
    new URL(`/login?next=${encodeURIComponent(next)}`, request.url),
  );
}

export const config = {
  matcher: ["/dashboard/:path*", "/library/:path*", "/onboarding/:path*"],
};
