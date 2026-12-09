import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { publicConfig } from "./config";

export const adminEmail = () => (process.env.ADMIN_EMAIL || "fredrick.akojuru@miva.edu.ng").toLowerCase();
export function sessionClient() {
  const jar = cookies();
  const { url, key } = publicConfig();
  return createServerClient(url, key, { cookies: {
    getAll: () => jar.getAll(),
    setAll: (values) => { try { values.forEach(({ name, value, options }) => jar.set(name, value, options)); }
      catch { /* Server component refreshes are handled by middleware. */ } },
  } });
}
export async function isAdmin() {
  const { data, error } = await sessionClient().auth.getUser();
  return !error && data.user?.email?.toLowerCase() === adminEmail() && !data.user.is_anonymous;
}
// Never import this module into a Client Component.
export function serviceClient() {
  const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("Supabase server configuration is missing.");
  return createClient(publicConfig().url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
