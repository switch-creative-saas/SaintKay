"use client";

import { FormEvent, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";

export function AdminLogin({ adminPath, email }: { adminPath: string; email: string }) {
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const logIn = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      document.cookie = "sk-remember=" + (rememberMe ? "1" : "0") + "; Path=/; SameSite=Lax" + (rememberMe ? "; Max-Age=2592000" : "");
      const { error } = await getSupabase().auth.signInWithPassword({ email, password });
      if (error) { setError("Unable to log in. Check your password and try again."); return; }
      window.location.assign(adminPath);
    } catch {
      setError("Unable to log in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return <main className="grid min-h-screen place-items-center bg-mist p-4 sm:p-6"><form className="w-full max-w-md border border-line bg-white p-6 shadow-[0_12px_34px_rgba(18,22,45,0.1)] sm:p-9" onSubmit={logIn}><p className="eyebrow">Saint Kay</p><h1 className="mt-3 font-display text-5xl font-semibold uppercase leading-none text-agency">Welcome back</h1><p className="mt-4 text-sm leading-6 text-muted">Enter your password to open the admin area.</p><label className="mt-7 grid gap-2 text-sm font-bold">Password<input autoFocus required type="password" className="field" value={password} onChange={(event) => setPassword(event.target.value)} /></label><label className="mt-4 flex items-center gap-3 text-sm font-medium"><input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />Remember me on this device</label><div aria-live="polite" className="mt-4 min-h-5 text-sm font-medium text-red-700">{error}</div><button className="button-primary mt-3 w-full justify-center" disabled={loading}>{loading ? "Logging in…" : "Log in"}</button></form></main>;
}
