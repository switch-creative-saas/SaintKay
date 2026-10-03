import { NextRequest, NextResponse } from "next/server";
import { getAdminPath } from "@/lib/admin-path";
import { verifyAdminSession } from "@/lib/admin-session";

export async function middleware(request: NextRequest) {
  const adminPath = getAdminPath();
  const { pathname } = request.nextUrl;
  const protectedApi = pathname === "/api/admin" || pathname.startsWith("/api/admin/");
  if (!protectedApi && pathname !== adminPath && !pathname.startsWith(adminPath + "/")) return NextResponse.next();

  const isLoginPage = pathname === adminPath + "/login";
  const authenticated = await verifyAdminSession(request.cookies.get("admin_session")?.value);
  if (isLoginPage && authenticated) return NextResponse.redirect(new URL(adminPath, request.url));
  if (isLoginPage) return NextResponse.next();
  if (authenticated) return NextResponse.next();
  if (protectedApi) return new NextResponse("Please log in.", { status: 401 });

  const loginUrl = new URL(adminPath + "/login", request.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = { matcher: "/:path*" };
