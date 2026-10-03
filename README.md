# Saint Kay Sport Management

## Admin portal

The admin portal is intentionally not linked from the public website. Bookmark:

https://your-domain.com/sk-admin-portal

The default route is /sk-admin-portal. To use another private route, set ADMIN_ROUTE_SLUG in Vercel Environment Variables (for example /team-console) and bookmark that exact URL after redeploying.

Before deploying, set ADMIN_PASSWORD in Vercel Environment Variables to a long, unique shared password. It is server-only and must never use a NEXT_PUBLIC_ prefix. Set ADMIN_SESSION_SECRET to a different long random value to sign login sessions.

Changing ADMIN_PASSWORD requires a redeploy. It is not editable inside the dashboard.

Local preview: create a .env.local file with your own ADMIN_PASSWORD and ADMIN_SESSION_SECRET, then restart npm run dev. Bookmark http://localhost:3000/sk-admin-portal (or the port displayed by the development server). No default password is enabled.

Remember me keeps the login for 30 days. Unchecking it creates a browser-session cookie. Cookies are httpOnly and Secure on production HTTPS; local HTTP development omits Secure so local testing works. Changing the password invalidates previously signed sessions after redeploy.

The site serves /robots.txt through app/robots.ts so its Disallow rule always follows ADMIN_ROUTE_SLUG. Both the portal and its login page also carry noindex, nofollow metadata. The route name and robots rules are not access controls; server checks protect the portal. ADMIN_ROUTE_SLUG must be one unused URL segment.

## Current authentication limitations

This portal uses one shared password. It does not yet provide per-user accounts, an audit log, or rate limiting for login attempts. Those should be added when the site moves to real authentication such as Supabase Auth.

Roster data still uses this browser's localStorage rather than a shared server database. Login protects the admin pages, but it does not make localStorage a secure or centrally published data store. Moving to Supabase should include authenticated database writes and shared roster storage.
# SaintKay
# SaintKay
