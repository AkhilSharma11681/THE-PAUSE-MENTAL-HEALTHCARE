import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// NOTE: This proxy check is an optimistic check only and is NOT a security boundary.
// Real authorization and session validation occurs server-side via requireRole().
export function proxy(request: NextRequest) {
  const sessionCookie =
    request.cookies.get("__Secure-authjs.session-token") ||
    request.cookies.get("authjs.session-token");

  if (!sessionCookie || !sessionCookie.value) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/workspace/:path*", "/admin/:path*"],
};
