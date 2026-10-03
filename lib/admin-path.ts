export function getAdminPath() {
  const configured = process.env.ADMIN_ROUTE_SLUG || "/sk-admin-portal";
  const slug = configured.replace(/^\/+|\/+$/g, "");
  const reserved = ["dashboard", "players", "coaches", "about", "apply", "api", "_next"];
  if (!/^[a-zA-Z0-9_-]+$/.test(slug) || reserved.includes(slug)) throw new Error("ADMIN_ROUTE_SLUG must be a single unused URL segment, such as /sk-admin-portal.");
  return "/" + slug;
}

export function getAdminSlug() {
  return getAdminPath().slice(1);
}
