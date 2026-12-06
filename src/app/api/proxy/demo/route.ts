import { NextResponse } from "next/server";
import { DEMO_STUDENT_PROFILE } from "@/lib/demo-data";

const DEMO_MAX_AGE_SECONDS = 28800; // 8 hours

export const dynamic = "force-dynamic";

export async function POST() {
  const response = NextResponse.json({
    success: true,
    profile: DEMO_STUDENT_PROFILE,
  });

  response.cookies.set({
    name: "college_demo",
    value: "1",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: DEMO_MAX_AGE_SECONDS,
    path: "/",
  });

  response.cookies.set({
    name: "college_token",
    value: "",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });

  return response;
}
