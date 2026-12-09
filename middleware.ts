import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getAdminPath } from "@/lib/admin-path";
import { publicConfig } from "@/lib/supabase/config";

export async function middleware(request: NextRequest) {
  const adminPath = getAdminPath();
  const { pathname } = request.nextUrl;
  const protectedApi = pathname === "/api/admin" || pathname.startsWith("/api/admin/");
  if (!protectedApi && pathname !== adminPath && !pathname.startsWith(adminPath + "/")) return NextResponse.next();
  let response = NextResponse.next({ request });
  response.headers.set("Cache-Control", "private, no-store");
  const { url, key } = publicConfig();
  const client = createServerClient(url, key, { cookies: {
    getAll: () => request.cookies.getAll(),
    setAll: (values) => {
      values.forEach(({ name, value }) => request.cookies.set(name, value));
      response = NextResponse.next({ request });
      response.headers.set("Cache-Control", "private, no-store");
      values.forEach(({ name, value, options }) => response.cookies.set(name, value, {
        ...options, ...(options.maxAge === 0 ? {} : { maxAge: request.cookies.get("sk-remember")?.value === "0" ? undefined : 30 * 86400 }),
      }));
    },
  } });
  const { data, error } = await client.auth.getUser();
  const expectedEmail = (process.env.ADMIN_EMAIL || "fredrick.akojuru@miva.edu.ng").toLowerCase();
  const authenticated = !error && data.user?.email?.toLowerCase() === expectedEmail && !data.user.is_anonymous;
  const isLogin = pathname === adminPath + "/login";
  if ((isLogin && !authenticated) || (!isLogin && authenticated)) return response;
  const result = isLogin
    ? NextResponse.redirect(new URL(adminPath, request.url))
    : protectedApi ? NextResponse.json({ ok: false, error: "Please log in." }, { status: 401 })
    : NextResponse.redirect(new URL(adminPath + "/login", request.url));
  response.cookies.getAll().forEach(cookie => result.cookies.set(cookie));
  result.headers.set("Cache-Control", "private, no-store");
  return result;
}
export const config = { matcher: "/:path*" };
