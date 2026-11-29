/*
# Grant henri@henrischoeman.com the admin role

1. Plain-English explanation
   `public.is_admin()` (migration 0005) treats a profile as an admin when
   either the account's JWT app_metadata carries role = 'admin', or its
   profiles.role column is 'admin'. This sets the second, simpler path for
   henri@henrischoeman.com directly, without needing Supabase's separate
   Auth Admin API.

2. Security changes
   Grants admin access (read/write on products, codes, content, orders,
   enquiries, video requests, and every admin-only area of the app) to this
   one specific account, matched by email. No other account is affected.

3. Notes
   1. Safe to re-run: if the account does not exist yet when this runs, the
      UPDATE simply matches zero rows and does nothing.
   2. `authenticated` has no UPDATE grant on profiles.role (revoked in
      migration 0017 for exactly this reason), so this column stays
      server-controlled; only a migration like this one, run as the
      database owner, can change it.
*/

UPDATE public.profiles
SET role = 'admin'
WHERE email = 'henri@henrischoeman.com';
