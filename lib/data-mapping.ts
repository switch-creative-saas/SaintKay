export const fields = {
  sports: ["name", "slug", "hasClub", "positionLabel"],
  nationalities: ["name", "flagImageUrl"],
  leagues: ["name", "logoImageUrl"],
  clubs: ["name", "logoImageUrl", "country", "leagueId"],
  people: ["sportId", "role", "fullName", "gender", "nationalityId", "dateOfBirth", "position", "photoUrl", "bannerUrl", "bio", "currentClubId", "status", "marketValue", "record", "stats", "galleryPhotos", "contractOption"],
  applications: ["fullName", "email", "phone", "dateOfBirth", "gender", "position", "nationality", "currentClub", "highlightVideoUrl", "message", "status", "submittedAt"],
  founder: ["name", "title", "photoUrl", "bio", "credentials"],
  site_settings: ["address", "email", "phone"],
} as const;
export type Entity = keyof typeof fields;
const snake = (key: string) => key.replace(/[A-Z]/g, letter => "_" + letter.toLowerCase());
const camel = (key: string) => key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
export function toDatabase(table: Entity, value: object): Record<string, unknown> {
  const source = value as Record<string, unknown>;
  const row: Record<string, unknown> = {};
  for (const key of fields[table]) {
    if (!(key in source)) continue;
    let item = source[key];
    if (typeof item === "string" && /^data:/i.test(item)) throw new Error("Upload images to Storage before saving.");
    if (key === "galleryPhotos" && Array.isArray(item) && item.some(url => typeof url !== "string" || /^data:/i.test(url))) throw new Error("Upload gallery images to Storage before saving.");
    if ((key.endsWith("Id") || key === "dateOfBirth" || key === "marketValue") && (item === "" || item === undefined)) item = null;
    row[snake(key)] = item === undefined ? null : item;
  }
  return row;
}
export function fromDatabase(table: string, row: Record<string, unknown>): unknown {
  const value: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(row)) value[camel(key)] = item ?? undefined;
  if (table === "people") {
    value.dateOfBirth ||= ""; value.nationalityId ||= ""; value.position ||= "";
    value.stats ||= []; value.galleryPhotos ||= [];
    value.clubHistory = ((row.club_history || []) as Record<string, unknown>[])
      .sort((a,b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
      .map(item => ({ clubId: item.club_id, startDate: item.start_date || "", endDate: item.end_date || undefined }));
    value.accomplishments = ((row.accomplishments || []) as Record<string, unknown>[])
      .sort((a,b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
      .map(item => ({ title: item.title, description: item.description || undefined, year: item.year ?? 0 }));
  }
  if (table === "clubs") value.country ||= "";
  if (table === "founder") { for (const key of ["name","title","photoUrl","bio"]) value[key] ||= ""; value.credentials ||= []; }
  if (table === "site_settings") { for (const key of ["address","email","phone"]) value[key] ||= ""; }
  if (table === "applications") { for (const key of ["phone","dateOfBirth","gender","position","nationality"]) value[key] ||= ""; }
  return value;
}
