import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "focus_auth";

// Paths reachable without the strategist password.
// /audit/[id]  → the prospect-facing audit (public share link)
// /login + /api/auth → the gate itself
function isPublic(pathname: string): boolean {
  if (pathname === "/login" || pathname.startsWith("/login/")) return true;
  if (pathname.startsWith("/api/auth")) return true;
  // /audit/<id>  but NOT /audit/<id>/draft
  if (pathname.startsWith("/audit/")) {
    const rest = pathname.replace(/^\/audit\//, "");
    if (!rest.includes("/draft")) return true;
  }
  return false;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/static")
  ) {
    return NextResponse.next();
  }

  if (isPublic(pathname)) return NextResponse.next();

  const authed = req.cookies.get(COOKIE_NAME)?.value === "ok";
  if (!authed) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
