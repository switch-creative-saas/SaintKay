import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { serviceClient } from "@/lib/supabase/server";
import { getAdminPath } from "@/lib/admin-path";
import { notifyNewApplication } from "@/lib/notify-application";

export const dynamic = "force-dynamic";

const MIN_FILL_MS = 3000;          // Faster than this is treated as a bot.
const PER_IP_PER_HOUR = 3;
const PER_EMAIL_PER_DAY = 2;
const SITE_WIDE_PER_HOUR = 30;
const MAX_LINKS_IN_MESSAGE = 3;

const reply = (body: { ok: boolean; error?: string }, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status = 400) => reply({ ok: false, error }, status);
// Bots get a normal success response so they don't learn what was detected.
const silentlyDrop = () => reply({ ok: true });

function text(value: unknown, max: number, required = false): string | null | undefined {
  if (value === undefined || value === null) return required ? undefined : null;
  if (typeof value !== "string") return undefined;
  const trimmed = value.replace(/\s+/g, (s) => (s.includes("\n") ? "\n" : " ")).trim();
  if (!trimmed) return required ? undefined : null;
  return trimmed.length <= max ? trimmed : undefined;
}

function clientIp(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || request.ip || "unknown";
}

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return fail("Request not allowed.", 403);
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return fail("Invalid application.");

  // Spam traps: hidden field filled in, or the form submitted too quickly.
  if (typeof body.website === "string" && body.website.trim()) return silentlyDrop();
  const elapsed = Number(body.elapsedMs);
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) return silentlyDrop();

  const fullName = text(body.fullName, 120, true);
  const email = text(body.email, 254, true)?.toLowerCase();
  const phone = text(body.phone, 40, true);
  const dateOfBirth = text(body.dateOfBirth, 10, true);
  const gender = body.gender === "male" || body.gender === "female" ? body.gender : undefined;
  const position = text(body.position, 80, true);
  const nationality = text(body.nationality, 80, true);
  const currentClub = text(body.currentClub, 120);
  const highlightVideoUrl = text(body.highlightVideoUrl, 500);
  const message = text(body.message, 4000);

  if (!fullName || fullName.length < 2) return fail("Please enter your full name.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("Please enter a valid email address.");
  if (!phone || !/^[+()\d\s.-]{6,40}$/.test(phone)) return fail("Please enter a valid phone number.");
  const born = dateOfBirth && /^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) ? new Date(dateOfBirth + "T00:00:00Z") : null;
  const age = born && !isNaN(born.getTime()) ? (Date.now() - born.getTime()) / (365.25 * 864e5) : NaN;
  if (!(age >= 5 && age <= 90)) return fail("Please enter a valid date of birth.");
  if (!gender) return fail("Please select a gender.");
  if (!position) return fail("Please enter your primary position.");
  if (!nationality) return fail("Please enter your nationality.");
  if (currentClub === undefined) return fail("Current club is too long.");
  if (highlightVideoUrl === undefined || (highlightVideoUrl && !/^https?:\/\/[^\s]+$/i.test(highlightVideoUrl))) return fail("Highlight video link must start with http:// or https://.");
  if (message === undefined) return fail("Your message is too long (4,000 characters maximum).");
  if (message && (message.match(/https?:\/\/|www\./gi) || []).length > MAX_LINKS_IN_MESSAGE) return fail("Please include fewer links in your message.");

  try {
    const db = serviceClient();
    const salt = process.env.APPLICATION_IP_SALT || process.env.SUPABASE_SECRET_KEY || "";
    const ipHash = createHash("sha256").update(salt + ":" + clientIp(request)).digest("hex");
    const hourAgo = new Date(Date.now() - 3600e3).toISOString();
    const dayAgo = new Date(Date.now() - 86400e3).toISOString();
    const recent = (since: string) => db.from("applications").select("id", { count: "exact", head: true }).gte("submitted_at", since);
    const counts = await Promise.all([recent(hourAgo).eq("ip_hash", ipHash), recent(dayAgo).eq("email", email), recent(hourAgo)]);
    const failed = counts.find((result) => result.error);
    if (failed) throw failed.error;
    const [byIp, byEmail, siteWide] = counts.map((result) => result.count || 0);
    if (byIp >= PER_IP_PER_HOUR || byEmail >= PER_EMAIL_PER_DAY) return fail("You've already sent an application recently. We'll be in touch soon.", 429);
    if (siteWide >= SITE_WIDE_PER_HOUR) return fail("We're receiving a lot of applications right now. Please try again in an hour.", 429);

    const submittedAt = new Date().toISOString();
    const { error } = await db.from("applications").insert({
      full_name: fullName, email, phone, date_of_birth: dateOfBirth, gender, position, nationality,
      current_club: currentClub, highlight_video_url: highlightVideoUrl, message, status: "new", submitted_at: submittedAt, ip_hash: ipHash,
    });
    if (error) throw error;

    await notifyNewApplication({ fullName, email, phone, dateOfBirth: dateOfBirth!, gender, position, nationality, currentClub, highlightVideoUrl, message, submittedAt },
      (process.env.SITE_URL || request.nextUrl.origin).replace(/\/+$/, "") + getAdminPath());
    return reply({ ok: true });
  } catch (error) {
    console.error("Application submit failed:", error instanceof Error ? error.message : error);
    return fail("Unable to submit right now. Please try again shortly.", 500);
  }
}
