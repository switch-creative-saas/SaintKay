import { createBrowserClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { publicConfig } from "./config";

let browser: SupabaseClient;
export function getSupabase() {
  const { url, key } = publicConfig();
  if (typeof window === "undefined") return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
  return browser ||= createBrowserClient(url, key, { cookies: {
    getAll: () => parseCookieHeader(document.cookie).map(({ name, value }) => ({ name, value: value || "" })),
    setAll: (values) => values.forEach(({ name, value, options }) => {
      const remember = !document.cookie.split(";").some(cookie => cookie.trim() === "sk-remember=0");
      document.cookie = serializeCookieHeader(name, value, { ...options,
        ...(options.maxAge === 0 ? {} : { maxAge: remember ? 30 * 86400 : undefined }) });
    }),
  } });
}
