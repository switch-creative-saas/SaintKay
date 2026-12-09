# Saint Kay Sport Management

## Development

Install dependencies with npm install, configure .env.local from .env.example,
and run npm run dev. Never commit .env.local or a secret/service-role key.

## Supabase

Public reads use NEXT_PUBLIC_SUPABASE_URL and
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (legacy NEXT_PUBLIC_SUPABASE_ANON_KEY is also supported).
Admin mutations go through /api/admin/data, which validates the Supabase user
before creating a server-only client with SUPABASE_SECRET_KEY
(legacy SUPABASE_SERVICE_ROLE_KEY is also supported). No secret key enters browser code.
Public applications go through the /api/apply server route (see Application Form).

The data API retains the existing function names and arguments, but now returns
Promises. Writes resolve to the existing { ok, value } / { ok, error } shape.
Person saves and nested history/accomplishment changes use one database transaction.

Roster and dashboard components subscribe to Postgres changes. Applications are
only read/subscribed to by the authenticated dashboard. Refresh/reconnect reloads data.
The old browser data is not automatically imported or deleted; production records
must be added through the dashboard or migrated explicitly. Only the three initial
sports and supplied founder biography were seeded. Fictional roster samples were
not copied into the live database.

Uploads are compressed in the browser, then uploaded with the user's Supabase
session. Database image fields store public URLs, not base64 data.
- profile-images: people photos, banners and gallery images.
- brand-assets: flags, club/league logos and founder photos.

Public URLs follow:
https://ciwebbclaqxbwgrelvrt.supabase.co/storage/v1/object/public/BUCKET/PATH

## Admin Portal

Bookmark https://your-domain.com/sk-admin-portal (local preview uses the displayed
server port). ADMIN_ROUTE_SLUG changes this hidden path after a redeploy.
The portal is not linked from the public navigation. Robots and noindex rules remain;
these are not security controls. Both middleware and the mutation API validate the
Supabase user with getUser(), not an unverified cookie/session payload.

The designated admin is fredrick.akojuru@miva.edu.ng. ADMIN_EMAIL must match the
database admin policy if changed. Disable public signup and anonymous sign-in in
Supabase Auth. Do not add unrelated Auth accounts without reviewing the policies.
Provision this account with the user-supplied password through Auth Admin, not signup.
No default admin password is supplied. The temporary provisioning password must
be removed from .env.local after account creation has been verified.

The login uses Supabase email/password Auth; logout revokes the session.
Remember me selects a 30-day cookie or a browser-session cookie. SSR Auth cookies
are readable by the browser SDK (not httpOnly); protect against XSS and use HTTPS.
The old custom password login (admin-login/admin-logout routes and
lib/admin-session.ts) has been removed; ADMIN_PASSWORD and ADMIN_SESSION_SECRET
are no longer used.

Set public URL/key, server-only secret key, ADMIN_EMAIL, and ADMIN_ROUTE_SLUG in
Vercel before deployment. Environment changes require a redeploy.
The actual admin password is managed in Supabase Auth, not ADMIN_PASSWORD.

## Verification and Limitations

Run node --test tests/founder-data.test.cjs tests/admin-auth.test.cjs and npm run build.
Migrations and RLS verification are in supabase/.

This is a single-admin setup, not multi-user account management. There is no
application audit log; Supabase Auth provides its own authentication controls.

## Footer Contact Details

The footer's address, email and phone come from the single-row site_settings
table and are edited in the dashboard's Contact tab. Blank fields are hidden;
the email and phone are rendered as mailto:/tel: links. Changes reach open pages
through realtime without a refresh.

## Application Form

Applications are submitted to /api/apply, which validates every field and saves
with the server-only key. Visitors cannot insert into the applications table
directly. Spam protection:
- A hidden trap field and a 3-second minimum fill time; bots receive a normal
  success response but nothing is saved.
- Limits of 3 applications per hour per connection, 2 per day per email address,
  and 30 per hour site-wide. Connections are stored as a salted SHA-256 hash, not
  the raw IP. On Vercel the client IP comes from x-forwarded-for, which Vercel
  sets; behind another proxy, make sure that header cannot be spoofed.
- Length limits, a real date of birth, http(s)-only video links and at most three
  links per message, enforced by both the route and database constraints.

When RESEND_API_KEY and APPLICATION_NOTIFY_EMAIL are set, each saved application
emails the owner through Resend with the details, a reply-to of the applicant and
a link to the admin dashboard. A failed email is logged and never loses the
application, which is always visible in the dashboard. See .env.example.
Cancelled uploads may leave unused objects; automatic orphan cleanup is not implemented.

The installed Next.js 14.2.35 and existing build dependencies have npm audit
advisories, including critical Next.js findings. Upgrade and retest before deploying
to production. This integration does not claim to resolve those unrelated advisories.

## Keeping the free Supabase project awake

Free Supabase projects pause after 7 days with no activity. `.github/workflows/supabase-keep-alive.yml` reads one row from the database every Monday and Thursday so that never happens. It only runs once it is on the `main` branch, and you can also run it by hand from the repository's **Actions** tab ("Keep Supabase awake" → **Run workflow**). GitHub turns scheduled workflows off in repositories with no commits for 60 days and emails you first; re-enable it from the same tab if that happens.
