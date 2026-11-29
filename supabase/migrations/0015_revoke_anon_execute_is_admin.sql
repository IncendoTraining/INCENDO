/*
  # Remove anonymous access to the admin check

  public.is_admin() is SECURITY DEFINER and reads public.profiles. It was callable by
  the anon role through /rest/v1/rpc/is_admin even though no anon-facing policy uses
  it (the only anon policy, branding_public_read, keys on bucket_id alone).

  1. Changes
     - Revoke EXECUTE on public.is_admin() from anon and from public.

  2. Notes
     - EXECUTE is deliberately retained for authenticated: every admin row-level
       policy in the schema calls this function and would fail without it.
*/

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
