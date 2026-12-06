import { NextRequest, NextResponse } from "next/server";

const UPSTREAM_LOGIN_URL =
  "https://attendence-system-1910.vercel.app/api/auth/login";
const COOKIE_MAX_AGE_SECONDS = 28800; // 8 hours

export const dynamic = "force-dynamic";

function extractTokenFromSetCookie(headers: Headers): string | null {
  const setCookieValues =
    typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : headers.get("set-cookie")
        ? [headers.get("set-cookie") as string]
        : [];

  for (const headerValue of setCookieValues) {
    const match = /(?:^|,\s*|\s)token=([^;]+)/.exec(headerValue);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const upstreamResponse = await fetch(UPSTREAM_LOGIN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    const upstreamPayload = await upstreamResponse.json().catch(() => null);

    if (!upstreamResponse.ok) {
      const message =
        (typeof upstreamPayload?.message === "string" &&
          upstreamPayload.message) ||
        (typeof upstreamPayload?.error === "string" && upstreamPayload.error) ||
        "Invalid college portal credentials.";

      return NextResponse.json(
        { error: message },
        { status: upstreamResponse.status }
      );
    }

    const token = extractTokenFromSetCookie(upstreamResponse.headers);
    if (!token) {
      return NextResponse.json(
        { error: "Authentication succeeded but session token was missing." },
        { status: 502 }
      );
    }

    const response = NextResponse.json({
      success: true,
      user: upstreamPayload?.user ?? upstreamPayload?.student ?? upstreamPayload ?? null,
    });

    response.cookies.set({
      name: "college_token",
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: COOKIE_MAX_AGE_SECONDS,
      path: "/",
    });

    // Clear demo cookie if transitioning to a live session
    response.cookies.set({
      name: "college_demo",
      value: "",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the college portal. Please try again." },
      { status: 502 }
    );
  }
}
