/*
# Restrict self-service profile updates to name columns

1. Security changes
   - Revokes UPDATE on `public.profiles` from `anon` and `authenticated`, which was
     granted at table level and therefore covered every column, including the
     privileged `role` column and the moderation column `account_status`.
   - Re-grants UPDATE on only `first_name` and `last_name`, the two columns the
     Account screen legitimately writes.
   - The existing row-level policy `profiles_update_own` still restricts the caller
     to their own row; this adds the missing column-level restriction.

2. Important notes
   1. `role` and `account_status` can now only be changed by a privileged role
      (service role / administrator tooling), never by the account holder.
   2. SELECT is untouched, so every existing read of `profiles` keeps working.
   3. Idempotent: revoking and granting the same privileges twice is a no-op.
*/

REVOKE UPDATE ON public.profiles FROM authenticated;
REVOKE UPDATE ON public.profiles FROM anon;

GRANT UPDATE (first_name, last_name) ON public.profiles TO authenticated;
