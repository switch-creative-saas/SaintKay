export type Sport = { id: string; name: string; slug: string; hasClub: boolean; positionLabel: string };
export type SiteSettings = { address: string; email: string; phone: string };
export type Founder = { name: string; title: string; photoUrl: string; bio: string; credentials: string[] };
export type Nationality = { id: string; name: string; flagImageUrl?: string };
export type League = { id: string; name: string; logoImageUrl?: string };
export type Club = { id: string; name: string; logoImageUrl?: string; country: string; leagueId?: string };
export type Person = { id: string; role: "player" | "coach"; sportId: string; fullName: string; gender: "male" | "female"; nationalityId: string; dateOfBirth: string; position: string; record?: string; marketValue?: number; stats: { label: string; value: string }[]; photoUrl?: string; bannerUrl?: string; galleryPhotos?: string[]; bio?: string; contractOption?: string; currentClubId?: string; status: "active" | "former"; clubHistory: { clubId: string; startDate: string; endDate?: string }[]; accomplishments: { title: string; description?: string; year: number }[] };
export type Application = { id: string; fullName: string; email: string; phone: string; dateOfBirth: string; gender: "male" | "female"; position: string; nationality: string; currentClub?: string; highlightVideoUrl?: string; message?: string; status: "new" | "reviewed" | "shortlisted" | "rejected"; submittedAt: string };

import { getSupabase } from "./supabase/client";
import { fromDatabase } from "./data-mapping";
export type WriteResult<T> = { ok: true; value: T } | { ok: false; error: string };
export type DataTable = "sports" | "nationalities" | "leagues" | "clubs" | "people" | "person_club_history" | "accomplishments" | "applications" | "founder" | "site_settings";
export const publicTables: DataTable[] = ["sports", "nationalities", "leagues", "clubs", "people", "person_club_history", "accomplishments", "founder", "site_settings"];
export const personSelect = "*, club_history:person_club_history(*), accomplishments(*)";

export function subscribeToData(onChange: () => void, tables: DataTable[] = publicTables) {
  const client = getSupabase();
  const channel = client.channel("agency-" + crypto.randomUUID());
  for (const table of tables) channel.on("postgres_changes", { event: "*", schema: "public", table }, onChange);
  channel.subscribe((status) => { if (status === "SUBSCRIBED") onChange(); });
  const visibility = () => { if (document.visibilityState === "visible") onChange(); };
  window.addEventListener("online", onChange);
  document.addEventListener("visibilitychange", visibility);
  return () => {
    void client.removeChannel(channel);
    window.removeEventListener("online", onChange);
    document.removeEventListener("visibilitychange", visibility);
  };
}

