import { NextRequest, NextResponse } from "next/server";
import { createAdminSession } from "@/lib/admin-session";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") && request.headers.get("origin") !== request.nextUrl.origin) return new NextResponse("Request not allowed.", { status: 403 });
  const configuredPassword = process.env.ADMIN_PASSWORD;
  const body = await request.json().catch(() => null);
  if (!configuredPassword) return new NextResponse("Admin login is not configured.", { status: 500 });
  if (!body || typeof body.password !== "string" || body.password !== configuredPassword) {
    return new NextResponse("Incorrect password — try again.", { status: 401 });
  }

  const rememberMe = body.rememberMe !== false;
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set({
    name: "admin_session",
    value: await createAdminSession(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(rememberMe ? { maxAge: 30 * 24 * 60 * 60 } : {}),
  });
  return response;
}
