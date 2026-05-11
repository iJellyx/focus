import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "focus_auth";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function getExpectedPassword() {
  return process.env.FOCUS_PASSWORD || "social-enviro-2026";
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const password = String(body.password || "");

  if (password !== getExpectedPassword()) {
    return NextResponse.json(
      { ok: false, error: "Incorrect password" },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, "ok", {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: COOKIE_MAX_AGE,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, "", { path: "/", maxAge: 0 });
  return res;
}
