/*
  # Re-allow anon to call is_admin() so the public products policy works

  Migration 0015 revoked EXECUTE on public.is_admin() from anon, since at the
  time no anon-facing RLS policy called it (the only anon policy was a storage
  bucket_id check). Migration 0066 then made products public and its policy is:

    USING (is_admin() OR (is_active = true AND archived_at IS NULL))

  Postgres must be able to evaluate every function referenced in a USING clause
  for the querying role, even when that function's result isn't the one that
  ends up making the row visible. Because anon has no EXECUTE on is_admin(),
  Postgres raises "permission denied for function is_admin" (42501) for every
  anon SELECT on products, before it ever gets to check is_active/archived_at.
  This is why the /plans page has been showing no plans for logged-out visitors
  even though the table GRANT and the policy itself were both correct.

  1. Changes
     - Grant EXECUTE on public.is_admin() to anon again.

  2. Notes
     - is_admin() just reads auth.jwt() app_metadata; an anonymous caller always
       gets `false` back from it (there's no JWT role claim to match), so this
       does not grant anon any admin capability. It only lets the function run
       so the rest of the USING clause can be evaluated.
*/

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon;