async function list<T>(table: DataTable): Promise<T[]> {
  const { data, error } = await getSupabase().from(table).select("*").order("name");
  if (error) throw new Error(error.message);
  return (data || []).map(row => fromDatabase(table, row) as T);
}
async function write<T>(table: DataTable, operation: "add" | "update" | "delete", data?: unknown, id?: string): Promise<WriteResult<T>> {
  try {
    const response = await fetch("/api/admin/data", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ table, operation, data, id }, (_key, value) => value === undefined ? null : value) });
    if (!response.headers.get("content-type")?.includes("application/json")) return { ok: false, error: "Please log in again." };
    return await response.json();
  } catch { return { ok: false, error: "Unable to save. Check your connection and try again." }; }
}
export async function getFounder(): Promise<Founder> {
  const { data, error } = await getSupabase().from("founder").select("*").limit(1).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? fromDatabase("founder", data) as Founder : { name: "", title: "", photoUrl: "", bio: "", credentials: [] };
}
// Footer contact details; blank fields are hidden on the site.
export async function getSiteSettings(): Promise<SiteSettings> {
  const { data, error } = await getSupabase().from("site_settings").select("address, email, phone").limit(1).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? fromDatabase("site_settings", data) as SiteSettings : { address: "", email: "", phone: "" };
}
export function updateSiteSettings(data: SiteSettings) {
  // Blank fields are saved as empty (null) so they disappear from the footer.
  const clean = (value: string) => value.trim() || null;
  return write<SiteSettings>("site_settings", "update", { address: clean(data.address), email: clean(data.email), phone: clean(data.phone) });
}
export function updateFounder(data: Partial<Founder>) { return write<Founder>("founder", "update", data); }
export function getSports() { return list<Sport>("sports"); }
export function getNationalities() { return list<Nationality>("nationalities"); }
export function getLeagues() { return list<League>("leagues"); }
export function getClubs() { return list<Club>("clubs"); }
export async function getPeople(filters: Partial<Pick<Person, "role" | "gender" | "nationalityId" | "sportId">> & { clubId?: string } = {}): Promise<Person[]> {
  let query = getSupabase().from("people").select(personSelect).order("full_name");
  if (filters.role) query = query.eq("role", filters.role);
  if (filters.gender) query = query.eq("gender", filters.gender);
  if (filters.nationalityId) query = query.eq("nationality_id", filters.nationalityId);
  if (filters.sportId) query = query.eq("sport_id", filters.sportId);
  if (filters.clubId) query = query.eq("current_club_id", filters.clubId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data || []).map(row => fromDatabase("people", row) as Person);
}
export async function getPersonById(id: string): Promise<Person | undefined> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  const { data, error } = await getSupabase().from("people").select(personSelect).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? fromDatabase("people", data) as Person : undefined;
}
export async function getApplications(): Promise<Application[]> {
  const { data, error } = await getSupabase().from("applications").select("*").order("submitted_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []).map(row => fromDatabase("applications", row) as Application);
}
export function addSport(data: Omit<Sport, "id">) { return write<Sport>("sports", "add", data); }
export function updateSport(id: string, data: Partial<Omit<Sport, "id">>) { return write<Sport>("sports", "update", data, id); }
export function deleteSport(id: string) { return write<true>("sports", "delete", undefined, id); }
export function addNationality(data: Omit<Nationality, "id">) { return write<Nationality>("nationalities", "add", data); }
export function updateNationality(id: string, data: Partial<Omit<Nationality, "id">>) { return write<Nationality>("nationalities", "update", data, id); }
export function deleteNationality(id: string) { return write<true>("nationalities", "delete", undefined, id); }
export function addLeague(data: Omit<League, "id">) { return write<League>("leagues", "add", data); }
export function updateLeague(id: string, data: Partial<Omit<League, "id">>) { return write<League>("leagues", "update", data, id); }
export function deleteLeague(id: string) { return write<true>("leagues", "delete", undefined, id); }
export function addClub(data: Omit<Club, "id">) { return write<Club>("clubs", "add", data); }
export function updateClub(id: string, data: Partial<Omit<Club, "id">>) { return write<Club>("clubs", "update", data, id); }
export function deleteClub(id: string) { return write<true>("clubs", "delete", undefined, id); }
export function addPerson(data: Omit<Person, "id">) { return write<Person>("people", "add", data); }
export function updatePerson(id: string, data: Partial<Omit<Person, "id">>) { return write<Person>("people", "update", data, id); }
export function deletePerson(id: string) { return write<true>("people", "delete", undefined, id); }
export function updateApplicationStatus(id: string, status: Application["status"]) { return write<Application>("applications", "update", { status }, id); }
// Spam checks: `website` is a hidden trap field; `elapsedMs` is how long the form was open.
export type ApplicationSubmission = Omit<Application, "id" | "status" | "submittedAt"> & { website?: string; elapsedMs: number };
export async function submitApplication(data: ApplicationSubmission): Promise<WriteResult<true>> {
  try {
    // The server validates, rate-limits and saves; visitors cannot insert directly.
    const response = await fetch("/api/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const result = await response.json().catch(() => null) as { ok: boolean; error?: string } | null;
    if (result?.ok) return { ok: true, value: true };
    return { ok: false, error: result?.error || "Unable to submit. Please try again." };
  } catch { return { ok: false, error: "Unable to submit. Check your connection and try again." }; }
}
