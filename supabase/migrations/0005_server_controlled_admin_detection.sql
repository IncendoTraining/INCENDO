/*
# Make admin detection consistent and server-controlled

1. Changes
   - `public.is_admin()` now returns true when EITHER the verified token carries
     `app_metadata.role = 'admin'` (set only by privileged backend tooling) OR the
     caller's `public.profiles.role` is `'admin'`.
   - This is safe only because the preceding migration revoked the `authenticated`
     role's ability to UPDATE `profiles.role`, so that column is no longer
     user-writable and is now a server-controlled value.

2. Security notes
   1. Neither source can be influenced by the account holder.
   2. The function keeps `SECURITY DEFINER`, `STABLE` and a fixed `search_path`.
   3. This aligns the database policies with the administrator screen, which reads
      the role from the profile, so admin tooling behaves identically on both sides.
*/

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
     OR EXISTS (
       SELECT 1 FROM public.profiles p
       WHERE p.id = auth.uid() AND p.role = 'admin'
     );
$function$;
