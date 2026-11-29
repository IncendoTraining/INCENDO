/*
# Remove public execute rights on the internal account-creation routine

1. Security changes
   - Revokes EXECUTE on `public.handle_new_user()` from `PUBLIC`, `anon` and
     `authenticated`. Postgres grants EXECUTE to PUBLIC on every new function, which
     made this `SECURITY DEFINER` routine reachable as an RPC endpoint even though it
     is only ever meant to run from its trigger on `auth.users`.

2. Important notes
   1. The trigger continues to work: it executes with the privileges of the table
      owner, not of the signed-in caller.
   2. No application code calls this function directly, so nothing in the app changes.
*/

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;
