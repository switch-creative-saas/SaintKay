import { NextRequest, NextResponse } from "next/server";
import { isAdmin, serviceClient } from "@/lib/supabase/server";
import { fields, Entity, fromDatabase, toDatabase } from "@/lib/data-mapping";
export const dynamic = "force-dynamic";
const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return fail("Request not allowed.", 403);
  if (!await isAdmin()) return fail("Please log in.", 401);
  try {
    const body = await request.json();
    const { table, operation, id, data } = body as { table: Entity; operation: string; id?: string; data?: Record<string, unknown> };
    if (!Object.hasOwn(fields, table) || !["add", "update", "delete"].includes(operation)) return fail("Invalid operation.");
    if (table === "applications" && operation !== "update") return fail("Invalid application operation.");
    const singleton = table === "founder" || table === "site_settings";
    if (singleton && operation !== "update") return fail("Invalid operation for this record.");
    if (operation !== "add" && !singleton && (!id || !/^[0-9a-f-]{36}$/i.test(id))) return fail("Invalid record ID.");
    if (operation !== "delete" && (!data || typeof data !== "object" || Array.isArray(data))) return fail("Invalid record.");
    const db = serviceClient();
    if (operation === "delete") {
      const references: Partial<Record<Entity, [string, string][]>> = {
        sports: [["people", "sport_id"]], nationalities: [["people", "nationality_id"]],
        leagues: [["clubs", "league_id"]], clubs: [["people", "current_club_id"], ["person_club_history", "club_id"]],
      };
      for (const [target, column] of references[table] || []) {
        const { count, error } = await db.from(target).select("id", { count: "exact", head: true }).eq(column, id!);
        if (error) throw error;
        if (count) return fail("This record is still referenced. Remove its assignments first.");
      }
      const { error } = await db.from(table).delete().eq("id", id!);
      if (error) throw error;
      return NextResponse.json({ ok: true, value: true });
    }
    const row = toDatabase(table, table === "applications" ? { status: data!.status } : data!);
    if (table === "people") {
      const { data: personId, error } = await db.rpc("save_agency_person", {
        p_id: id || null, p_person: row,
        p_history: data!.clubHistory ?? null,
        p_accomplishments: data!.accomplishments ?? null,
      });
      if (error) throw error;
      const saved = await db.from("people").select("*, club_history:person_club_history(*), accomplishments(*)").eq("id", personId).single();
      if (saved.error) throw saved.error;
      return NextResponse.json({ ok: true, value: fromDatabase("people", saved.data) });
    }
    let query;
    if (singleton) {
      const existing = await db.from(table).select("id").eq("singleton", true).maybeSingle();
      if (existing.error) throw existing.error;
      query = existing.data ? db.from(table).update(row).eq("id", existing.data.id).select("*").single()
        : db.from(table).insert({ ...row, singleton: true }).select("*").single();
    } else {
      query = operation === "add" ? db.from(table).insert(row).select("*").single()
        : db.from(table).update(row).eq("id", id!).select("*").single();
    }
    const saved = await query;
    if (saved.error) throw saved.error;
    return NextResponse.json({ ok: true, value: fromDatabase(table, saved.data) });
  } catch (reason) {
    const message = reason && typeof reason === "object" && "message" in reason ? String(reason.message) : "Unable to save changes.";
    return fail(message);
  }
}
