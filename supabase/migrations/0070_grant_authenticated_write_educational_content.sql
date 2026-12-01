/*
# Grant authenticated role write access to educational_content

1. Plain-English explanation
   Admin tooling (Admin.tsx) lets an admin create, edit and delete Learn
   content (articles, tips, videos) by running INSERT/UPDATE/DELETE against
   educational_content as the `authenticated` role, gated by the existing
   admin_full_content RLS policy (is_admin()). That policy only controls
   *which rows* a request may touch — Postgres still requires the table-level
   GRANT itself before RLS is even consulted.

   Migration 0012 only ever granted `authenticated` SELECT on this table:
     GRANT SELECT ON public.educational_content TO anon, authenticated;
   INSERT/UPDATE/DELETE were granted only to `service_role`. So every attempt
   to save an edit to existing Learn content (e.g. attaching an article
   thumbnail) as an admin has been failing with a 403 at the grant level,
   before is_admin() is ever checked — this was a plain omission in 0012,
   not something later removed, and it affects every row edit/delete alike
   (both go through the same missing UPDATE/DELETE grant).

2. Security changes
   - Grants INSERT, UPDATE, DELETE on educational_content to `authenticated`.
   - No behavior change for a non-admin: the admin_full_content policy still
     requires is_admin() for any of these to actually succeed, and the
     published_content_public SELECT policy is untouched. This only lets the
     grant catch up to what the policy already intended to allow.

3. Notes
   1. Idempotent: GRANT is safe to run more than once.
*/

GRANT INSERT, UPDATE, DELETE ON public.educational_content TO authenticated;
