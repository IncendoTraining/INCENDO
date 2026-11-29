/*
# Least privilege: remove unused database privileges

1. Plain-English explanation
   Every table in the app previously granted the "anon" role (any visitor who has
   not signed in) the ability to read, insert, update and delete. Row level
   security was the only thing refusing those requests. This migration removes
   privileges that no policy backs, so both layers now agree on what a visitor
   may do.

2. Security changes
   - Revokes ALL privileges on every public table from `anon`, then grants back
     only what the app genuinely uses as a visitor:
       * SELECT on `educational_content` (published learn items)
       * SELECT on `content` (public branding values)
       * column-scoped INSERT on `ask_henri_enquiries` (already granted by the
         previous migration, restated here for clarity)
   - Revokes INSERT and DELETE on `profiles` from `authenticated`: no policy
     permits either, and profile rows are created by a privileged trigger.
   - Leaves every policy, every `authenticated` read/write path used by the app,
     and all `service_role` access untouched.

3. Notes
   1. No table, column or row is dropped or modified; only privileges change.
   2. Admin features continue to work because they run as `authenticated` and
      are gated by the existing is_admin() policies.
*/

DO $$
DECLARE
  t text;
BEGIN
  FOR t IN
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
  END LOOP;
END $$;

GRANT SELECT ON educational_content TO anon;
GRANT SELECT ON content TO anon;
GRANT INSERT (user_id, name, email, subject, category, message)
  ON ask_henri_enquiries TO anon;

REVOKE INSERT, DELETE ON profiles FROM authenticated;
