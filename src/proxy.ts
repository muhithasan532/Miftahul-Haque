import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/cookie-name";

/**
 * Optimistic gate for /admin. This only checks that a session cookie exists;
 * every page, layout, server action and upload route re-verifies the session
 * against the database on the server.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    if (!req.cookies.get(SESSION_COOKIE)) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
  }
  const res = NextResponse.next();
  if (pathname.startsWith("/admin")) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
  }
  return res;
}

export const config = { matcher: ["/admin/:path*"] };
