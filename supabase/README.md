# Agency Database

Project: SaintKay
Reference: ciwebbclaqxbwgrelvrt
Region: eu-central-1 (Postgres 17)

This project replaced the original project (omlejmnrszuphvewzgyz) on 2026-12-09,
after the original stopped responding. The original held only the schema and seed
rows below, so no data was migrated. The new project was empty before these
migrations were applied.

## Migrations

The migrations directory contains the applied schema, RLS, public image buckets,
transactional person saves and realtime setup, single-admin restrictions,
application-form protection, and the site_settings table (footer contact details).
Local filenames match remote migration versions (recorded versions were aligned
to the filenames after applying them through the Management API).

When applying SQL through the Management API on Windows, send the body from a
file or stdin (curl -d @-), never as a shell argument: arguments are re-encoded
and non-ASCII characters such as the long dash become U+FFFD. This happened to
the founder seed on 2026-12-09 and was repaired in the database.

All ten tables use RLS. site_settings is a single row that anyone may read and
only the admin may update. Anonymous clients may read public agency data, but
cannot read or insert applications or write agency content (since migration
20261209090000, applications are inserted only by the /api/apply server route).
Authenticated writes and application reads require the designated admin identity
(fredrick.akojuru@miva.edu.ng), enforced by restrictive policies as well as the
server API. Public Storage reads are allowed; object writes require this admin.

Public signup and anonymous sign-in are disabled in Supabase Auth (signup was
turned off on 2026-12-09). Keep them off: database restrictions are defense in
depth, not a replacement for blocking unwanted account creation.

The admin Auth user (fredrick.akojuru@miva.edu.ng) was provisioned on 2026-12-09
with scripts/provision-admin-once.cjs and is the only Auth user. Note that
@next/env expands `$NAME` inside .env values, even quoted, so a password
containing `$` is truncated when the script reads it from .env.local; pass it
through the process environment instead.

## Storage

Public URL patterns:
- https://ciwebbclaqxbwgrelvrt.supabase.co/storage/v1/object/public/profile-images/PATH
- https://ciwebbclaqxbwgrelvrt.supabase.co/storage/v1/object/public/brand-assets/PATH

Client uploads are compressed and stored as objects. Database constraints reject
data URLs in image columns. Cancelling an edit may leave an unused object; automated
orphan cleanup is not yet implemented.

## Verification

tests/access.sql uses SET LOCAL ROLE and simulated admin claims with rolled-back
fixtures. It tests database authorization, not a signed-in Auth session.
The earlier 72 live-client checks passed against the initial role-only policies,
before the tighter single-admin restrictions were introduced.

Browser integration confirmed public people INSERT, UPDATE and DELETE events
appear without a refresh. The temporary person was deleted. Build and unit checks
passed. Real admin account provisioning and end-to-end login remain pending until
a valid user-supplied temporary password is saved.

## Existing Advisor Warning

The existing public.rls_auto_enable() SECURITY DEFINER function is executable by
anon and authenticated. It was not changed by these migrations.
[Advisor remediation](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable).
